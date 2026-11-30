// TruckOwnerProfile/index.tsx
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  Linking,
  StyleSheet,
  Dimensions,
  StatusBar,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

const { width: SW } = Dimensions.get('window');

// ─── Theme Colors (Matching Dashboard) ────────────────────────────────────────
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
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',
  accent: '#4DD9FF',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  purple: '#6BBEE0',
  star: '#FBBF24',
  orange: '#F97316',
  red: '#EF4444',
  muted: '#2E4D66',
};

// ─── Types ────────────────────────────────────────────────────────────────────
interface TruckOwnerProfile {
  id: string;
  owner_name: string;
  name: string;
  phone: string;
  city: string;
  averageRating: number;
  totalTrips: number;
  totalTrucks: number;
  email?: string;
  profileImage?: string;
  cnic?: string;
  licenseNumber?: string;
  bio?: string;
  address?: string;
  joinedDate?: Date;
}

// ─── Pulse Dot ────────────────────────────────────────────────────────────────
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

// ─── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  icon: React.ReactNode;
  value: string;
  label: string;
  accentColor: string;
  index: number;
}
const StatCard: React.FC<StatCardProps> = ({ icon, value, label, accentColor, index }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 500, delay: 300 + index * 100, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, delay: 300 + index * 100, tension: 80, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[styles.statCard, { opacity: anim, transform: [{ scale }] }]}>
      <View style={[styles.statIconBg, { backgroundColor: `${accentColor}18` }]}>{icon}</View>
      <Text style={[styles.statValue, { color: accentColor }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
};

// ─── Section Card ─────────────────────────────────────────────────────────────
interface SectionCardProps {
  children: React.ReactNode;
  delay?: number;
}
const SectionCard: React.FC<SectionCardProps> = ({ children, delay = 0 }) => {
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

// ─── Info Row ─────────────────────────────────────────────────────────────────
interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
  accent?: string;
  action?: React.ReactNode;
  last?: boolean;
}
const InfoRow: React.FC<InfoRowProps> = ({ icon, label, value, accent, action, last }) => (
  <View style={[styles.infoRow, last && { borderBottomWidth: 0 }]}>
    <View style={[styles.infoIconWrap, { backgroundColor: `${accent || C.purple}15` }]}>
      <Ionicons name={icon} size={16} color={accent || C.purple} />
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not provided'}</Text>
    </View>
    {action}
  </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
const TruckOwnerProfile: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { ownerId } = route.params as { ownerId: string };

  const [loading, setLoading] = useState(true);
  const [ownerData, setOwnerData] = useState<TruckOwnerProfile | null>(null);
  const [recentTrips, setRecentTrips] = useState<any[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);
  const loggedInUserId = auth().currentUser?.uid;

  // Animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const avatarScale = useRef(new Animated.Value(0.6)).current;
  const avatarOpacity = useRef(new Animated.Value(0)).current;
  const nameSlide = useRef(new Animated.Value(20)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;

  const runEntrance = () => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(headerSlide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(avatarScale, { toValue: 1, delay: 200, tension: 70, friction: 7, useNativeDriver: true }),
      Animated.timing(avatarOpacity, { toValue: 1, duration: 400, delay: 200, useNativeDriver: true }),
      Animated.timing(nameSlide, { toValue: 0, duration: 450, delay: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(nameOpacity, { toValue: 1, duration: 450, delay: 350, useNativeDriver: true }),
    ]).start();
  };

  const fetchOwnerData = async () => {
    try {
      setLoading(true);
      const ownerDoc = await firestore().collection('truckowners').doc(ownerId).get();
      if (!ownerDoc.exists) {
        Alert.alert('Error', 'Truck owner not found');
        navigation.goBack();
        return;
      }
      const data = ownerDoc.data();

      let trucksList: any[] = [];
      try {
        const ts = await firestore().collection('trucks').where('owner_id', '==', ownerId).get();
        ts.forEach(doc => trucksList.push({ id: doc.id, ...doc.data() }));
      } catch {}

      let tripsList: any[] = [];
      try {
        const ts = await firestore()
          .collection('trips')
          .where('owner_id', '==', ownerId)
          .orderBy('created_at', 'desc')
          .limit(5)
          .get();
        ts.forEach(doc => tripsList.push({ id: doc.id, ...doc.data() }));
      } catch {}

      setOwnerData({
        id: ownerId,
        owner_name: data?.owner_name || data?.name || 'Unknown',
        name: data?.name || data?.owner_name || 'Unknown',
        phone: data?.phone || data?.phoneNumber || 'N/A',
        city: data?.city || 'Not specified',
        averageRating: data?.averageRating || 0,
        totalTrips: data?.totalTrips || 0,
        totalTrucks: trucksList.length,
        email: data?.email || '',
        profileImage: data?.profileImage || '',
        cnic: data?.cnic || '',
        licenseNumber: data?.licenseNumber || '',
        bio: data?.bio || '',
        address: data?.address || '',
        joinedDate: data?.createdAt?.toDate(),
      });
      setTrucks(trucksList);
      setRecentTrips(tripsList);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ownerId) fetchOwnerData();
  }, [ownerId]);

  useEffect(() => {
    if (!loading && ownerData) runEntrance();
  }, [loading, ownerData]);

  const handleCall = () => {
    if (!ownerData?.phone || ownerData.phone === 'N/A') {
      Alert.alert('Unavailable', 'Phone number not available');
      return;
    }
    Linking.openURL(`tel:${ownerData.phone}`);
  };

  const handleSendMessage = async () => {
    if (!loggedInUserId) { Alert.alert('Error', 'Please login to send message'); return; }
    try {
      await firestore().collection('messages').add({
        fromId: loggedInUserId,
        toId: ownerId,
        message: `Hi, I'm interested in working with you.`,
        timestamp: firestore.FieldValue.serverTimestamp(),
        read: false,
      });
      Alert.alert('Sent', 'Message sent successfully!');
    } catch {
      Alert.alert('Error', 'Failed to send message');
    }
  };

  const renderStars = (rating: number) => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    return (
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {[...Array(5)].map((_, i) => (
          <Ionicons
            key={i}
            name={i < full ? 'star' : i === full && half ? 'star-half' : 'star-outline'}
            size={15}
            color={i < full || (i === full && half) ? C.star : C.textMuted}
          />
        ))}
      </View>
    );
  };

  const getInitial = () => ownerData?.owner_name?.charAt(0).toUpperCase() || 'T';
  const getMemberSince = () => {
    if (!ownerData?.joinedDate) return 'Recently';
    return ownerData.joinedDate.toLocaleDateString('en-PK', { month: 'long', year: 'numeric' });
  };

  const isTopRated = (ownerData?.averageRating || 0) >= 4.5;
  const hasRating = (ownerData?.averageRating || 0) > 0;
  const hasPhone = ownerData?.phone && ownerData.phone !== 'N/A';

  // Loading
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Profile</Text>
        <Text style={styles.loadingSubtitle}>Fetching owner data...</Text>
      </View>
    );
  }

  // Error
  if (!ownerData) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <View style={styles.errorIconWrap}>
          <Ionicons name="alert-circle-outline" size={40} color={C.red} />
        </View>
        <Text style={styles.errorTitle}>Owner not found</Text>
        <TouchableOpacity style={styles.errorBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.errorBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Main Render
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
      <Animated.View style={[styles.headerWrapper, { opacity: headerOpacity, transform: [{ translateY: headerSlide }] }]}>
        <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <View style={styles.backBtnInner}>
              <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
            </View>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Owner Profile</Text>
          </View>

          <View style={styles.headerRight}>
            <PulseDot />
            <Text style={styles.liveLabel}>LIVE</Text>
          </View>
        </LinearGradient>
        <LinearGradient
          colors={[C.neonGreen, C.accent, 'transparent']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.headerLine}
        />
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Avatar Section */}
        <View style={styles.heroSection}>
          <View style={[styles.avatarGlow, { backgroundColor: isTopRated ? `${C.neonGreen}15` : `${C.purple}15` }]} />

          <Animated.View style={{ transform: [{ scale: avatarScale }], opacity: avatarOpacity }}>
            <View style={styles.avatarRing}>
              <LinearGradient
                colors={isTopRated ? [C.neonGreen, C.accent] : [C.purple, C.accent]}
                style={styles.avatarGradient}
              >
                {ownerData.profileImage ? (
                  <Image source={{ uri: ownerData.profileImage }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarText}>{getInitial()}</Text>
                )}
              </LinearGradient>
            </View>
            {isTopRated && (
              <View style={styles.crownBadge}>
                <Text style={styles.crownEmoji}>👑</Text>
              </View>
            )}
          </Animated.View>

          <Animated.View style={{ opacity: nameOpacity, transform: [{ translateY: nameSlide }], alignItems: 'center' }}>
            <Text style={styles.ownerName}>{ownerData.owner_name}</Text>

            <View style={styles.ratingPill}>
              {renderStars(ownerData.averageRating)}
              <View style={styles.ratingDivider} />
              <Text style={styles.ratingValue}>
                {hasRating ? ownerData.averageRating.toFixed(1) : 'No rating'}
              </Text>
            </View>

            <View style={styles.memberRow}>
              <Ionicons name="calendar-outline" size={12} color={C.textMuted} />
              <Text style={styles.memberText}>Member since {getMemberSince()}</Text>
            </View>

            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={13} color={C.neonGreen} />
              <Text style={styles.verifiedText}>Verified Truck Owner</Text>
            </View>
          </Animated.View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard
            icon={<MaterialIcons name="local-shipping" size={22} color={C.purple} />}
            value={String(ownerData.totalTrucks)}
            label="Trucks"
            accentColor={C.purple}
            index={0}
          />
          <StatCard
            icon={<Ionicons name="map-outline" size={22} color={C.accent} />}
            value={String(ownerData.totalTrips)}
            label="Trips"
            accentColor={C.accent}
            index={1}
          />
          <StatCard
            icon={<Ionicons name="star" size={22} color={C.star} />}
            value={hasRating ? ownerData.averageRating.toFixed(1) : '—'}
            label="Rating"
            accentColor={C.star}
            index={2}
          />
        </View>

        {/* Contact Info */}
        <SectionCard delay={400}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="information-circle" size={16} color={C.neonGreen} />
            </View>
            <Text style={styles.sectionTitle}>Contact Information</Text>
          </View>

          <InfoRow icon="person-outline" label="Full Name" value={ownerData.owner_name} accent={C.purple} />
          <InfoRow icon="mail-outline" label="Email" value={ownerData.email || ''} accent={C.accent} />
          <InfoRow
            icon="call-outline"
            label="Phone"
            value={hasPhone ? ownerData.phone : ''}
            accent={C.neonGreen}
            action={
              hasPhone ? (
                <TouchableOpacity style={styles.callChip} onPress={handleCall}>
                  <Ionicons name="call" size={12} color={C.neonGreen} />
                  <Text style={styles.callChipText}>Call</Text>
                </TouchableOpacity>
              ) : undefined
            }
          />
          <InfoRow icon="location-outline" label="City" value={ownerData.city} accent={C.star} />
          {ownerData.address ? (
            <InfoRow icon="navigate-outline" label="Address" value={ownerData.address} accent={C.textMuted} last />
          ) : null}
          {ownerData.bio ? (
            <InfoRow icon="document-text-outline" label="Bio" value={ownerData.bio} accent={C.neonBlue} last />
          ) : null}
        </SectionCard>

        {/* Trucks */}
        {trucks.length > 0 && (
          <SectionCard delay={500}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <MaterialIcons name="local-shipping" size={16} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>Trucks</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{trucks.length}</Text>
              </View>
            </View>

            {trucks.map((truck, index) => (
              <View key={truck.id} style={[styles.truckItem, index === trucks.length - 1 && { borderBottomWidth: 0, marginBottom: 0 }]}>
                <View style={styles.truckLeft}>
                  <View style={styles.truckIconWrap}>
                    <MaterialIcons name="local-shipping" size={18} color={C.purple} />
                  </View>
                  <View>
                    <Text style={styles.truckNumber}>Truck #{index + 1}</Text>
                    <Text style={styles.truckSub}>
                      {truck.registration_number || truck.truck_number || 'N/A'} · {truck.type || 'Standard'}
                    </Text>
                  </View>
                </View>
                <View style={[styles.statusChip, {
                  backgroundColor: truck.isAvailable ? `${C.neonGreen}15` : `${C.red}15`,
                  borderColor: truck.isAvailable ? `${C.neonGreen}30` : `${C.red}30`,
                }]}>
                  <View style={[styles.statusDot, { backgroundColor: truck.isAvailable ? C.neonGreen : C.red }]} />
                  <Text style={[styles.statusText, { color: truck.isAvailable ? C.neonGreen : C.red }]}>
                    {truck.isAvailable ? 'Available' : 'On Trip'}
                  </Text>
                </View>
              </View>
            ))}
          </SectionCard>
        )}

        {/* Recent Trips */}
        {recentTrips.length > 0 && (
          <SectionCard delay={600}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="briefcase-outline" size={16} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>Recent Trips</Text>
            </View>

            {recentTrips.map((trip, index) => {
              const statusColor =
                trip.status === 'completed' ? C.neonGreen :
                trip.status === 'active' ? C.star : C.purple;
              return (
                <View key={trip.id} style={[styles.tripItem, index === recentTrips.length - 1 && { borderBottomWidth: 0, marginBottom: 0 }]}>
                  <View style={styles.tripTop}>
                    <View style={{ flex: 1, marginRight: 10 }}>
                      <Text style={styles.tripRoute} numberOfLines={1}>
                        {trip.pickup_location || 'Unknown'} → {trip.dropoff_location || 'Unknown'}
                      </Text>
                      <Text style={styles.tripGoods}>{trip.goods_type || 'General Cargo'}</Text>
                    </View>
                    <Text style={styles.tripPrice}>PKR {(trip.price || 0).toLocaleString()}</Text>
                  </View>
                  <View style={styles.tripBottom}>
                    <View style={[styles.statusChip, {
                      backgroundColor: `${statusColor}15`,
                      borderColor: `${statusColor}30`,
                    }]}>
                      <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                      <Text style={[styles.statusText, { color: statusColor }]}>
                        {trip.status === 'completed' ? 'Completed' : trip.status === 'active' ? 'In Progress' : 'Pending'}
                      </Text>
                    </View>
                    <Text style={styles.tripDate}>
                      {trip.completed_at?.toDate().toLocaleDateString() ||
                       trip.created_at?.toDate().toLocaleDateString() || 'Recent'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </SectionCard>
        )}

        {/* Action Buttons */}
        <SectionCard delay={700}>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleSendMessage} activeOpacity={0.8}>
              <LinearGradient colors={[C.accent, C.cyan]} style={styles.actionBtnGradient}>
                <Ionicons name="chatbubble-ellipses" size={18} color="#fff" />
                <Text style={styles.actionBtnText}>Send Message</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={handleCall} activeOpacity={0.8}>
              <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.actionBtnGradient}>
                <Ionicons name="call" size={18} color={C.bg} />
                <Text style={[styles.actionBtnText, { color: C.bg }]}>Call Now</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SectionCard>

        {/* Footer */}
        <View style={styles.footer}>
          <PulseDot />
          <Text style={styles.footerText}>Real-time data • Auto updates</Text>
        </View>
      </ScrollView>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  // Loading
  loadingContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingTitle: { fontSize: 18, fontWeight: '700', color: C.textPrimary, marginTop: 8 },
  loadingSubtitle: { fontSize: 13, color: C.textMuted },

  // Error
  errorContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', gap: 14 },
  errorIconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: `${C.red}15`, justifyContent: 'center', alignItems: 'center' },
  errorTitle: { fontSize: 17, fontWeight: '700', color: C.textSecondary },
  errorBtn: { paddingHorizontal: 24, paddingVertical: 11, borderRadius: 12, backgroundColor: `${C.purple}15`, borderWidth: 1, borderColor: `${C.purple}30` },
  errorBtnText: { fontSize: 14, fontWeight: '600', color: C.purple },

  // Header
  headerWrapper: { zIndex: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 54 : 44, paddingBottom: 14 },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: C.border, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.4 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 5, width: 60, justifyContent: 'flex-end' },
  liveLabel: { fontSize: 10, fontWeight: '800', color: C.neonGreen, letterSpacing: 1 },
  headerLine: { height: 1.5, width: '100%', opacity: 0.6 },

  // Pulse dot
  pulseDotContainer: { width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  pulseDotOuter: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: C.neonGreen, opacity: 0.3 },
  pulseDotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.neonGreen },

  // Scroll
  scrollContent: { paddingBottom: 48 },

  // Hero / Avatar
  heroSection: { alignItems: 'center', paddingTop: 32, paddingBottom: 24, paddingHorizontal: 16 },
  avatarGlow: { position: 'absolute', top: 27, width: 115, height: 115, borderRadius: 80 },
  avatarRing: { width: 104, height: 104, borderRadius: 52, padding: 3, backgroundColor: C.bg, borderWidth: 2, borderColor: `${C.neonGreen}50`, marginBottom: 14 },
  avatarGradient: { width: 96, height: 96, borderRadius: 48, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImage: { width: 96, height: 96, borderRadius: 48 },
  avatarText: { fontSize: 36, fontWeight: '800', color: '#fff' },
  crownBadge: { position: 'absolute', top: -6, right: -4, width: 24, height: 24, borderRadius: 12, backgroundColor: C.card, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: C.neonGreen },
  crownEmoji: { fontSize: 12 },
  ownerName: { fontSize: 22, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3, marginBottom: 10 },
  ratingPill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: C.border, marginBottom: 10 },
  ratingDivider: { width: 1, height: 14, backgroundColor: C.border },
  ratingValue: { fontSize: 13, fontWeight: '700', color: C.star },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
  memberText: { fontSize: 12, color: C.textMuted },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: `${C.neonGreen}15`, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: `${C.neonGreen}30` },
  verifiedText: { fontSize: 11, fontWeight: '600', color: C.neonGreen },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border, gap: 6 },
  statIconBg: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, color: C.textMuted, fontWeight: '500' },

  // Section card
  sectionCard: { backgroundColor: C.card, borderRadius: 18, marginHorizontal: 16, marginBottom: 12, padding: 16, borderWidth: 1, borderColor: C.border },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionIconWrap: { width: 28, height: 28, borderRadius: 8, backgroundColor: `${C.neonGreen}15`, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.textSecondary, flex: 1, letterSpacing: 0.3 },
  countBadge: { backgroundColor: `${C.neonGreen}15`, borderWidth: 1, borderColor: `${C.neonGreen}30`, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  countBadgeText: { fontSize: 11, fontWeight: '700', color: C.neonGreen },

  // Info rows
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  infoIconWrap: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: C.textMuted, marginBottom: 2 },
  infoValue: { fontSize: 14, color: C.textPrimary, fontWeight: '500' },
  callChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: `${C.neonGreen}15`, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9, borderWidth: 1, borderColor: `${C.neonGreen}30` },
  callChipText: { fontSize: 12, fontWeight: '700', color: C.neonGreen },

  // Trucks
  truckItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)', marginBottom: 4 },
  truckLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  truckIconWrap: { width: 36, height: 36, borderRadius: 10, backgroundColor: `${C.purple}15`, justifyContent: 'center', alignItems: 'center' },
  truckNumber: { fontSize: 13, fontWeight: '700', color: C.textPrimary },
  truckSub: { fontSize: 11, color: C.textMuted, marginTop: 2 },

  // Trips
  tripItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)', marginBottom: 4 },
  tripTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 },
  tripRoute: { fontSize: 13, fontWeight: '600', color: C.textPrimary },
  tripGoods: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  tripPrice: { fontSize: 13, fontWeight: '700', color: C.neonGreen },
  tripBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tripDate: { fontSize: 10, color: C.textMuted },

  // Status chip
  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: '700' },

  // Action buttons
  actionRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, borderRadius: 14, overflow: 'hidden' },
  actionBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  // Footer
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 20, marginBottom: 20 },
  footerText: { fontSize: 11, color: C.textMuted, letterSpacing: 0.3 },
});

export default TruckOwnerProfile;