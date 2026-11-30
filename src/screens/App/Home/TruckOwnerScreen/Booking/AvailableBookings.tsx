// Available Bookings — Truck Owner browses company bookings from Firestore
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Animated,
  Easing,
  StyleSheet,
  Platform,
  RefreshControl,
} from 'react-native';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const C = {
  bg: '#0D1B35', surface: '#112040', card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)', textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0', textMuted: '#4A6B84',
  accent: '#4DD9FF', green: '#00E5A0', neonGreen: '#00E5A0',
  yellow: '#FBBF24', red: '#EF4444', blue: '#3B82F6', orange: '#F97316',
};

// Statuses that mean "no longer available"
const CLOSED = ['completed', 'cancelled', 'canceled', 'rejected', 'expired', 'confirmed', 'in-progress', 'in_progress'];
// If I already sent an offer with these statuses, hide from available
const MY_OFFER_HIDE = ['pending', 'accepted'];

interface Booking {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: Date | null;
  goods_type: string;
  weight: number;
  budget: number;
  truck_type: string;
  body_type: string;
  company_name: string;
  contact_person: string;
  status: string;
}

const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const formatDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

// ─── Booking Card ─────────────────────────────────────────────────────────
const BookingCard: React.FC<{ booking: Booking; index: number; onPress: () => void }> = ({ booking, index, onPress }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 350, delay: Math.min(index, 8) * 55, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 350, delay: Math.min(index, 8) * 55, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        activeOpacity={0.85}
      >
        <LinearGradient colors={[`${C.yellow}0D`, 'transparent']} style={styles.cardGlow} />

        {/* Company Badge */}
        {!!booking.company_name && (
          <View style={styles.companyBadge}>
            <Ionicons name="business-outline" size={11} color={C.accent} />
            <Text style={styles.companyBadgeText}>{booking.company_name}</Text>
          </View>
        )}

        {/* Route */}
        <View style={styles.routeRow}>
          <View style={styles.routeCol}>
            <Text style={styles.routeLabel}>Pickup</Text>
            <Text style={styles.routeCity} numberOfLines={2}>{booking.pickup_location || '—'}</Text>
          </View>
          <View style={styles.routeArrow}>
            <Ionicons name="arrow-forward" size={18} color={C.yellow} />
          </View>
          <View style={[styles.routeCol, { alignItems: 'flex-end' }]}>
            <Text style={styles.routeLabel}>Dropoff</Text>
            <Text style={[styles.routeCity, { textAlign: 'right' }]} numberOfLines={2}>{booking.dropoff_location || '—'}</Text>
          </View>
        </View>

        {/* Meta Grid */}
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={12} color={C.textMuted} />
            <Text style={styles.metaText}>{formatDate(booking.pickup_date)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="cube-outline" size={12} color={C.textMuted} />
            <Text style={styles.metaText}>{booking.goods_type || '—'}</Text>
          </View>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons name="weight" size={12} color={C.textMuted} />
            <Text style={styles.metaText}>{booking.weight || 0} tons</Text>
          </View>
          {!!booking.truck_type && (
            <View style={styles.metaItem}>
              <MaterialCommunityIcons name="truck-outline" size={12} color={C.textMuted} />
              <Text style={styles.metaText}>{booking.truck_type}</Text>
            </View>
          )}
        </View>

        {/* Budget + CTA */}
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.budgetLabel}>Budget</Text>
            <Text style={styles.budgetValue}>
              {booking.budget ? `PKR ${booking.budget.toLocaleString()}` : 'Negotiable'}
            </Text>
          </View>
          <TouchableOpacity style={styles.offerBtn} onPress={onPress} activeOpacity={0.85}>
            <LinearGradient colors={[C.yellow, C.orange]} style={styles.offerBtnGrad}>
              <Text style={styles.offerBtnText}>Send Offer →</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Main Screen ─────────────────────────────────────────────────────────
export default function AvailableBookings() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const uid = auth().currentUser?.uid;
      if (!uid) return;

      // Get all bookings that are open/active
      const snap = await firestore()
        .collection('bookings')
        .orderBy('created_at', 'desc')
        .get();

      // Get my existing offers to hide already-offered bookings
      const myOffersSnap = await firestore()
        .collection('offers')
        .where('owner_id', '==', uid)
        .get();

      const myOfferedBookingIds = new Set(
        myOffersSnap.docs
          .filter(d => MY_OFFER_HIDE.includes((d.data().status || '').toLowerCase()))
          .map(d => d.data().booking_id)
      );

      const rows: Booking[] = [];

      for (const doc of snap.docs) {
        const d = doc.data();
        const status = (d.status || 'active').toLowerCase();

        // Skip closed bookings
        if (CLOSED.includes(status)) continue;
        // Skip if I already offered
        if (myOfferedBookingIds.has(doc.id)) continue;

        // Get company name
        let companyName = d.company_name || '';
        if (!companyName && d.company_id) {
          const co: any = await firestore().collection('companyOwners').doc(d.company_id).get();
          if (docExists(co)) companyName = co.data()?.name || co.data()?.company_name || '';
        }

        rows.push({
          id: doc.id,
          pickup_location: d.pickup_location || d.pickupLocation || '',
          dropoff_location: d.dropoff_location || d.dropoffLocation || '',
          pickup_date: toDate(d.pickup_date || d.pickupDate),
          goods_type: d.goods_type || d.goodsType || '',
          weight: d.weight || 0,
          budget: d.budget || 0,
          truck_type: d.truck_type || d.truckType || '',
          body_type: d.body_type || d.bodyType || '',
          company_name: companyName,
          contact_person: d.contact_person || d.contactPerson || '',
          status,
        });
      }

      setBookings(rows);
    } catch (e) {
      console.error('AvailableBookings error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => { setRefreshing(true); fetchBookings(); };

  const filtered = useMemo(() => {
    if (!search.trim()) return bookings;
    const q = search.toLowerCase();
    return bookings.filter(b =>
      b.pickup_location.toLowerCase().includes(q) ||
      b.dropoff_location.toLowerCase().includes(q) ||
      b.goods_type.toLowerCase().includes(q) ||
      b.company_name.toLowerCase().includes(q)
    );
  }, [search, bookings]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
      <Animated.View style={[styles.headerWrap, { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }] }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={C.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Available Bookings</Text>
            <Text style={styles.headerSub}>
              {loading ? 'Loading...' : `${bookings.length} booking${bookings.length !== 1 ? 's' : ''} available`}
            </Text>
          </View>
          <View style={{ width: 42 }} />
        </View>
        <LinearGradient colors={[C.yellow, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </Animated.View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={C.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by route, goods, company..."
          placeholderTextColor={C.textMuted}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />
        {!!search && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={C.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={C.yellow} size="large" />
          <Text style={styles.loadingText}>Fetching available bookings...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.yellow} />}
        >
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <MaterialCommunityIcons name="file-document-outline" size={52} color={C.textMuted} />
              <Text style={styles.emptyTitle}>
                {search ? 'No bookings match your search' : 'No available bookings right now'}
              </Text>
              <Text style={styles.emptySub}>Pull down to refresh</Text>
            </View>
          ) : (
            filtered.map((b, i) => (
              <BookingCard
                key={b.id}
                booking={b}
                index={i}
                onPress={() => navigation.navigate('SendOfferCompany', { bookingId: b.id })}
              />
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  loadingText: { color: C.textSecondary, marginTop: 10, fontSize: 13 },

  headerWrap: { backgroundColor: C.bg, ...Platform.select({ android: { elevation: 8 } }) },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10, minHeight: 60 },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: C.textPrimary },
  headerSub: { fontSize: 11, color: C.textMuted, marginTop: 1 },
  headerLine: { height: 2, width: '100%' },

  searchWrap: { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 14, borderWidth: 1, borderColor: C.border, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: C.textPrimary, paddingVertical: 12 },

  scroll: { paddingHorizontal: 16, paddingBottom: 40 },

  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 16, marginBottom: 14, overflow: 'hidden' },
  cardGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 60, borderRadius: 18 },
  companyBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: `${C.accent}1A`, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginBottom: 10 },
  companyBadgeText: { fontSize: 11, color: C.accent, fontWeight: '600' },
  routeRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  routeCol: { flex: 1 },
  routeArrow: { paddingHorizontal: 8, paddingTop: 14 },
  routeLabel: { fontSize: 10, color: C.textMuted, marginBottom: 3 },
  routeCity: { fontSize: 14, fontWeight: '700', color: C.textPrimary },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, backgroundColor: C.surface, borderRadius: 12, padding: 10, marginBottom: 14 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4, minWidth: '45%' },
  metaText: { fontSize: 11, color: C.textSecondary },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  budgetLabel: { fontSize: 10, color: C.textMuted, marginBottom: 2 },
  budgetValue: { fontSize: 16, fontWeight: '800', color: C.yellow },
  offerBtn: { borderRadius: 10, overflow: 'hidden' },
  offerBtnGrad: { paddingHorizontal: 16, paddingVertical: 10 },
  offerBtnText: { fontSize: 13, fontWeight: '800', color: C.bg },

  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700', marginTop: 14, textAlign: 'center', paddingHorizontal: 24 },
  emptySub: { color: C.textMuted, fontSize: 12, marginTop: 6 },
});
