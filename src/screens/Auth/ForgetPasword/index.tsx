import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';

import React, { useEffect, useRef, useState } from 'react';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

import styles from './style';
import C from '../../../components/primitive/colorList';

const { width: W } = Dimensions.get('window');

const MeshBackground = () => (
  <Svg
    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.05 }}
    viewBox={`0 0 ${W} 900`} width={W} height="100%"
  >
    <Path d="M-20,100 Q100,75 200,105 T420,85"  fill="none" stroke={C.white} strokeWidth="0.7" />
    <Path d="M-20,170 Q110,145 210,175 T420,152" fill="none" stroke={C.white} strokeWidth="0.5" />
    <Path d="M-20,240 Q90,215 195,245 T420,222"  fill="none" stroke={C.white} strokeWidth="0.4" />
    <Line x1="70" y1="0" x2="60" y2="900" stroke={C.white} strokeWidth="0.3" opacity="0.1" />
    <Circle cx="70" cy="105" r="2" fill={C.white} opacity="0.15" />
  </Svg>
);

const PulseDot = () => {
  const pulse = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1,   duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.5, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={[styles.tagDot, { opacity: pulse }]} />;
};

// ─────────────────────────────────────────────────────────────
// Step 1 → Email enter karo (Firestore se check)
// Step 2 → New + Confirm password enter karo
// Step 3 → Password update ho gaya ✓
// ─────────────────────────────────────────────────────────────

const ForgetPassword = ({ navigation }: any) => {

  const [step,            setStep]            = useState<1 | 2 | 3>(1);
  const [email,           setEmail]           = useState('');
  const [newPassword,     setNewPassword]     = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew,         setShowNew]         = useState(false);
  const [showConfirm,     setShowConfirm]     = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState('');

  // Animations
  const fadeAnim    = useRef(new Animated.Value(0)).current;
  const slideAnim   = useRef(new Animated.Value(30)).current;
  const titleAnim   = useRef(new Animated.Value(-25)).current;
  const borderAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim   = useRef(new Animated.Value(1)).current;
  const btnScale    = useRef(new Animated.Value(1)).current;
  const backScale   = useRef(new Animated.Value(1)).current;
  const pwFadeAnim  = useRef(new Animated.Value(0)).current;
  const pwSlideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 45, useNativeDriver: true }),
      Animated.spring(titleAnim, { toValue: 0, friction: 7, tension: 45, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (step === 2) {
      pwFadeAnim.setValue(0);
      pwSlideAnim.setValue(20);
      Animated.parallel([
        Animated.timing(pwFadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(pwSlideAnim, { toValue: 0, friction: 7, tension: 45, useNativeDriver: true }),
      ]).start();
    }
  }, [step]);

  const focusAnim = (active: boolean) => {
    Animated.parallel([
      Animated.timing(borderAnim, { toValue: active ? 1 : 0, duration: 250, useNativeDriver: false }),
      Animated.spring(scaleAnim,  { toValue: active ? 1.02 : 1, friction: 5, tension: 70, useNativeDriver: true }),
    ]).start();
  };

  const borderColor = borderAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [C.defaultBorder, C.txtMuted],
  });

  const pressIn  = () => Animated.spring(btnScale,  { toValue: 0.97, friction: 4, tension: 80, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale,  { toValue: 1,    friction: 4, tension: 80, useNativeDriver: true }).start();
  const backIn   = () => Animated.spring(backScale, { toValue: 0.85, friction: 3, tension: 120, useNativeDriver: true }).start();
  const backOut  = () => Animated.spring(backScale, { toValue: 1,    friction: 3, tension: 120, useNativeDriver: true }).start();

  // ─────────────────────────────────────────────────────────
  // STEP 1: Firestore mein email dhundo
  // drivers / companyOwners / truckOwners — teeno check karo
  // ─────────────────────────────────────────────────────────
  const handleVerifyEmail = async () => {
    setError('');

    if (!email.trim()) {
      setError('⚠️ Please enter your email');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('⚠️ Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const trimmedEmail = email.trim().toLowerCase();

      // Note: truckOwner signup mein collection name 'truckowners' (lowercase) hai
      const collections = ['drivers', 'companyOwners', 'truckowners'];
      let found = false;

      for (const col of collections) {
        const snap = await firestore()
          .collection(col)
          .where('email', '==', trimmedEmail)
          .limit(1)
          .get();

        if (!snap.empty) {
          found = true;
          break;
        }
      }

      if (!found) {
        setError('⚠️ No account found with this email address');
        return;
      }

      setStep(2);

    } catch (err: any) {
      console.log('Verify email error:', err);
      setError('⚠️ Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  // STEP 2: Firestore se stored password nikalo
  //         → signInWithEmailAndPassword (re-auth)
  //         → updatePassword(newPassword)
  //         → Firestore mein bhi naya password update karo
  // ─────────────────────────────────────────────────────────
  const handleUpdatePassword = async () => {
    setError('');

    if (!newPassword.trim()) {
      setError('⚠️ Please enter a new password');
      return;
    }
    if (newPassword.length < 6) {
      setError('⚠️ Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('⚠️ Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const trimmedEmail = email.trim().toLowerCase();

      // ── Step A: Firestore se purana password nikalo ──────
      const collections = ['drivers', 'companyOwners', 'truckowners'];
      let oldPassword: string | null = null;
      let foundCollection = '';
      let foundDocId = '';

      for (const col of collections) {
        const snap = await firestore()
          .collection(col)
          .where('email', '==', trimmedEmail)
          .limit(1)
          .get();

        if (!snap.empty) {
          const docData = snap.docs[0].data();
          oldPassword     = docData.password;   // signup mein save kiya hua password
          foundCollection = col;
          foundDocId      = snap.docs[0].id;
          break;
        }
      }

      if (!oldPassword) {
        setError('⚠️ Could not retrieve account info. Contact support.');
        return;
      }

      // ── Step B: Old password se sign in karo (re-auth) ──
      const userCredential = await auth().signInWithEmailAndPassword(
        trimmedEmail,
        oldPassword
      );

      // ── Step C: Firebase Auth mein naya password update ─
      await userCredential.user.updatePassword(newPassword);

      // ── Step D: Firestore mein bhi naya password save karo
      await firestore()
        .collection(foundCollection)
        .doc(foundDocId)
        .update({ password: newPassword });

      // ── Step E: Sign out (user khud login karega) ────────
      await auth().signOut();

      setStep(3);

    } catch (err: any) {
      console.log('Update password error:', err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('⚠️ Account authentication failed. Try again.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('⚠️ Too many attempts. Please try later.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('⚠️ Network error. Check connection.');
      } else {
        setError('⚠️ Failed to update password. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const headingMain  = step === 1 ? 'Forgot'    : step === 2 ? 'New'      : 'Password';
  const headingMuted = step === 1 ? 'Password?' : step === 2 ? 'Password' : 'Updated!';
  const subText =
    step === 1 ? `Enter your registered email and\nwe'll verify your account.`
    : step === 2 ? `Verified ✓   ${email.trim()}`
    : `Password changed successfully.\nLogin with your new password.`;

  return (
    <>
      <StatusBar backgroundColor={C.bg} barStyle="light-content" />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          <View style={styles.bg}>
            <MeshBackground />

            {/* ── Back Button ── */}
            <Animated.View style={{ transform: [{ scale: backScale }], alignSelf: 'flex-start' }}>
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => {
                  if (step === 2) {
                    setStep(1); setError('');
                    setNewPassword(''); setConfirmPassword('');
                  } else {
                    navigation.goBack();
                  }
                }}
                onPressIn={backIn} onPressOut={backOut} activeOpacity={1}
              >
                <Text style={styles.backTxt}>← BACK</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* ── Tag Pill ── */}
            <Animated.View style={[styles.tagPill, { opacity: fadeAnim }]}>
              <PulseDot />
              <Text style={styles.tagText}>
                {step === 1 ? 'PASSWORD RECOVERY' : step === 2 ? 'SET NEW PASSWORD' : 'ALL DONE ✓'}
              </Text>
            </Animated.View>

            {/* ── Heading ── */}
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateX: titleAnim }] }}>
              <Text style={styles.h1}>
                {headingMain}{'\n'}
                <Text style={styles.h1Muted}>{headingMuted}</Text>
              </Text>
              <Text style={styles.sub}>{subText}</Text>
            </Animated.View>

            {/* ════════ STEP 1: Email ════════ */}
            {step === 1 && (
              <>
                <Animated.View style={[
                  styles.fieldWrap,
                  { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
                ]}>
                  <Text style={styles.fLabel}>EMAIL ADDRESS</Text>
                  <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                    <Animated.View style={[styles.inputBox, { borderColor }]}>
                      <Text style={styles.inputIcon}>@</Text>
                      <TextInput
                        style={styles.inp}
                        placeholder="Enter your email"
                        placeholderTextColor={C.txtPlaceholder}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={t => { setEmail(t); setError(''); }}
                        onFocus={() => focusAnim(true)}
                        onBlur={() => focusAnim(false)}
                      />
                    </Animated.View>
                  </Animated.View>
                </Animated.View>

                <View style={styles.infoBox}>
                  <Text style={styles.infoIcon}>ⓘ</Text>
                  <Text style={styles.infoTxt}>
                    We will check if this email is registered in our system.
                  </Text>
                </View>
              </>
            )}

            {/* ════════ STEP 2: New Password ════════ */}
            {step === 2 && (
              <Animated.View style={{
                opacity: pwFadeAnim,
                transform: [{ translateY: pwSlideAnim }],
                width: '100%',
              }}>

                {/* New Password */}
                <View style={styles.fieldWrap}>
                  <Text style={styles.fLabel}>NEW PASSWORD</Text>
                  <View style={[styles.inputBox, {
                    borderColor: newPassword.length > 0 && newPassword.length < 6
                      ? '#ff4d4d' : C.defaultBorder,
                  }]}>
                    <Text style={styles.inputIcon}>🔒</Text>
                    <TextInput
                      style={styles.inp}
                      placeholder="Min 6 characters"
                      placeholderTextColor={C.txtPlaceholder}
                      secureTextEntry={!showNew}
                      autoCapitalize="none"
                      value={newPassword}
                      onChangeText={t => { setNewPassword(t); setError(''); }}
                    />
                    <TouchableOpacity onPress={() => setShowNew(v => !v)} style={{ paddingHorizontal: 8 }}>
                      <Text style={{ color: C.txtMuted, fontSize: 12, fontFamily: 'Poppins-SemiBold' }}>
                        {showNew ? 'HIDE' : 'SHOW'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {newPassword.length > 0 && newPassword.length < 6 && (
                    <Text style={{ color: '#ff4d4d', fontSize: 11, fontFamily: 'Poppins-SemiBold', marginTop: 4 }}>
                      ⚠️ At least 6 characters required
                    </Text>
                  )}
                </View>

                {/* Confirm Password */}
                <View style={[styles.fieldWrap, { marginTop: 12 }]}>
                  <Text style={styles.fLabel}>CONFIRM PASSWORD</Text>
                  <View style={[styles.inputBox, {
                    borderColor: confirmPassword.length > 0 && confirmPassword !== newPassword
                      ? '#ff4d4d' : C.defaultBorder,
                  }]}>
                    <Text style={styles.inputIcon}>🔒</Text>
                    <TextInput
                      style={styles.inp}
                      placeholder="Re-enter new password"
                      placeholderTextColor={C.txtPlaceholder}
                      secureTextEntry={!showConfirm}
                      autoCapitalize="none"
                      value={confirmPassword}
                      onChangeText={t => { setConfirmPassword(t); setError(''); }}
                    />
                    <TouchableOpacity onPress={() => setShowConfirm(v => !v)} style={{ paddingHorizontal: 8 }}>
                      <Text style={{ color: C.txtMuted, fontSize: 12, fontFamily: 'Poppins-SemiBold' }}>
                        {showConfirm ? 'HIDE' : 'SHOW'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {confirmPassword.length > 0 && (
                    <Text style={{
                      color: confirmPassword === newPassword ? '#22c55e' : '#ff4d4d',
                      fontSize: 11, fontFamily: 'Poppins-SemiBold', marginTop: 4,
                    }}>
                      {confirmPassword === newPassword ? '✓ Passwords match' : '⚠️ Passwords do not match'}
                    </Text>
                  )}
                </View>

              </Animated.View>
            )}

            {/* ════════ STEP 3: Success ════════ */}
            {step === 3 && (
              <View style={{
                backgroundColor: '#0a2a14', borderWidth: 1, borderColor: '#22c55e',
                borderRadius: 16, padding: 24, marginTop: 8, marginBottom: 20, alignItems: 'center',
              }}>
                <Text style={{ fontSize: 40, marginBottom: 8 }}>✓</Text>
                <Text style={{ color: '#22c55e', fontSize: 16, fontFamily: 'Poppins-SemiBold', marginBottom: 6 }}>
                  Password Updated!
                </Text>
                <Text style={{ color: '#888', fontSize: 12, fontFamily: 'Poppins-SemiBold', lineHeight: 20, textAlign: 'center' }}>
                  Your password has been changed.{'\n'}Login with your new password now.
                </Text>
              </View>
            )}

            {/* ── Error ── */}
            {!!error && (
              <View style={{
                backgroundColor: '#2a0a0a', borderWidth: 1, borderColor: '#ff4d4d',
                borderRadius: 12, padding: 12, marginBottom: 16,
              }}>
                <Text style={{ color: '#ff4d4d', fontSize: 12, letterSpacing: 0.3, fontFamily: 'Poppins-SemiBold' }}>
                  {error}
                </Text>
              </View>
            )}

            {/* ── Button ── */}
            <Animated.View style={{ transform: [{ scale: btnScale }] }}>
              <TouchableOpacity
                activeOpacity={1}
                style={[styles.btn, loading && { opacity: 0.7 }]}
                onPressIn={pressIn} onPressOut={pressOut}
                disabled={loading}
                onPress={
                  step === 1 ? handleVerifyEmail
                  : step === 2 ? handleUpdatePassword
                  : () => navigation.navigate('Login')
                }
              >
                <Text style={styles.btnTxt}>
                  {loading
                    ? (step === 1 ? 'CHECKING...' : 'UPDATING...')
                    : step === 1 ? 'VERIFY EMAIL →'
                    : step === 2 ? 'UPDATE PASSWORD →'
                    : 'GO TO LOGIN →'
                  }
                </Text>
              </TouchableOpacity>
            </Animated.View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

export default ForgetPassword;
