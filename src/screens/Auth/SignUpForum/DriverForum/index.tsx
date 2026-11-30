// screens/auth/DriverRegister/index.tsx
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
} from 'react-native';

import React, { useState, useRef, useEffect } from 'react';
import Svg, { Path, Line, Circle } from 'react-native-svg'; 

import styles from '../style';
import C from '../../../../components/primitive/colorList';
import { Picker } from '@react-native-picker/picker';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const { width: W } = Dimensions.get('window');

// ── SVG Icon: Back Arrow ───────────────────────────────────────────────────────
const BackArrowIcon = ({ color = '#fff', size = 24 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M5 12L12 19M5 12L12 5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// ── SVG Icon: Checkbox ─────────────────────────────────────────────────────────
const CheckboxIcon = ({ checked = false, color = '#888' }: { checked?: boolean; color?: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={checked ? color : 'transparent'}
    />
    {checked && (
      <Path
        d="M9 12L11 14L15 10"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </Svg>
);

// ── SVG Icon: Eye Open ─────────────────────────────────────────────────────────
const EyeOpenIcon = ({ color = '#888', size = 20 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
  </Svg>
);

// ── SVG Icon: Eye Off ──────────────────────────────────────────────────────────
const EyeOffIcon = ({ color = '#888', size = 20 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M17.94 17.94A10.07 10.07 0 0112 20C5 20 1 12 1 12A18.45 18.45 0 015.06 5.06M9.9 4.24A9.12 9.12 0 0112 4C19 4 23 12 23 12A18.5 18.5 0 0120.77 15.77"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M14.12 14.12A3 3 0 119.88 9.88"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M1 1L23 23"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
);

// ── Mesh Background ────────────────────────────────────────────────────────────
const MeshBackground = () => (
  <Svg
    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.05 }}
    viewBox={`0 0 ${W} 1200`}
    width={W}
    height="100%"
  >
    <Path d="M-20,100 Q100,75 200,105 T420,85" fill="none" stroke="#fff" strokeWidth="1" />
    <Path d="M-20,220 Q110,195 210,225 T420,202" fill="none" stroke="#fff" strokeWidth="0.7" />
    <Path d="M-20,380 Q90,355 195,385 T420,362" fill="none" stroke="#fff" strokeWidth="0.5" />
    <Path d="M-20,560 Q120,535 230,565 T420,542" fill="none" stroke="#fff" strokeWidth="1" />
    <Path d="M-20,740 Q100,715 205,745 T420,722" fill="none" stroke="#fff" strokeWidth="0.7" />
    <Line x1="70" y1="0" x2="60" y2="1200" stroke="#fff" strokeWidth="0.4" />
    <Line x1="340" y1="0" x2="350" y2="1200" stroke="#fff" strokeWidth="0.3" />
    <Circle cx="70" cy="105" r="2.5" fill="#fff" />
    <Circle cx="340" cy="565" r="2" fill="#fff" />
  </Svg>
);

// ── Pulse Dot ──────────────────────────────────────────────────────────────────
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

// ── Animated Field Wrapper ─────────────────────────────────────────────────────
const AnimatedField = ({ label, children, fadeAnim, slideAnim }: any) => (
  <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], marginBottom: 4 }}>
    <Text style={styles.textStyle}>{label}</Text>
    {children}
  </Animated.View>
);

// ── Data ───────────────────────────────────────────────────────────────────────
const cities = [
  { label: 'Karachi', value: 'karachi' },
  { label: 'Lahore', value: 'lahore' },
  { label: 'Islamabad', value: 'islamabad' },
  { label: 'Rawalpindi', value: 'rawalpindi' },
  { label: 'Faisalabad', value: 'faisalabad' },
  { label: 'Multan', value: 'multan' },
  { label: 'Peshawar', value: 'peshawar' },
  { label: 'Quetta', value: 'quetta' },
  { label: 'Hyderabad', value: 'hyderabad' },
  { label: 'Sialkot', value: 'sialkot' },
  { label: 'Gujranwala', value: 'gujranwala' },
  { label: 'Sargodha', value: 'sargodha' },
  { label: 'Bahawalpur', value: 'bahawalpur' },
  { label: 'Sukkur', value: 'sukkur' },
  { label: 'Abbottabad', value: 'abbottabad' },
  { label: 'Mardan', value: 'mardan' },
  { label: 'Gwadar', value: 'gwadar' },
  { label: 'Mingora', value: 'mingora' },
  { label: 'Rahim Yar Khan', value: 'rahim_yar_khan' },
  { label: 'Jhelum', value: 'jhelum' },
];

// ── Component ──────────────────────────────────────────────────────────────────
const DriverRegister = ({ navigation }: any) => {

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [experience, setExperience] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  // animations
  const tagFade = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(-30)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  const eyeScale = useRef(new Animated.Value(1)).current;
  const eyeScale2 = useRef(new Animated.Value(1)).current;
  const backScale = useRef(new Animated.Value(1)).current;
  const checkboxScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(tagFade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(titleSlide, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const handleSignUp = async () => {
    try {
      setError('');
      setLoading(true);

      if (!acceptTerms) {
        setError('⚠️ Please accept Terms & Conditions');
        setLoading(false);
        return;
      }

      if (!name || !email || !phoneNumber || !licenseNumber || !experience || !city || !password || !confirmPassword) {
        setError('⚠️ Please fill all fields');
        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setError('⚠️ Passwords do not match');
        setLoading(false);
        return;
      }

      // Create auth user
      const userCredential = await auth().createUserWithEmailAndPassword(
        email.trim(),
        password
      );

      const uid = userCredential.user.uid;

      // Get auto increment ID
      const counterRef = firestore().collection('counters').doc('driverCounter');
      const counterSnap = await counterRef.get();

      let newId = 1;
      if (counterSnap.exists()) {
        const data = counterSnap.data();
        newId = (data?.count || 0) + 1;
      }

      await counterRef.set({ count: newId });

      // Save driver data
      const driverData = {
        uid,
        driverId: newId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phoneNumber: phoneNumber.trim(),
        licenseNumber: licenseNumber.trim(),
        experience: experience,
        city: city,
        role: 'driver',
        password: password,
        createdAt: firestore.FieldValue.serverTimestamp(),
      };

      await firestore()
        .collection('drivers')
        .doc(uid)
        .set(driverData);

      await userCredential.user.sendEmailVerification();
      await auth().signOut();

      Alert.alert(
        'Success!',
        'Registration successful! Please verify your email before logging in.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );

    } catch (error: any) {
      console.log("❌ SIGNUP ERROR:", error);
      const code = error?.code;
      if (code === 'auth/email-already-in-use') {
        setError('⚠️ Email already exists');
      } else if (code === 'auth/invalid-email') {
        setError('⚠️ Invalid email address');
      } else if (code === 'auth/weak-password') {
        setError('⚠️ Password should be at least 6 characters');
      } else {
        setError(error?.message || "Unknown error");
      }
    } finally {
      setLoading(false);
    }
  };

  // Back button bounce
  const backPressIn = () =>
    Animated.spring(backScale, { toValue: 0.85, friction: 3, tension: 120, useNativeDriver: true }).start();
  const backPressOut = () =>
    Animated.spring(backScale, { toValue: 1, friction: 3, tension: 120, useNativeDriver: true }).start();

  // Register button
  const pressIn = () => Animated.spring(btnScale, { toValue: 0.97, friction: 4, tension: 80, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }).start();

  // Checkbox animation
  const toggleCheckbox = () => {
    Animated.sequence([
      Animated.spring(checkboxScale, { toValue: 0.7, friction: 3, tension: 120, useNativeDriver: true }),
      Animated.spring(checkboxScale, { toValue: 1, friction: 3, tension: 120, useNativeDriver: true }),
    ]).start();
    setAcceptTerms(!acceptTerms);
  };

  // Eye icon bounce
  const toggleEyeAnim = (scaleRef: Animated.Value, setter: Function, current: boolean) => {
    Animated.sequence([
      Animated.spring(scaleRef, { toValue: 0.55, friction: 3, tension: 150, useNativeDriver: true }),
      Animated.spring(scaleRef, { toValue: 1, friction: 4, tension: 100, useNativeDriver: true }),
    ]).start();
    setter(!current);
  };

  const strengthWidth = password.length === 0 ? '0%' : password.length < 4 ? '33%' : password.length < 8 ? '66%' : '100%';
  const strengthColor = password.length < 4 ? C.red : password.length < 8 ? C.orange : C.green;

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

            {/* Header with SVG back arrow */}
            <View style={styles.header}>
              <Animated.View style={{ transform: [{ scale: backScale }] }}>
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  onPressIn={backPressIn}
                  onPressOut={backPressOut}
                  activeOpacity={1}
                  style={styles.backBtn}
                >
                  <BackArrowIcon color={C.textPrimary} size={22} />
                </TouchableOpacity>
              </Animated.View>
              <View style={{ width: 38 }} />
            </View>

            {/* Tag Pill */}
            <Animated.View style={[styles.tagPill, { opacity: tagFade }]}>
              <PulseDot />
              <Text style={styles.tagText}>DRIVER ONBOARDING</Text>
            </Animated.View>

            {/* Heading */}
            <Animated.Text style={[styles.h1, { transform: [{ translateX: titleSlide }] }]}>
              Create Account{'\n'}
              <Text style={styles.h1Muted}>as a driver</Text>
            </Animated.Text>

            <Animated.Text style={[styles.sub, { opacity: tagFade }]}>
              Fill in your details to get started
            </Animated.Text>

            {/* Full Name */}
            <AnimatedField label="Full Name" fadeAnim={fadeAnim} slideAnim={slideAnim}>
              <View style={styles.inputBox}>
                <Text style={styles.inputIconTxt}>👤</Text>
                <TextInput
                  placeholder="Enter your name"
                  value={name}
                  onChangeText={setName}
                  placeholderTextColor={C.textMuted}
                  style={styles.inp}
                />
              </View>
            </AnimatedField>

            {/* Email */}
            <AnimatedField label="Email" fadeAnim={fadeAnim} slideAnim={slideAnim}>
              <View style={styles.inputBox}>
                <Text style={styles.inputIconTxt}>@</Text>
                <TextInput
                  placeholder="Enter your email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor={C.textMuted}
                  style={styles.inp}
                />
              </View>
            </AnimatedField>

            {/* Phone */}
            <AnimatedField label="Phone" fadeAnim={fadeAnim} slideAnim={slideAnim}>
              <View style={styles.inputBox}>
                <Text style={styles.inputIconTxt}>📞</Text>
                <TextInput
                  placeholder="Enter your phone"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                  placeholderTextColor={C.textMuted}
                  style={styles.inp}
                />
              </View>
            </AnimatedField>

            {/* License */}
            <AnimatedField label="License Number" fadeAnim={fadeAnim} slideAnim={slideAnim}>
              <View style={styles.inputBox}>
                <Text style={styles.inputIconTxt}>🪪</Text>
                <TextInput
                  placeholder="Enter license number"
                  value={licenseNumber}
                  onChangeText={setLicenseNumber}
                  placeholderTextColor={C.textMuted}
                  style={styles.inp}
                />
              </View>
            </AnimatedField>

            {/* Experience */}
            <AnimatedField label="Experience" fadeAnim={fadeAnim} slideAnim={slideAnim}>
              <View style={styles.pickerBox}>
                <Picker
                  selectedValue={experience}
                  onValueChange={setExperience}
                  dropdownIconColor={C.textPrimary}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Experience" value="" />
                  <Picker.Item label="1 Year" value="1" />
                  <Picker.Item label="2 Years" value="2" />
                  <Picker.Item label="3 Years" value="3" />
                  <Picker.Item label="5+ Years" value="5+" />
                </Picker>
              </View>
            </AnimatedField>

            {/* City */}
            <AnimatedField label="City" fadeAnim={fadeAnim} slideAnim={slideAnim}>
              <View style={styles.pickerBox}>
                <Picker
                  selectedValue={city}
                  onValueChange={setCity}
                  dropdownIconColor={C.textPrimary}
                  style={styles.picker}
                >
                  <Picker.Item label="Select City" value="" />
                  {cities.map((item, index) => (
                    <Picker.Item key={index} label={item.label} value={item.value} />
                  ))}
                </Picker>
              </View>
            </AnimatedField>

            {/* Password */}
            <AnimatedField label="Password" fadeAnim={fadeAnim} slideAnim={slideAnim}>
              <View style={styles.passwordBox}>
                <TextInput
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholderTextColor={C.textMuted}
                  style={styles.passwordInput}
                />
                <Animated.View style={{ transform: [{ scale: eyeScale }] }}>
                  <TouchableOpacity
                    onPress={() => toggleEyeAnim(eyeScale, setShowPassword, showPassword)}
                    style={styles.eyeBtn}
                    activeOpacity={1}
                  >
                    {showPassword
                      ? <EyeOpenIcon color={C.textMuted} size={20} />
                      : <EyeOffIcon color={C.textMuted} size={20} />
                    }
                  </TouchableOpacity>
                </Animated.View>
              </View>

              {password.length > 0 && (
                <View style={styles.barOuter}>
                  <View style={[styles.barFill, { width: strengthWidth, backgroundColor: strengthColor }]} />
                </View>
              )}
            </AnimatedField>

            {/* Confirm Password */}
            <AnimatedField label="Confirm Password" fadeAnim={fadeAnim} slideAnim={slideAnim}>
              <View style={styles.passwordBox}>
                <TextInput
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  placeholderTextColor={C.textMuted}
                  style={styles.passwordInput}
                />
                <Animated.View style={{ transform: [{ scale: eyeScale2 }] }}>
                  <TouchableOpacity
                    onPress={() => toggleEyeAnim(eyeScale2, setShowConfirmPassword, showConfirmPassword)}
                    style={styles.eyeBtn}
                    activeOpacity={1}
                  >
                    {showConfirmPassword
                      ? <EyeOpenIcon color={C.textMuted} size={20} />
                      : <EyeOffIcon color={C.textMuted} size={20} />
                    }
                  </TouchableOpacity>
                </Animated.View>
              </View>

              {confirmPassword.length > 0 && (
                <Text style={{
                  marginTop: 8,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: 11,
                  letterSpacing: 0.3,
                  color: password === confirmPassword ? C.green : C.red,
                }}>
                  {password === confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                </Text>
              )}
            </AnimatedField>

            {/* Terms & Conditions Checkbox */}
            <Animated.View
              style={[
                styles.termsContainer,
                { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
              ]}
            >
              <TouchableOpacity
                onPress={toggleCheckbox}
                activeOpacity={0.8}
                style={styles.checkboxRow}
              >
                <Animated.View style={{ transform: [{ scale: checkboxScale }] }}>
                  <CheckboxIcon checked={acceptTerms} color={C.accent} />
                </Animated.View>
                <Text style={styles.termsText}>
                  I agree to the{' '}
                  <Text style={styles.linkText}>Terms & Conditions</Text>
                  {' '}and{' '}
                  <Text style={styles.linkText}>Privacy Policy</Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Error */}
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Button */}
            <Animated.View style={[styles.btnWrap, { transform: [{ scale: btnScale }] }]}>
              <TouchableOpacity
                style={[styles.button, (!acceptTerms || loading) && styles.buttonDisabled]}
                activeOpacity={1}
                onPressIn={pressIn}
                onPressOut={pressOut}
                onPress={handleSignUp}
                disabled={!acceptTerms || loading}
              >
                <Text style={styles.buttonText}>
                  {loading ? 'Registering...' : 'Register as Driver →'}
                </Text>
              </TouchableOpacity>
            </Animated.View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

export default DriverRegister;