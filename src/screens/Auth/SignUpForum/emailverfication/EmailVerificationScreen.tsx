// screens/auth/EmailVerificationScreen/index.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles from '../style';
import C from '../../../../components/primitive/colorList';
import { HP,WP } from '../../../../shared/exporter';

const { width: W } = Dimensions.get('window');

// ── Icons ──────────────────────────────────────────────────
const BackArrowIcon = ({ color = '#fff', size = 24 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M5 12L12 19M5 12L12 5"
      stroke={color} strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
    />
  </Svg>
);

const MailIcon = ({ color = '#888', size = 48 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z"
      stroke={color} strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round"
    />
    <Path
      d="M22 6L12 13L2 6"
      stroke={color} strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round"
    />
  </Svg>
);

// ── Mesh Background ──────────────────────────────────────────────
const MeshBackground = () => (
  <Svg
    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.05 }}
    viewBox={`0 0 ${W} 900`}
    width={W}
    height="100%"
  >
    <Path d="M-20,100 Q100,75 200,105 T420,85" fill="none" stroke="#fff" strokeWidth="0.7" />
    <Path d="M-20,170 Q110,145 210,175 T420,152" fill="none" stroke="#fff" strokeWidth="0.5" />
    <Path d="M-20,240 Q90,215 195,245 T420,222" fill="none" stroke="#fff" strokeWidth="0.4" />
    <Line x1="70" y1="0" x2="60" y2="900" stroke="#fff" strokeWidth="0.3" opacity="0.1" />
    <Circle cx="70" cy="105" r="2" fill="#fff" opacity="0.15" />
  </Svg>
);

// ── Pulse Dot ──────────────────────────────────────────────
const PulseDot = () => {
  const pulse = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={[styles.tagDot, { opacity: pulse }]} />;
};

// ── Main Screen ────────────────────────────────────────────
const EmailVerificationScreen = ({ navigation, route }: any) => {
  const { email } = route.params;

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [resendMsg, setResendMsg] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const tagFade = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(-20)).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  const backScale = useRef(new Animated.Value(1)).current;
  const mailScale = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(tagFade, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(titleSlide, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
        Animated.spring(mailScale, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  useEffect(() => {
    if (cooldown === 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const triggerShake = () => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleContinue = async () => {
    setError('');
    setResendMsg('');
    setLoading(true);

    try {
      const user = auth().currentUser;
      if (user) {
        await user.reload();
        const refreshed = auth().currentUser;
        if (refreshed?.emailVerified) {
          await firestore()
            .collection('drivers')
            .doc(refreshed.uid)
            .update({ emailVerified: true });
          await auth().signOut();
          navigation.navigate('Login');
        } else {
          setError('⚠️ Email not verified yet. Please click the link in your email first.');
          triggerShake();
        }
      } else {
        navigation.navigate('Login');
      }
    } catch (err: any) {
      console.log(err);
      setError('⚠️ Something went wrong. Please try again.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError('');
    setResendMsg('');
    setResending(true);

    try {
      const user = auth().currentUser;
      if (user) {
        await user.sendEmailVerification();
        setResendMsg('✓ Verification email sent again!');
        setCooldown(60);
      } else {
        setError('⚠️ Session expired. Please register again.');
      }
    } catch (err: any) {
      if (err.code === 'auth/too-many-requests') {
        setError('⚠️ Too many requests. Please wait.');
      } else {
        setError('⚠️ Could not resend. Try again later.');
      }
    } finally {
      setResending(false);
    }
  };

  const pressIn = () => Animated.spring(btnScale, { toValue: 0.97, friction: 4, tension: 80, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start();
  const backIn = () => Animated.spring(backScale, { toValue: 0.85, friction: 3, tension: 120, useNativeDriver: true }).start();
  const backOut = () => Animated.spring(backScale, { toValue: 1, friction: 3, tension: 120, useNativeDriver: true }).start();

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: C.bg }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.bg}>
            <MeshBackground />

            <View style={styles.header}>
              <Animated.View style={{ transform: [{ scale: backScale }] }}>
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  onPressIn={backIn}
                  onPressOut={backOut}
                  activeOpacity={1}
                  style={styles.backBtn}
                >
                  <BackArrowIcon color={C.textPrimary} size={22} />
                </TouchableOpacity>
              </Animated.View>
              <View style={{ width: 38 }} />
            </View>

            <Animated.View style={[styles.tagPill, { opacity: tagFade }]}>
              <PulseDot />
              <Text style={styles.tagText}>EMAIL VERIFICATION</Text>
            </Animated.View>

            <Animated.Text style={[styles.h1, { transform: [{ translateX: titleSlide }] }]}>
              Verify Your{'\n'}
              <Text style={styles.h1Muted}>Email Address</Text>
            </Animated.Text>

            <Animated.Text style={[styles.sub, { opacity: tagFade }]}>
              Check your inbox to complete registration
            </Animated.Text>

            {/* Mail Icon */}
            <Animated.View style={[{
              alignSelf: 'center',
              width: 80, height: 80,
              borderRadius: 20,
              backgroundColor: C.card,
              borderWidth: 1, borderColor: C.border,
              alignItems: 'center', justifyContent: 'center',
              marginBottom: WP('6'),
              marginTop: WP('4'),
            }, {
              opacity: fadeAnim,
              transform: [{ scale: mailScale }],
            }]}>
              <MailIcon color={C.accent} size={40} />
            </Animated.View>

            {/* Email Info Card */}
            <Animated.View style={[{
              backgroundColor: C.card,
              borderWidth: 1, borderColor: C.border,
              borderRadius: 14,
              padding: WP('4'),
              marginBottom: WP('4'),
              alignItems: 'center',
            }, {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }]}>
              <Text style={[styles.textStyle, { marginTop: 0, marginBottom: WP('2') }]}>Check your inbox</Text>
              <Text style={[styles.h1Muted, { fontSize: 12, marginBottom: WP('2'), color: C.accent }]} numberOfLines={1}>
                {email}
              </Text>
              <Text style={[styles.sub, { fontSize: 12, textAlign: 'center', marginBottom: 0 }]}>
                We sent a verification link to your email.{'\n'}
                Click the link then come back and press Continue.
              </Text>
            </Animated.View>

            {/* Steps Card */}
            <Animated.View style={[{
              backgroundColor: C.card,
              borderWidth: 1, borderColor: C.border,
              borderRadius: 14,
              padding: WP('4'),
              marginBottom: WP('4'),
            }, {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { translateX: shakeAnim }],
            }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 11, color: C.accent, fontWeight: '600' }}>1</Text>
                </View>
                <Text style={[styles.sub, { marginBottom: 0, fontSize: 13 }]}>Open your email app</Text>
              </View>
              <View style={{ height: 1, backgroundColor: C.border, marginVertical: 8 }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 11, color: C.accent, fontWeight: '600' }}>2</Text>
                </View>
                <Text style={[styles.sub, { marginBottom: 0, fontSize: 13 }]}>Click the verification link</Text>
              </View>
              <View style={{ height: 1, backgroundColor: C.border, marginVertical: 8 }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 11, color: C.accent, fontWeight: '600' }}>3</Text>
                </View>
                <Text style={[styles.sub, { marginBottom: 0, fontSize: 13 }]}>Come back and press Continue</Text>
              </View>
            </Animated.View>

            {error ? (
              <Animated.Text style={[styles.errorText, { transform: [{ translateX: shakeAnim }] }]}>
                {error}
              </Animated.Text>
            ) : null}

            {resendMsg ? (
              <Text style={[styles.successSmall, { textAlign: 'center', fontSize: 12, marginTop: WP('2') }]}>
                {resendMsg}
              </Text>
            ) : null}

            {/* Continue Button */}
            <Animated.View style={[styles.btnWrap, { transform: [{ scale: btnScale }] }]}>
              <TouchableOpacity
                onPressIn={pressIn}
                onPressOut={pressOut}
                onPress={handleContinue}
                activeOpacity={1}
                style={[styles.button, loading && styles.buttonDisabled]}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator color={C.bg} />
                  : <Text style={styles.buttonText}>I've Verified — Continue →</Text>
                }
              </TouchableOpacity>
            </Animated.View>

            {/* Resend Link */}
            <TouchableOpacity
              onPress={handleResend}
              activeOpacity={0.7}
              disabled={cooldown > 0 || resending}
              style={{ alignItems: 'center', paddingVertical: HP('2') }}
            >
              {resending
                ? <ActivityIndicator color={C.textMuted} size="small" />
                : (
                  <Text style={[styles.sub, { fontSize: 12, marginBottom: 0 }]}>
                    Didn't receive email?{' '}
                    <Text style={[
                      { color: C.accent, textDecorationLine: 'underline' },
                      cooldown > 0 && { color: C.textMuted, textDecorationLine: 'none' },
                    ]}>
                      {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend'}
                    </Text>
                  </Text>
                )
              }
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

export default EmailVerificationScreen;