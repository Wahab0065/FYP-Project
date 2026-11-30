import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Icon from 'react-native-vector-icons/Feather';

const COLORS = {
  bg: '#0D1B35',
  surface: '#112040',
  card: '#132447',
  accent: '#4DD9FF',
  accentLight: '#00E5A0',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  red: '#EF4444',
  border: 'rgba(77,217,255,0.18)',
  inputBg: '#0B162C',
};

const AdminLogin = ({navigation}: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [secureEntry, setSecureEntry] = useState(true);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(40)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {toValue: 1, duration: 700, useNativeDriver: true}),
      Animated.spring(translateY, {toValue: 0, friction: 7, useNativeDriver: true}),
      Animated.spring(logoScale, {toValue: 1, friction: 5, useNativeDriver: true}),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }
    setLoading(true);
    try {
      const cred = await auth().signInWithEmailAndPassword(
        email.trim().toLowerCase(),
        password,
      );
      const uid = cred.user.uid;

      // Check admins collection
      const adminDoc = await firestore().collection('admins').doc(uid).get();
      const adminExists =
        typeof adminDoc.exists === 'function'
          ? (adminDoc.exists as any)()
          : adminDoc.exists;

      // Also check by email (for placeholder docs)
      let isAdmin = !!adminExists;
      if (!isAdmin) {
        const emailSnap = await firestore()
          .collection('admins')
          .where('email', '==', email.trim().toLowerCase())
          .limit(1)
          .get();
        isAdmin = !emailSnap.empty;
        if (isAdmin && !emailSnap.empty) {
          // Update the placeholder doc with real uid
          await firestore().collection('admins').doc(emailSnap.docs[0].id).update({uid});
        }
      }

      if (!isAdmin) {
        await auth().signOut();
        Alert.alert('Access Denied', 'You are not authorized as an admin.');
        setLoading(false);
        return;
      }

      // Navigate to admin portal
      navigation.reset({index: 0, routes: [{name: 'AdminNavigator'}]});
    } catch (e: any) {
      Alert.alert('Login Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[COLORS.bg, '#0B162C', '#0D1B35']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* Logo */}
          <Animated.View
            style={[
              styles.logoWrap,
              {opacity: fadeAnim, transform: [{scale: logoScale}]},
            ]}>
            <LinearGradient
              colors={[COLORS.accent + '40', COLORS.accent + '10']}
              style={styles.logoCircle}>
              <Icon name="shield" size={42} color={COLORS.accent} />
            </LinearGradient>
            <Text style={styles.logoTitle}>STMS Admin</Text>
            <Text style={styles.logoSub}>Smart Truck Management System</Text>
            <View style={styles.adminBadge}>
              <Icon name="lock" size={11} color={COLORS.accent} />
              <Text style={styles.adminBadgeText}>Admin Portal</Text>
            </View>
          </Animated.View>

          {/* Form */}
          <Animated.View
            style={[
              styles.form,
              {opacity: fadeAnim, transform: [{translateY}]},
            ]}>
            <Text style={styles.formTitle}>Sign in to Admin Panel</Text>
            <Text style={styles.formSub}>Authorized personnel only</Text>

            {/* Email */}
            <View
              style={[
                styles.inputWrap,
                emailFocused && {borderColor: COLORS.accent},
              ]}>
              <Icon name="mail" size={16} color={emailFocused ? COLORS.accent : COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="Admin Email"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
              />
            </View>

            {/* Password */}
            <View
              style={[
                styles.inputWrap,
                passFocused && {borderColor: COLORS.accent},
              ]}>
              <Icon name="lock" size={16} color={passFocused ? COLORS.accent : COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={secureEntry}
                onFocus={() => setPassFocused(true)}
                onBlur={() => setPassFocused(false)}
              />
              <TouchableOpacity onPress={() => setSecureEntry(p => !p)}>
                <Icon name={secureEntry ? 'eye-off' : 'eye'} size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginBtn, loading && {opacity: 0.6}]}
              onPress={handleLogin}
              disabled={loading}>
              <LinearGradient
                colors={[COLORS.accent, COLORS.accentLight]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.loginGradient}>
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Icon name="log-in" size={18} color="#fff" />
                    <Text style={styles.loginText}>Sign In as Admin</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Back to User Login */}
            <TouchableOpacity
              style={styles.backLink}
              onPress={() => navigation.goBack()}>
              <Icon name="arrow-left" size={14} color={COLORS.textMuted} />
              <Text style={styles.backLinkText}>Back to User Login</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Warning */}
          <Animated.View style={[styles.warningBox, {opacity: fadeAnim}]}>
            <Icon name="alert-triangle" size={14} color={COLORS.red} />
            <Text style={styles.warningText}>
              Unauthorized access is strictly prohibited and will be reported.
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

export default AdminLogin;

const styles = StyleSheet.create({
  container: {flex: 1},
  keyboardView: {flex: 1},
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  logoWrap: {alignItems: 'center', marginBottom: 36, paddingTop: 60},
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  logoTitle: {fontSize: 26, fontWeight: '800', color: COLORS.textPrimary},
  logoSub: {fontSize: 13, color: COLORS.textSecondary, marginTop: 4},
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    backgroundColor: COLORS.accent + '20',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  adminBadgeText: {color: COLORS.accent, fontSize: 12, fontWeight: '600'},
  form: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
  },
  formTitle: {fontSize: 20, fontWeight: '700', color: COLORS.textPrimary},
  formSub: {fontSize: 13, color: COLORS.textMuted, marginTop: -4},
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
  },
  input: {flex: 1, color: COLORS.textPrimary, fontSize: 15, paddingVertical: 14},
  loginBtn: {borderRadius: 12, overflow: 'hidden', marginTop: 4},
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
  },
  loginText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  backLinkText: {color: COLORS.textMuted, fontSize: 14},
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    padding: 12,
    backgroundColor: COLORS.red + '10',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.red + '30',
  },
  warningText: {color: COLORS.red + 'CC', fontSize: 12, flex: 1},
});

