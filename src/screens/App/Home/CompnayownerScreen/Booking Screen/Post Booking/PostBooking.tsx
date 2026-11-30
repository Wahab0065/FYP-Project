import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Animated,
  Platform,
  StyleSheet,
  Dimensions,
  Easing,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import DateTimePicker from '@react-native-community/datetimepicker';

const { width: SW, height: SH } = Dimensions.get('window');

// Theme Colors (Matching Dashboard)
const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  cardSolid: '#162545',
  border: 'rgba(77,217,255,0.15)',
  borderLight: 'rgba(77,217,255,0.08)',
  text: '#E8F4FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textSub: '#6BBEE0',
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',
  accent: '#4DD9FF',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  neonPurple: '#6BBEE0',
  orange: '#F97316',
  red: '#EF4444',
  yellow: '#FBBF24',
  star: '#FBBF24',
  muted: '#2E4D66',
};

interface FormData {
  pickupLocation: string;
  pickupCoordinates?: { lat: number; lng: number };
  dropoffLocation: string;
  dropoffCoordinates?: { lat: number; lng: number };
  pickupDate: Date;
  goodsType: string;
  weight: string;
  truckType: string;
  bodyType: string;
  budget: string;
  contactPerson: string;
  contactPhone: string;
  instructions: string;
}

interface Option {
  label: string;
  value: string;
}

const goodsTypeOptions: Option[] = [
  { label: 'General Cargo', value: 'General' },
  { label: 'Perishable (Food/Medicine)', value: 'Perishable' },
  { label: 'Fragile (Glass/Electronics)', value: 'Fragile' },
  { label: 'Textiles / Cloth', value: 'Textiles' },
  { label: 'Electronics / Appliances', value: 'Electronics' },
  { label: 'Furniture', value: 'Furniture' },
  { label: 'Other', value: 'Other' },
];

const truckTypeOptions: Option[] = [
  { label: 'HiAce (Small - 1-3 tons)', value: 'HiAce' },
  { label: 'Mazda (Medium - 5-8 tons)', value: 'Mazda' },
  { label: 'Trailer (Large - 15-25 tons)', value: 'Trailer' },
  { label: 'Dumper (Construction)', value: 'Dumper' },
  { label: 'Container (20/40 ft)', value: 'Container' },
];

const bodyTypeOptions: Option[] = [
  { label: 'Open Body', value: 'Open' },
  { label: 'Closed Body', value: 'Closed' },
  { label: 'Refrigerated (Cold Storage)', value: 'Refrigerated' },
  { label: 'Flatbed (Heavy Equipment)', value: 'Flatbed' },
];

// ─── Pulse Dot Component ──────────────────────────────────────────────────────
const PulseDot: React.FC = () => {
  const pulse = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulse, { toValue: 2.2, duration: 900, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0, duration: 900, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 900, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, []);
  return (
    <View style={styles.pulseDotContainer}>
      <Animated.View style={[styles.pulseDotOuter, { transform: [{ scale: pulse }], opacity }]} />
      <View style={styles.pulseDotInner} />
    </View>
  );
};

// ─── Section Card with Animation ─────────────────────────────────────────────
const SectionCard: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(24)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 500, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 500, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[styles.sectionCard, { opacity: anim, transform: [{ translateY: slide }] }]}>
      {children}
    </Animated.View>
  );
};

// ─── Animated Menu Item for Dropdowns ────────────────────────────────────────
const AnimatedDropdownItem: React.FC<{
  onPress: () => void;
  label: string;
  value: string;
  icon: string;
}> = ({ onPress, label, value, icon }) => {
  const pressAnim = useRef(new Animated.Value(1)).current;
  
  const handlePressIn = () => {
    Animated.spring(pressAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  };
  
  const handlePressOut = () => {
    Animated.spring(pressAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();
  };
  
  return (
    <Animated.View style={{ transform: [{ scale: pressAnim }] }}>
      <TouchableOpacity
        style={styles.inputWrapper}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.7}
      >
        <Ionicons name={icon as any} size={18} color={C.neonGreen} style={styles.inputIcon} />
        <Text style={[styles.inputText, !value && { color: C.textMuted }]}>
          {value || label}
        </Text>
        <Ionicons name="chevron-down" size={16} color={C.textMuted} />
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Custom Dropdown with Animation ──────────────────────────────────────────
const CustomDropdown: React.FC<{
  label: string;
  value: string;
  options: Option[];
  onSelect: (value: string) => void;
  icon: string;
  required?: boolean;
}> = ({ label, value, options, onSelect, icon, required = false }) => {
  const [visible, setVisible] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const toggleDropdown = () => {
    if (visible) {
      Animated.parallel([
        Animated.timing(scaleAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(rotateAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      ]).start(() => setVisible(false));
    } else {
      setVisible(true);
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(rotateAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  };

  const selectedOption = options.find(opt => opt.value === value);
  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const pressAnim = useRef(new Animated.Value(1)).current;
  
  const handlePressIn = () => {
    Animated.spring(pressAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  };
  
  const handlePressOut = () => {
    Animated.spring(pressAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();
  };

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>
        {label} {required && <Text style={{ color: C.orange }}>*</Text>}
      </Text>
      <Animated.View style={{ transform: [{ scale: pressAnim }] }}>
        <TouchableOpacity style={styles.dropdownTrigger} onPress={toggleDropdown} onPressIn={handlePressIn} onPressOut={handlePressOut} activeOpacity={0.8}>
          <View style={styles.dropdownTriggerLeft}>
            <Ionicons name={icon as any} size={18} color={C.textMuted} />
            <Text style={[styles.dropdownTriggerText, !value && { color: C.textMuted }]}>
              {selectedOption?.label || `Select ${label.toLowerCase()}`}
            </Text>
          </View>
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Ionicons name="chevron-down" size={18} color={C.textMuted} />
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>

      {visible && (
        <Animated.View style={[styles.dropdownMenu, { opacity: opacityAnim, transform: [{ scaleY: scaleAnim }] }]}>
          <ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>
            {options.map((opt, idx) => (
              <TouchableOpacity
                key={idx}
                style={[styles.dropdownItem, opt.value === value && styles.dropdownItemActive]}
                onPress={() => {
                  onSelect(opt.value);
                  toggleDropdown();
                }}
              >
                <Text style={[styles.dropdownItemText, opt.value === value && { color: C.neonGreen }]}>
                  {opt.label}
                </Text>
                {opt.value === value && <Ionicons name="checkmark" size={16} color={C.neonGreen} />}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
};

// ─── Info Row Component ──────────────────────────────────────────────────────
const InfoRow: React.FC<{
  icon: string;
  label: string;
  value: string;
  accent?: string;
  last?: boolean;
}> = ({ icon, label, value, accent, last }) => (
  <View style={[styles.infoRow, last && { borderBottomWidth: 0 }]}>
    <View style={[styles.infoIconWrap, { backgroundColor: `${accent || C.neonPurple}15` }]}>
      <Ionicons name={icon} size={15} color={accent || C.neonPurple} />
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not provided'}</Text>
    </View>
  </View>
);

const PostBooking = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const userId = auth().currentUser?.uid;
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    pickupLocation: '',
    dropoffLocation: '',
    pickupDate: new Date(),
    goodsType: '',
    weight: '',
    truckType: '',
    bodyType: '',
    budget: '',
    contactPerson: '',
    contactPhone: '',
    instructions: '',
  });

  // Entrance animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const contentFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(headerSlide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(contentFade, { toValue: 1, duration: 600, delay: 150, useNativeDriver: true }),
      Animated.spring(contentSlide, { toValue: 0, delay: 150, tension: 50, friction: 7, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setFormData({ ...formData, pickupDate: selectedDate });
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const openLocationPicker = (type: 'pickup' | 'dropoff') => {
    navigation.navigate('LocationPicker', {
      type,
      onSelect: (location: any) => {
        setFormData(prev => ({
          ...prev,
          ...(type === 'pickup'
            ? {
                pickupLocation: location.address,
                pickupCoordinates: {
                  lat: location.lat,
                  lng: location.lng,
                },
              }
            : {
                dropoffLocation: location.address,
                dropoffCoordinates: {
                  lat: location.lat,
                  lng: location.lng,
                },
              }),
        }));
      },
    });
  };

  const handleSubmit = async () => {
    if (!userId) {
      Alert.alert('Error', 'Please login first');
      return;
    }

    if (!formData.pickupLocation) {
      Alert.alert('Error', 'Please select pickup location');
      return;
    }

    if (!formData.dropoffLocation) {
      Alert.alert('Error', 'Please select dropoff location');
      return;
    }

    if (!formData.goodsType) {
      Alert.alert('Error', 'Please select goods type');
      return;
    }

    if (!formData.weight) {
      Alert.alert('Error', 'Please enter weight');
      return;
    }

    if (!formData.truckType) {
      Alert.alert('Error', 'Please select truck type');
      return;
    }

    if (!formData.bodyType) {
      Alert.alert('Error', 'Please select body type');
      return;
    }

    if (!formData.contactPerson) {
      Alert.alert('Error', 'Please enter contact person name');
      return;
    }

    if (!formData.contactPhone) {
      Alert.alert('Error', 'Please enter contact phone number');
      return;
    }

    setLoading(true);

    try {
      const bookingData = {
        company_id: userId,
        pickup_location: formData.pickupLocation,
        pickup_coordinates: formData.pickupCoordinates || null,
        dropoff_location: formData.dropoffLocation,
        dropoff_coordinates: formData.dropoffCoordinates || null,
        pickup_date: firestore.Timestamp.fromDate(formData.pickupDate),
        goods_type: formData.goodsType,
        weight: parseFloat(formData.weight) || 0,
        truck_type_needed: formData.truckType,
        body_type: formData.bodyType,
        budget: formData.budget ? parseFloat(formData.budget) : null,
        contact_person: formData.contactPerson,
        contact_phone: formData.contactPhone,
        instructions: formData.instructions || '',
        status: 'active',
        created_at: firestore.FieldValue.serverTimestamp(),
      };

      await firestore().collection('bookings').add(bookingData);
      
      Alert.alert(
        'Success', 
        '✅ Booking posted successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
      
    } catch (error: any) {
      console.error('Error:', error);
      Alert.alert('Error', 'Failed to post booking: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <StatusBar
        translucent={false}
        backgroundColor={C.bg}
        barStyle="light-content"
      />
      <SafeAreaView style={styles.safeArea}>
        {/* Animated Header with proper insets */}
        <Animated.View
          style={[
            styles.headerWrapper,
            {
              paddingTop: insets.top,
            },
          ]}
        >
          <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <View style={styles.backBtnInner}>
                <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Post Transportation</Text>
            <View style={styles.headerRightPlaceholder} />
          </LinearGradient>
          <LinearGradient
            colors={[C.neonGreen, C.accent, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.headerLine}
          />
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Animated.View style={{ opacity: contentFade, transform: [{ translateY: contentSlide }] }}>
            {/* Route Details Section */}
            <SectionCard delay={100}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconWrap}>
                  <Ionicons name="map-outline" size={16} color={C.neonGreen} />
                </View>
                <Text style={styles.sectionTitle}>Route Details</Text>
              </View>

              {/* Pickup Location */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Pickup Location <Text style={{ color: C.orange }}>*</Text></Text>
                <AnimatedDropdownItem
                  label="Tap to select pickup location"
                  value={formData.pickupLocation}
                  icon="location-outline"
                  onPress={() => openLocationPicker('pickup')}
                />
                {formData.pickupLocation ? (
                  <TouchableOpacity 
                    style={styles.clearBtn}
                    onPress={() => setFormData(prev => ({ ...prev, pickupLocation: '', pickupCoordinates: undefined }))}
                  >
                    <Ionicons name="close-circle" size={16} color={C.textMuted} />
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* Dropoff Location */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Dropoff Location <Text style={{ color: C.orange }}>*</Text></Text>
                <AnimatedDropdownItem
                  label="Tap to select dropoff location"
                  value={formData.dropoffLocation}
                  icon="location-outline"
                  onPress={() => openLocationPicker('dropoff')}
                />
                {formData.dropoffLocation ? (
                  <TouchableOpacity 
                    style={styles.clearBtn}
                    onPress={() => setFormData(prev => ({ ...prev, dropoffLocation: '', dropoffCoordinates: undefined }))}
                  >
                    <Ionicons name="close-circle" size={16} color={C.textMuted} />
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* Pickup Date */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Pickup Date <Text style={{ color: C.orange }}>*</Text></Text>
                <AnimatedDropdownItem
                  label={formatDate(formData.pickupDate)}
                  value={formatDate(formData.pickupDate)}
                  icon="calendar-outline"
                  onPress={() => setShowDatePicker(true)}
                />
              </View>
            </SectionCard>

            {/* Cargo Details Section */}
            <SectionCard delay={200}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconWrap}>
                  <Ionicons name="cube-outline" size={16} color={C.neonGreen} />
                </View>
                <Text style={styles.sectionTitle}>Cargo Details</Text>
              </View>

              <CustomDropdown
                label="Goods Type"
                value={formData.goodsType}
                options={goodsTypeOptions}
                onSelect={(val) => setFormData({ ...formData, goodsType: val })}
                icon="cube-outline"
                required
              />

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Weight (in tons) <Text style={{ color: C.orange }}>*</Text></Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="fitness-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={formData.weight}
                    onChangeText={(text) => setFormData({ ...formData, weight: text })}
                    placeholder="Enter weight in tons"
                    keyboardType="numeric"
                    placeholderTextColor={C.textMuted}
                  />
                </View>
              </View>

              <CustomDropdown
                label="Truck Type Needed"
                value={formData.truckType}
                options={truckTypeOptions}
                onSelect={(val) => setFormData({ ...formData, truckType: val })}
                icon="car-outline"
                required
              />

              <CustomDropdown
                label="Body Type"
                value={formData.bodyType}
                options={bodyTypeOptions}
                onSelect={(val) => setFormData({ ...formData, bodyType: val })}
                icon="cube-outline"
                required
              />
            </SectionCard>

            {/* Contact & Budget Section */}
            <SectionCard delay={300}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconWrap}>
                  <Ionicons name="call-outline" size={16} color={C.neonGreen} />
                </View>
                <Text style={styles.sectionTitle}>Contact & Budget</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Budget Amount (Optional)</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="cash-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={formData.budget}
                    onChangeText={(text) => setFormData({ ...formData, budget: text })}
                    placeholder="PKR (e.g., 150000)"
                    keyboardType="numeric"
                    placeholderTextColor={C.textMuted}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Contact Person <Text style={{ color: C.orange }}>*</Text></Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={formData.contactPerson}
                    onChangeText={(text) => setFormData({ ...formData, contactPerson: text })}
                    placeholder="Contact person name"
                    placeholderTextColor={C.textMuted}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Contact Phone <Text style={{ color: C.orange }}>*</Text></Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="call-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={formData.contactPhone}
                    onChangeText={(text) => setFormData({ ...formData, contactPhone: text })}
                    placeholder="03XX-XXXXXXX"
                    keyboardType="phone-pad"
                    placeholderTextColor={C.textMuted}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Additional Instructions (Optional)</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="document-text-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={formData.instructions}
                    onChangeText={(text) => setFormData({ ...formData, instructions: text })}
                    placeholder="Any special requirements..."
                    multiline
                    numberOfLines={4}
                    placeholderTextColor={C.textMuted}
                    textAlignVertical="top"
                  />
                </View>
              </View>
            </SectionCard>

            {/* Summary Section */}
            <SectionCard delay={400}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconWrap}>
                  <Ionicons name="document-text-outline" size={16} color={C.neonGreen} />
                </View>
                <Text style={styles.sectionTitle}>Booking Summary</Text>
              </View>
              <InfoRow icon="location-outline" label="From" value={formData.pickupLocation || 'Not selected'} accent={C.neonGreen} />
              <InfoRow icon="flag-outline" label="To" value={formData.dropoffLocation || 'Not selected'} accent={C.neonPurple} />
              <InfoRow icon="cube-outline" label="Cargo" value={formData.goodsType || 'Not selected'} accent={C.accent} />
              <InfoRow icon="car-outline" label="Truck" value={formData.truckType || 'Not selected'} accent={C.neonGreen} last />
            </SectionCard>

            {/* Submit Button */}
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
              <LinearGradient
                colors={[C.neonGreen, '#00B37E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitBtnGradient}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={C.bg} />
                ) : (
                  <>
                    <Ionicons name="send-outline" size={18} color={C.bg} />
                    <Text style={styles.submitBtnText}>POST BOOKING</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Footer */}
            <View style={styles.footer}>
              <PulseDot />
              <Text style={styles.footerText}>Secure booking • All fields are verified</Text>
            </View>
          </Animated.View>
        </ScrollView>

        {showDatePicker && (
          <DateTimePicker
            value={formData.pickupDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            minimumDate={new Date()}
          />
        )}
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },
  
  // Header styles
  headerWrapper: {
    backgroundColor: C.bg,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    minHeight: 60,
  },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { 
    fontSize: 20, 
    fontWeight: '800', 
    color: C.textPrimary, 
    flex: 1, 
    textAlign: 'center' 
  },
  headerRightPlaceholder: { width: 42 },
  headerLine: { height: 2, width: '100%' },
  
  scrollContent: { padding: 16, paddingBottom: 40 },
  
  // Section Card
  sectionCard: {
    backgroundColor: C.card,
    borderRadius: 18,
    marginBottom: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  sectionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: `${C.neonGreen}1A`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.textSecondary, letterSpacing: 0.3 },
  
  // Input Groups
  inputGroup: { marginBottom: 16, position: 'relative' },
  inputLabel: { fontSize: 12, fontWeight: '600', color: C.textSecondary, marginBottom: 8, letterSpacing: 0.2 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: `${C.neonGreen}1F`,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: C.textPrimary, paddingVertical: 12 },
  inputText: { flex: 1, fontSize: 14, color: C.textPrimary, paddingVertical: 12 },
  textArea: { height: 80, textAlignVertical: 'top' },
  clearBtn: {
    position: 'absolute',
    right: 12,
    top: 38,
    zIndex: 1,
  },
  
  // Dropdown styles
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: `${C.neonGreen}1F`,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  dropdownTriggerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dropdownTriggerText: { fontSize: 14, color: C.textPrimary },
  dropdownMenu: {
    marginTop: 8,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  dropdownItemActive: { backgroundColor: `${C.neonGreen}0D` },
  dropdownItemText: { fontSize: 13, color: C.textSecondary },
  
  // Info Row
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  infoIconWrap: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: C.textMuted, marginBottom: 2 },
  infoValue: { fontSize: 14, color: C.textPrimary, fontWeight: '500' },
  
  // Submit Button
  submitBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 8, marginBottom: 20 },
  submitBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  submitBtnText: { fontSize: 15, fontWeight: '800', color: C.bg, letterSpacing: 0.5 },
  
  // Footer
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 20,
    marginTop: 4,
  },
  footerText: { fontSize: 11, color: C.textMuted, letterSpacing: 0.3 },
  
  // Pulse Dot
  pulseDotContainer: { width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  pulseDotOuter: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: C.neonGreen, opacity: 0.3 },
  pulseDotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.neonGreen },
});

export default PostBooking;