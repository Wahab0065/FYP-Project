import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StatusBar,
  Animated,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { styles } from './style';

// Theme Colors (Matching Dashboard)
const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: '#162545',
  border: 'rgba(77,217,255,0.15)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  neonGreen: '#00E5A0',
  green: '#00E5A0',
  red: '#EF4444',
  star: '#FBBF24',
};

type Step = 'verifying' | 'manual' | 'activate' | 'success' | 'error';

interface DriverRef {
  col: string;
  uid: string;
  data: any;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// atob is not guaranteed in every React Native runtime, so decode base64 by hand
const decodeBase64 = (input: string): string => {
  const str = input.replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '');
  let out = '';
  let bits = 0;
  let acc = 0;
  for (let i = 0; i < str.length; i++) {
    acc = (acc << 6) | B64.indexOf(str[i]);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out += String.fromCharCode((acc >> bits) & 0xff);
      acc &= (1 << bits) - 1;
    }
  }
  return out;
};

const digits = (s: string) => (s || '').replace(/\D/g, '');

// ─── Component ────────────────────────────────────────────────────────────────

export default function DriverActivate() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  // Comes from the invitation link (deep link params) or from the manual form below
  const [token, setToken] = useState<string>(route.params?.token || '');
  const [phone, setPhone] = useState<string>(route.params?.phone || '');

  const [step, setStep] = useState<Step>(route.params?.token && route.params?.phone ? 'verifying' : 'manual');
  const [error, setError] = useState<string | null>(null);
  const [driver, setDriver] = useState<DriverRef | null>(null);
  const [activating, setActivating] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, [step]);

  // Verify automatically when the screen is opened from an invitation link
  useEffect(() => {
    if (route.params?.token && route.params?.phone) {
      verifyToken(route.params.token, route.params.phone);
    }
  }, []);

  const fail = (msg: string) => {
    setError(msg);
    setStep('error');
  };

  // ── 1) Verify the invitation ──
  const verifyToken = async (tok: string, ph: string) => {
    if (!tok.trim() || !ph.trim()) {
      fail('Invalid invitation link - missing token or phone number');
      return;
    }
    setStep('verifying');

    try {
      const decoded = decodeBase64(tok.trim());
      const [driverUid, timestamp] = decoded.split(':');

      if (!driverUid || !timestamp) {
        fail('Invalid invitation link');
        return;
      }

      // Token is valid for 24 hours
      const tokenTime = parseInt(timestamp, 10);
      if (isNaN(tokenTime) || Date.now() - tokenTime > 24 * 60 * 60 * 1000) {
        fail('Invitation link has expired. Please ask your owner to send a new one.');
        return;
      }

      // Driver account: drivers collection first, then users
      let found: DriverRef | null = null;
      for (const col of ['drivers', 'users']) {
        const d: any = await firestore().collection(col).doc(driverUid).get();
        if (docExists(d)) {
          found = { col, uid: driverUid, data: d.data() || {} };
          break;
        }
      }
      if (!found) {
        fail('Driver account not found');
        return;
      }

      // Phone must match (any of the stored phone field names, digits only)
      const stored = found.data.phone || found.data.phone_number || found.data.phoneNumber || '';
      if (digits(stored) !== digits(ph)) {
        fail('Invalid invitation');
        return;
      }

      setDriver(found);
      setStep('activate');
    } catch (e) {
      console.error('Token verification error:', e);
      fail('Invalid invitation link');
    }
  };

  // ── 2) Activate: temp password → new password ──
  const handleActivate = async () => {
    if (!driver) return;

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    const driverEmail: string = driver.data.email || `${digits(phone)}@driver.truckbook.com`;
    const tempPassword = driver.data.temp_password || driver.data.tempPassword;

    if (!tempPassword) {
      Alert.alert('Error', 'Driver data not found. Please request a new invitation.');
      return;
    }

    setActivating(true);
    try {
      // Sign in with the temporary password, then change it
      const cred = await auth().signInWithEmailAndPassword(driverEmail, tempPassword);
      await cred.user.updatePassword(newPassword);

      // Activate the driver document (and remove the temporary password from the database)
      await firestore().collection(driver.col).doc(driver.uid).update({
        status: 'available',
        is_active: true,
        activated_at: firestore.FieldValue.serverTimestamp(),
        has_setup_password: true,
        role: 'driver',
        phone,
        phone_number: phone,
        uid: driver.uid,
        temp_password: firestore.FieldValue.delete(),
        tempPassword: firestore.FieldValue.delete(),
      });

      // Sign out and back in with the new password so the auth state is fresh
      await auth().signOut();
      await auth().signInWithEmailAndPassword(driverEmail, newPassword);

      setStep('success');
      setTimeout(() => {
        navigation.reset({ index: 0, routes: [{ name: 'DriverBottomTab' }] });
      }, 2000);
    } catch (e: any) {
      console.error('Activation error:', e);
      const code = e?.code || '';
      if (code === 'auth/user-not-found') {
        Alert.alert('Error', 'Account not found. Please request a new invitation.');
      } else if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        Alert.alert('Error', 'Invalid temporary password. Please request a new invitation.');
      } else if (code === 'auth/too-many-requests') {
        Alert.alert('Error', 'Too many attempts. Try again later.');
      } else {
        Alert.alert('Error', `Failed to activate: ${e?.message || ''}`);
      }
    } finally {
      setActivating(false);
    }
  };

  // ── Layout pieces ──
  const Header = (
    <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
      <Text style={styles.headerTitle}>Driver Activation</Text>
      <LinearGradient
        colors={[C.neonGreen, C.accent, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerLine}
      />
    </View>
  );

  // Verifying
  if (step === 'verifying') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {Header}
        <View style={styles.center}>
          <ActivityIndicator size="large" color={C.neonGreen} />
          <Text style={styles.centerTitle}>Verifying your invitation...</Text>
        </View>
      </View>
    );
  }

  // Error
  if (step === 'error') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {Header}
        <View style={styles.center}>
          <View style={[styles.bigIcon, { backgroundColor: `${C.red}1A` }]}>
            <Ionicons name="alert-circle-outline" size={46} color={C.red} />
          </View>
          <Text style={styles.centerTitle}>Activation Failed</Text>
          <Text style={styles.centerSub}>{error}</Text>
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.outlineBtn} onPress={() => setStep('manual')}>
              <Text style={styles.outlineBtnText}>Enter Code Manually</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] })}
            >
              <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.primaryBtnGrad}>
                <Text style={styles.primaryBtnText}>Go to Login</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // Success
  if (step === 'success') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {Header}
        <View style={styles.center}>
          <View style={[styles.bigIcon, { backgroundColor: `${C.green}1A` }]}>
            <Ionicons name="checkmark-circle" size={64} color={C.green} />
          </View>
          <Text style={styles.centerTitle}>Activation Complete! 🎉</Text>
          <Text style={styles.centerSub}>Your driver account has been activated successfully.</Text>
          <Text style={[styles.centerSub, { marginTop: 8 }]}>Redirecting to dashboard...</Text>
          <ActivityIndicator style={{ marginTop: 16 }} size="small" color={C.neonGreen} />
        </View>
      </View>
    );
  }

  // Manual entry (no deep link params)
  if (step === 'manual') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {Header}
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <Animated.View style={[styles.card, { opacity: fade }]}>
              <View style={styles.avatar}>
                <Ionicons name="mail-open-outline" size={38} color={C.neonGreen} />
              </View>
              <Text style={styles.title}>Activate your account</Text>
              <Text style={styles.subtitle}>
                Open the invitation link your owner sent you, or paste the invitation code and your phone number below.
              </Text>

              <Text style={styles.label}>Invitation Code</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="key-outline" size={20} color={C.textMuted} />
                <TextInput
                  style={styles.input}
                  value={token}
                  onChangeText={setToken}
                  placeholder="Paste invitation code"
                  placeholderTextColor={C.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  selectionColor={C.neonGreen}
                />
              </View>

              <Text style={styles.label}>Phone Number</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="phone-portrait-outline" size={20} color={C.textMuted} />
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Your registered phone number"
                  placeholderTextColor={C.textMuted}
                  keyboardType="phone-pad"
                  selectionColor={C.neonGreen}
                />
              </View>

              <TouchableOpacity style={styles.submit} onPress={() => verifyToken(token, phone)}>
                <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.submitGrad}>
                  <Text style={styles.submitText}>VERIFY INVITATION</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  // Activate (set password)
  const driverName = driver?.data.name || driver?.data.fullName || 'Driver';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      {Header}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Animated.View style={[styles.card, { opacity: fade }]}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={38} color={C.neonGreen} />
            </View>
            <Text style={styles.title}>Welcome {driverName}! 👋</Text>
            <Text style={styles.subtitle}>Set your password to activate your driver account</Text>

            <Text style={styles.label}>Phone Number</Text>
            <View style={[styles.inputWrap, styles.inputDisabled]}>
              <Ionicons name="phone-portrait-outline" size={20} color={C.textMuted} />
              <TextInput style={[styles.input, { color: C.textMuted }]} value={phone} editable={false} />
            </View>

            <Text style={styles.label}>New Password *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="key-outline" size={20} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password (min 6 characters)"
                placeholderTextColor={C.textMuted}
                secureTextEntry={!showPwd}
                autoCapitalize="none"
                selectionColor={C.neonGreen}
              />
              <TouchableOpacity onPress={() => setShowPwd(s => !s)}>
                <Ionicons name={showPwd ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Confirm Password *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="key-outline" size={20} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm your password"
                placeholderTextColor={C.textMuted}
                secureTextEntry={!showPwd}
                autoCapitalize="none"
                selectionColor={C.neonGreen}
              />
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>Once activated, you'll be able to:</Text>
              {['View assigned trips', 'Update trip status', 'Add expenses', 'Track your earnings'].map(item => (
                <View key={item} style={styles.infoRow}>
                  <Ionicons name="checkmark-circle" size={15} color={C.neonGreen} />
                  <Text style={styles.infoText}>{item}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.submit, activating && { opacity: 0.6 }]}
              onPress={handleActivate}
              disabled={activating}
            >
              <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.submitGrad}>
                {activating ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <ActivityIndicator size="small" color={C.bg} />
                    <Text style={[styles.submitText, { marginLeft: 8 }]}>ACTIVATING...</Text>
                  </View>
                ) : (
                  <Text style={styles.submitText}>ACTIVATE ACCOUNT</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
