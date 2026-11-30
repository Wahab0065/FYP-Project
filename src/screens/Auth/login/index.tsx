import React, { useEffect, useRef, useState } from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';

import styles from './styles';
import C from '../../../components/primitive/colorList';

const { width: W, height: H } = Dimensions.get('window');

// ── Google Web Client ID (replace with your actual one from Firebase Console)
// Firebase Console → Project Settings → General → Your apps → Web API key
// or Authentication → Sign-in method → Google → Web client ID
const GOOGLE_WEB_CLIENT_ID = '794516614218-REPLACE_WITH_YOUR_WEB_CLIENT_ID.apps.googleusercontent.com';

// ── Configure Google Sign-In once
GoogleSignin.configure({
  webClientId: GOOGLE_WEB_CLIENT_ID,
  offlineAccess: true,
});

// ── Firestore helper: handles both exists (property) and exists() (method)
const docExists = (doc: any): boolean => {
  if (typeof doc.exists === 'function') return doc.exists();
  return !!doc.exists;
};

// ── Route user to their role dashboard after any social sign-in
const routeUserByRole = async (uid: string, navigation: any) => {
  const [driverDoc, companyDoc, truckDoc] = await Promise.all([
    firestore().collection('drivers').doc(uid).get(),
    firestore().collection('companyOwners').doc(uid).get(),
    firestore().collection('truckowners').doc(uid).get(),
  ]);

  if (docExists(driverDoc)) {
    navigation.reset({ index: 0, routes: [{ name: 'DriverBottomTab' }] });
    return;
  }
  if (docExists(companyDoc)) {
    navigation.reset({ index: 0, routes: [{ name: 'CompanyBottomTab' }] });
    return;
  }
  if (docExists(truckDoc)) {
    navigation.reset({ index: 0, routes: [{ name: 'TruckOwnerBottomTab' }] });
    return;
  }

  // New social user — go to sign up to pick a role
  navigation.navigate('signUp', { socialUid: uid });
};

// ── Background decorations ────────────────────────────────────────────────────
const RingsBackground = () => (
  <Svg style={{ position: 'absolute', top: -120, right: -120 }} width={320} height={320} viewBox="0 0 320 320">
    <Circle cx="160" cy="160" r="70"  fill="none" stroke="#4DD9FF" strokeWidth="1"   opacity="0.08" />
    <Circle cx="160" cy="160" r="110" fill="none" stroke="#4DD9FF" strokeWidth="0.8" opacity="0.06" />
    <Circle cx="160" cy="160" r="150" fill="none" stroke="#4DD9FF" strokeWidth="0.6" opacity="0.04" />
  </Svg>
);

const OrbGlows = () => (
  <>
    <View style={{ position:'absolute', top:-80, right:-60, width:220, height:220, borderRadius:110, backgroundColor:'rgba(77,217,255,0.10)' }} />
    <View style={{ position:'absolute', bottom:-80, left:-60, width:200, height:200, borderRadius:100, backgroundColor:'rgba(90,140,255,0.09)' }} />
    <View style={{ position:'absolute', top: H*0.38, left: W*0.15, width:140, height:140, borderRadius:70, backgroundColor:'rgba(77,217,255,0.05)' }} />
  </>
);

const PulseDot = () => {
  const pulse = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1,   duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={[styles.tagDot, { opacity: pulse }]} />;
};

const BottomWave = ({ opacity }: { opacity: Animated.Value }) => (
  <Animated.View style={[styles.bottomWrap, { opacity }]}>
    <View style={styles.verRow}>
      <View style={styles.verDot} />
      <Text style={styles.verTxt}>STMS v1.0.0</Text>
      <View style={styles.verDot} />
    </View>
    <Svg width={W - 56} height={44} viewBox={`0 0 ${W - 56} 44`} style={{ alignSelf: 'center' }}>
      <Path
        d={`M0,44 Q${(W-56)*0.25},4 ${(W-56)*0.5},10 T${W-56},44`}
        fill="rgba(77,217,255,0.04)"
        stroke="rgba(77,217,255,0.12)"
        strokeWidth="1"
      />
      <Circle cx={(W-56)*0.25} cy={16} r="2"   fill="#4DD9FF" opacity="0.25" />
      <Circle cx={(W-56)*0.5}  cy={10} r="2.5" fill="#4DD9FF" opacity="0.35" />
      <Circle cx={(W-56)*0.75} cy={16} r="2"   fill="#4DD9FF" opacity="0.25" />
    </Svg>
  </Animated.View>
);

// ── Social button icons (inline SVG) ────────────────────────────────────────
const GoogleIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 48 48">
    <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </Svg>
);

const FacebookIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 48 48">
    <Path fill="#1877F2" d="M48 24C48 10.745 37.255 0 24 0S0 10.745 0 24c0 11.979 8.776 21.908 20.25 23.708V30.937h-6.094V24h6.094v-5.288c0-6.014 3.583-9.337 9.065-9.337 2.625 0 5.372.469 5.372.469v5.906h-3.026c-2.981 0-3.911 1.85-3.911 3.75V24h6.656l-1.063 6.937H27.75v16.771C39.224 45.908 48 35.979 48 24z"/>
  </Svg>
);

const XIcon = () => (
  <Svg width={16} height={16} viewBox="0 0 1200 1227">
    <Path fill="#FFFFFF" d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.163 519.284ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.828Z"/>
  </Svg>
);

// ── Divider ──────────────────────────────────────────────────────────────────
const OrDivider = () => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 10 }}>
    <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(77,217,255,0.12)' }} />
    <Text style={{ color: '#4A6B84', fontSize: 11, fontWeight: '600', letterSpacing: 1 }}>OR CONTINUE WITH</Text>
    <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(77,217,255,0.12)' }} />
  </View>
);

// ── Main Login Component ─────────────────────────────────────────────────────
const Login = ({ navigation }: any) => {
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [loading,      setLoading]      = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error,        setError]        = useState('');
  const [pwVisible,    setPwVisible]    = useState(false);

  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const slideAnim  = useRef(new Animated.Value(30)).current;
  const titleSlide = useRef(new Animated.Value(-30)).current;
  const tagFade    = useRef(new Animated.Value(0)).current;
  const btnScale   = useRef(new Animated.Value(1)).current;
  const shimmerX   = useRef(new Animated.Value(-80)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(tagFade,    { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(titleSlide, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
      ]),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerX, { toValue: 350, duration: 2200, useNativeDriver: true }),
        Animated.timing(shimmerX, { toValue: -80, duration: 0,    useNativeDriver: true }),
        Animated.delay(1800),
      ])
    ).start();
  }, []);

  const pressIn  = () => Animated.spring(btnScale, { toValue: 0.97, friction: 4, tension: 80, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1,    friction: 4, tension: 80, useNativeDriver: true }).start();

  // ── Email/Password Login ──────────────────────────────────────────────────
  const handleLogin = async () => {
    try {
      setError('');
      if (!email || !password) { setError('⚠️ Please enter email and password'); return; }
      setLoading(true);

      const userCredential = await auth().signInWithEmailAndPassword(email.trim(), password);
      const uid = userCredential.user.uid;

      const driverDoc = await firestore().collection('drivers').doc(uid).get();
      if (docExists(driverDoc)) { navigation.reset({ index: 0, routes: [{ name: 'DriverBottomTab' }] }); return; }

      const companyDoc = await firestore().collection('companyOwners').doc(uid).get();
      if (docExists(companyDoc)) { navigation.reset({ index: 0, routes: [{ name: 'CompanyBottomTab' }] }); return; }

      const truckOwnerDoc = await firestore().collection('truckowners').doc(uid).get();
      if (docExists(truckOwnerDoc)) { navigation.reset({ index: 0, routes: [{ name: 'TruckOwnerBottomTab' }] }); return; }

      // Check admin
      const adminDoc = await firestore().collection('admins').doc(uid).get();
      if (docExists(adminDoc)) { navigation.reset({ index: 0, routes: [{ name: 'AdminNavigator' }] }); return; }

      setError('⚠️ User role not found. Please sign up first.');
    } catch (err: any) {
      if (['auth/invalid-credential','auth/wrong-password','auth/user-not-found'].includes(err.code)) {
        setError('⚠️ Invalid email or password');
      } else if (err.code === 'auth/network-request-failed') {
        setError('⚠️ Network error. Check connection');
      } else {
        setError('⚠️ ' + (err.message || 'Something went wrong'));
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Google Sign-In ────────────────────────────────────────────────────────
  const handleGoogleSignIn = async () => {
    try {
      setSocialLoading('google');
      setError('');

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const signInResult = await GoogleSignin.signIn();

      // Get the id token (compatible with both older and newer SDK versions)
      const idToken = signInResult.data?.idToken ?? (signInResult as any).idToken;

      if (!idToken) {
        setError('⚠️ Google sign-in failed: no ID token received.');
        return;
      }

      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      const userCredential = await auth().signInWithCredential(googleCredential);
      const uid = userCredential.user.uid;

      await routeUserByRole(uid, navigation);
    } catch (err: any) {
      if (err.code === 'SIGN_IN_CANCELLED') {
        // User cancelled — do nothing
      } else if (err.code === '-5' || err.message?.includes('webClientId')) {
        setError('⚠️ Google Sign-In not configured. Please set up Web Client ID in Firebase Console.');
      } else {
        setError('⚠️ Google sign-in failed: ' + (err.message || 'Unknown error'));
      }
    } finally {
      setSocialLoading(null);
    }
  };

  // ── Facebook Sign-In ─────────────────────────────────────────────────────
  const handleFacebookSignIn = async () => {
    try {
      setSocialLoading('facebook');
      setError('');

      const result = await LoginManager.logInWithPermissions(['public_profile', 'email']);

      if (result.isCancelled) {
        setSocialLoading(null);
        return;
      }

      const data = await AccessToken.getCurrentAccessToken();
      if (!data) {
        setError('⚠️ Facebook sign-in failed: could not get access token.');
        setSocialLoading(null);
        return;
      }

      const facebookCredential = auth.FacebookAuthProvider.credential(data.accessToken);
      const userCredential = await auth().signInWithCredential(facebookCredential);
      const uid = userCredential.user.uid;

      await routeUserByRole(uid, navigation);
    } catch (err: any) {
      setError('⚠️ Facebook sign-in failed: ' + (err.message || 'Unknown error'));
    } finally {
      setSocialLoading(null);
    }
  };

  // ── Twitter/X Sign-In ────────────────────────────────────────────────────
  const handleTwitterSignIn = async () => {
    try {
      setSocialLoading('twitter');
      setError('');

      // Firebase Twitter OAuth provider
      const twitterProvider = new auth.OAuthProvider('twitter.com');

      // Use signInWithPopup-equivalent: signInWithProvider (web-based flow)
      // For RN, we use the OAuthProvider approach
      const userCredential = await auth().signInWithProvider(twitterProvider);
      const uid = userCredential.user.uid;

      await routeUserByRole(uid, navigation);
    } catch (err: any) {
      if (err.code === 'auth/cancelled-popup-request') {
        // User cancelled
      } else {
        // Twitter provider needs native SDK setup. Show setup instructions.
        Alert.alert(
          'Twitter/X Login Setup Required',
          'To enable Twitter sign-in:\n\n1. Go to Firebase Console\n2. Authentication → Sign-in method → Twitter\n3. Add your Twitter API Key & Secret\n4. Enable the Twitter provider\n\nFor now, please use Google, Facebook, or Email login.',
          [{ text: 'OK' }]
        );
      }
    } finally {
      setSocialLoading(null);
    }
  };

  // ── Social Button Component ───────────────────────────────────────────────
  const SocialBtn = ({
    onPress,
    icon,
    label,
    bgColor,
    borderColor,
    id,
  }: {
    onPress: () => void;
    icon: React.ReactNode;
    label: string;
    bgColor: string;
    borderColor: string;
    id: string;
  }) => (
    <TouchableOpacity
      style={[socialStyles.btn, { backgroundColor: bgColor, borderColor }]}
      onPress={onPress}
      disabled={!!socialLoading || loading}
      activeOpacity={0.8}>
      {socialLoading === id ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <>
          {icon}
          <Text style={socialStyles.btnText}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.bg}>
            <OrbGlows />
            <RingsBackground />

            <Animated.View style={[styles.tagPill, { opacity: tagFade }]}>
              <PulseDot />
              <Text style={styles.tagText}>WELCOME BACK</Text>
            </Animated.View>

            <Animated.Text style={[styles.h1, { transform: [{ translateX: titleSlide }] }]}>
              Sign In{'\n'}<Text style={styles.h1Muted}>to continue</Text>
            </Animated.Text>

            <Animated.Text style={[styles.sub, { opacity: tagFade }]}>
              Login to access your account
            </Animated.Text>

            {/* ── Email Field ── */}
            <Animated.View style={[styles.fieldWrap, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <Text style={styles.fLabel}>Email Address</Text>
              <View style={styles.inputBox}>
                <Text style={styles.inputIconTxt}>@</Text>
                <TextInput
                  style={styles.inp}
                  placeholder="Enter your email"
                  placeholderTextColor={C.txtPlaceholder}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </Animated.View>

            {/* ── Password Field ── */}
            <Animated.View style={[styles.fieldWrap, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <Text style={styles.fLabel}>Password</Text>
              <View style={styles.inputBox}>
                <Text style={styles.inputIconTxt}>⌘</Text>
                <TextInput
                  style={styles.inp}
                  placeholder="Enter your password"
                  placeholderTextColor={C.txtPlaceholder}
                  secureTextEntry={!pwVisible}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setPwVisible(!pwVisible)} style={styles.eyeBtn}>
                  <Text style={styles.eyeTxt}>{pwVisible ? '◉' : '◎'}</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>

            {/* ── Forgot Password ── */}
            <Animated.View style={[styles.forgotRow, { opacity: fadeAnim }]}>
              <TouchableOpacity onPress={() => navigation.navigate('forgetPassword')}>
                <Text style={styles.forgotTxt}>Forgot Password?</Text>
              </TouchableOpacity>
            </Animated.View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* ── Login Button ── */}
            <Animated.View style={[styles.btnWrap, { transform: [{ scale: btnScale }], opacity: fadeAnim }]}>
              <TouchableOpacity
                style={styles.btn}
                activeOpacity={1}
                onPressIn={pressIn}
                onPressOut={pressOut}
                onPress={handleLogin}
                disabled={loading || !!socialLoading}>
                <Animated.View style={[styles.btnShimmer, { transform: [{ translateX: shimmerX }] }]} pointerEvents="none" />
                {loading
                  ? <ActivityIndicator color="#4DD9FF" size="small" />
                  : <Text style={styles.btnTxt}>Authenticate →</Text>
                }
              </TouchableOpacity>
            </Animated.View>

            {/* ── OR Divider ── */}
            <Animated.View style={{ opacity: fadeAnim }}>
              <OrDivider />
            </Animated.View>

            {/* ── Social Buttons ── */}
            <Animated.View style={[socialStyles.row, { opacity: fadeAnim }]}>
              {/* Google */}
              <SocialBtn
                id="google"
                onPress={handleGoogleSignIn}
                icon={<GoogleIcon />}
                label="Google"
                bgColor="rgba(234,67,53,0.10)"
                borderColor="rgba(234,67,53,0.35)"
              />

              {/* Facebook */}
              <SocialBtn
                id="facebook"
                onPress={handleFacebookSignIn}
                icon={<FacebookIcon />}
                label="Facebook"
                bgColor="rgba(24,119,242,0.10)"
                borderColor="rgba(24,119,242,0.35)"
              />

              {/* X / Twitter */}
              <SocialBtn
                id="twitter"
                onPress={handleTwitterSignIn}
                icon={<XIcon />}
                label="X"
                bgColor="rgba(255,255,255,0.06)"
                borderColor="rgba(255,255,255,0.20)"
              />
            </Animated.View>

            {/* ── Sign Up ── */}
            <Animated.View style={[styles.signupRow, { opacity: fadeAnim, marginTop: 10 }]}>
              <Text style={styles.signupTxt}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('signUp')}>
                <Text style={styles.signupLink}>Sign Up</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* ── Admin Portal ── */}
            <Animated.View style={[styles.signupRow, { opacity: fadeAnim, marginTop: 2 }]}>
              <TouchableOpacity onPress={() => navigation.navigate('AdminLogin')}>
                <Text style={[styles.signupTxt, { color: '#4DD9FF', fontSize: 13 }]}>🔒 Admin Portal</Text>
              </TouchableOpacity>
            </Animated.View>

            <BottomWave opacity={fadeAnim} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

export default Login;

// ── Social Button Styles (self-contained to avoid touching existing styles.tsx)
import { StyleSheet } from 'react-native';

const socialStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  btnText: {
    color: '#E8F4FF',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
