// screens/owner/OwnerEarnings.tsx  (code + styles in one file)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

// Theme Colors (Matching Dashboard)
const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  blue: '#3B82F6',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  orange: '#F97316',
  purple: '#A78BFA',
  red: '#EF4444',
};

type Period = 'month' | 'year' | 'all';

interface TripEarning {
  id: string;
  route: string;
  bookingPrice: number;
  driverPayment: number;
  ownerRevenue: number;
  expenses: number;
  profit: number;
  date: string;
  timestamp: Date;
}

interface RawTrip {
  id: string;
  data: any;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const money = (n: number) => Math.round(n).toLocaleString();

// ─── Stat card ────────────────────────────────────────────────────────────────
const StatCard: React.FC<{
  icon: string;
  value: number;
  label: string;
  color: string;
  wide?: boolean;
  index: number;
}> = ({ icon, value, label, color, wide, index }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: index * 80 + 150, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View
      style={[
        wide ? styles.statWrapWide : styles.statWrap,
        { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] },
      ]}
    >
      <LinearGradient colors={[`${color}33`, `${color}0D`]} style={[styles.statCard, { borderColor: `${color}55` }]}>
        <View style={[styles.statIcon, { backgroundColor: `${color}26` }]}>
          <MaterialCommunityIcons name={icon} size={22} color={color} />
        </View>
        <Text style={[wide ? styles.statValueBig : styles.statValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
          {value < 0 ? '-' : ''}PKR {money(Math.abs(value))}
        </Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

// ─── Trip card ────────────────────────────────────────────────────────────────
const TripCard: React.FC<{ trip: TripEarning; index: number; onPress: () => void }> = ({ trip, index, onPress }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(24)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 380, delay: Math.min(index, 6) * 70, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 380, delay: Math.min(index, 6) * 70, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const profitColor = trip.profit >= 0 ? C.green : C.red;

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[styles.tripCard, { borderLeftColor: profitColor }]}>
        <View style={styles.tripTop}>
          <Text style={styles.tripRoute} numberOfLines={2}>{trip.route}</Text>
          <Text style={styles.tripDate}>{trip.date}</Text>
        </View>

        <View style={styles.tripGrid}>
          <View style={styles.tripCol}>
            <Text style={styles.tripColLabel}>Booking</Text>
            <Text style={[styles.tripColValue, { color: C.blue }]} numberOfLines={1} adjustsFontSizeToFit>
              {money(trip.bookingPrice)}
            </Text>
          </View>
          <View style={styles.tripCol}>
            <Text style={styles.tripColLabel}>Driver</Text>
            <Text style={[styles.tripColValue, { color: C.orange }]} numberOfLines={1} adjustsFontSizeToFit>
              {money(trip.driverPayment)}
            </Text>
          </View>
          <View style={styles.tripCol}>
            <Text style={styles.tripColLabel}>Expenses</Text>
            <Text style={[styles.tripColValue, { color: C.red }]} numberOfLines={1} adjustsFontSizeToFit>
              {money(trip.expenses)}
            </Text>
          </View>
          <View style={styles.tripCol}>
            <Text style={styles.tripColLabel}>Profit</Text>
            <Text style={[styles.tripColValue, { color: profitColor }]} numberOfLines={1} adjustsFontSizeToFit>
              {trip.profit < 0 ? '-' : ''}{money(Math.abs(trip.profit))}
            </Text>
          </View>
        </View>
        <Text style={styles.currencyNote}>All amounts in PKR</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function OwnerEarnings() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const ownerId = auth().currentUser?.uid;

  const [rawTrips, setRawTrips] = useState<RawTrip[]>([]);
  const [expensesByTrip, setExpensesByTrip] = useState<Record<string, number>>({});
  const [bookingPrices, setBookingPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<Period>('month');

  const fetchedBookings = useRef<Set<string>>(new Set());
  const headerFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  // ── 1) Realtime trips of this owner (only finished ones are used) ──
  useEffect(() => {
    if (!ownerId) {
      setLoading(false);
      return;
    }
    const unsub = firestore()
      .collection('trips')
      .where('owner_id', '==', ownerId)
      .onSnapshot(
        snap => {
          const list = snap.docs
            .map(d => ({ id: d.id, data: d.data() || {} }))
            .filter(t => t.data.status === 'completed' || t.data.status === 'rated');
          setRawTrips(list);
          setLoading(false);
          setRefreshing(false);
        },
        err => {
          console.error('Earnings trips listener:', err);
          setLoading(false);
          setRefreshing(false);
        },
      );
    return () => unsub();
  }, [ownerId]);

  // ── 2) Realtime expenses of those trips (tripId and trip_id, chunks of 10, no double counting) ──
  const tripIdsKey = useMemo(() => rawTrips.map(t => t.id).sort().join(','), [rawTrips]);

  useEffect(() => {
    const ids = tripIdsKey ? tripIdsKey.split(',') : [];
    if (ids.length === 0) {
      setExpensesByTrip({});
      return;
    }

    // docs[key] = Map<expenseId, {tripId, amount}>
    const docs: Record<string, Map<string, { tripId: string; amount: number }>> = {};
    const unsubs: (() => void)[] = [];

    const publish = () => {
      const seen = new Set<string>();
      const totals: Record<string, number> = {};
      Object.values(docs).forEach(m => {
        m.forEach((v, expenseId) => {
          if (seen.has(expenseId)) return; // same expense found by both field names
          seen.add(expenseId);
          totals[v.tripId] = (totals[v.tripId] || 0) + v.amount;
        });
      });
      setExpensesByTrip(totals);
    };

    for (let i = 0; i < ids.length; i += 10) {
      const chunk = ids.slice(i, i + 10);
      (['tripId', 'trip_id'] as const).forEach(field => {
        const key = `${field}:${i}`;
        docs[key] = new Map();
        unsubs.push(
          firestore()
            .collection('expenses')
            .where(field, 'in', chunk)
            .onSnapshot(
              snap => {
                const m = new Map<string, { tripId: string; amount: number }>();
                snap.docs.forEach(d => {
                  const x: any = d.data() || {};
                  m.set(d.id, { tripId: x.tripId || x.trip_id, amount: Number(x.amount) || 0 });
                });
                docs[key] = m;
                publish();
              },
              err => console.warn(`expenses listener (${field}):`, err),
            ),
        );
      });
    }

    return () => unsubs.forEach(u => u());
  }, [tripIdsKey]);

  // ── 3) Trips assigned directly to a driver store the DRIVER payment as price,
  //       so their company booking amount comes from the booking itself ──
  useEffect(() => {
    rawTrips.forEach(({ data }) => {
      const hasOwnAmount = data.booking_price || data.booking_amount;
      if (hasOwnAmount || data.trip_type !== 'owner-assigned' || !data.booking_id) return;
      if (fetchedBookings.current.has(data.booking_id)) return;
      fetchedBookings.current.add(data.booking_id);

      firestore()
        .collection('bookings')
        .doc(data.booking_id)
        .get()
        .then((b: any) => {
          if (!docExists(b)) return;
          const bd = b.data() || {};
          const amount = Number(bd.confirmed_price ?? bd.budget ?? bd.budgetMin) || 0;
          if (amount) setBookingPrices(prev => ({ ...prev, [data.booking_id]: amount }));
        })
        .catch(() => {});
    });
  }, [rawTrips]);

  // ── Derived list for the selected period ──
  const trips = useMemo(() => {
    const now = new Date();
    const list: TripEarning[] = [];

    rawTrips.forEach(({ id, data }) => {
      const isOwnerAssigned = data.trip_type === 'owner-assigned';

      const driverPayment = Number(
        data.driver_payment ?? (isOwnerAssigned ? data.agreed_price ?? data.price : 0),
      ) || 0;

      const bookingPrice =
        Number(data.booking_price ?? data.booking_amount) ||
        (isOwnerAssigned ? bookingPrices[data.booking_id] || 0 : Number(data.price) || 0);

      const ownerRevenue = bookingPrice - driverPayment;
      const expenses = expensesByTrip[id] || 0;
      const profit = ownerRevenue - expenses;

      const completedAt =
        toDate(data.completed_at) ||
        toDate(data.completedAt) ||
        toDate(data.rated_at) ||
        toDate(data.created_at) ||
        now;

      let include = true;
      if (period === 'month') {
        include = completedAt.getMonth() === now.getMonth() && completedAt.getFullYear() === now.getFullYear();
      } else if (period === 'year') {
        include = completedAt.getFullYear() === now.getFullYear();
      }
      if (!include) return;

      list.push({
        id,
        route: `${data.pickup_location || data.pickupLocation || 'N/A'} → ${data.dropoff_location || data.dropoffLocation || 'N/A'}`,
        bookingPrice,
        driverPayment,
        ownerRevenue,
        expenses,
        profit,
        date: completedAt.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }),
        timestamp: completedAt,
      });
    });

    return list.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [rawTrips, expensesByTrip, bookingPrices, period]);

  const totals = useMemo(
    () => ({
      booking: trips.reduce((s, t) => s + t.bookingPrice, 0),
      driver: trips.reduce((s, t) => s + t.driverPayment, 0),
      revenue: trips.reduce((s, t) => s + t.ownerRevenue, 0),
      expenses: trips.reduce((s, t) => s + t.expenses, 0),
      profit: trips.reduce((s, t) => s + t.profit, 0),
    }),
    [trips],
  );

  // Data is realtime, so refresh is only a visual reset
  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const periods: { id: Period; label: string }[] = [
    { id: 'month', label: 'This Month' },
    { id: 'year', label: 'This Year' },
    { id: 'all', label: 'All Time' },
  ];

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.centerTitle}>Loading earnings...</Text>
        <Text style={styles.centerSub}>Please wait...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View style={[styles.headerWrapper, { paddingTop: insets.top, opacity: headerFade }]}>
          <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <View style={styles.backBtnInner}>
                <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Earnings</Text>
            <View style={styles.headerRightPlaceholder} />
          </LinearGradient>
          <LinearGradient
            colors={[C.neonGreen, C.accent, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.headerLine}
          />
        </Animated.View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.neonGreen} />}
        >
          {/* Period tabs */}
          <View style={styles.periodRow}>
            {periods.map(p => {
              const active = period === p.id;
              return (
                <TouchableOpacity
                  key={p.id}
                  activeOpacity={0.8}
                  onPress={() => setPeriod(p.id)}
                  style={[styles.periodBtn, active && styles.periodBtnActive]}
                >
                  <Text style={[styles.periodText, active && styles.periodTextActive]}>{p.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Totals */}
          <View style={styles.statsGrid}>
            <StatCard icon="cash-multiple" value={totals.booking} label="Total Booking" color={C.blue} index={0} />
            <StatCard icon="steering" value={totals.driver} label="Driver Payments" color={C.orange} index={1} />
            <StatCard icon="wallet-outline" value={totals.revenue} label="Owner Revenue" color={C.purple} index={2} />
            <StatCard icon="trending-down" value={totals.expenses} label="Total Expenses" color={C.red} index={3} />
            <StatCard
              icon="chart-line"
              value={totals.profit}
              label="Net Profit"
              color={totals.profit >= 0 ? C.green : C.red}
              wide
              index={4}
            />
          </View>

          {/* Trips */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionLine} />
            <Text style={styles.sectionTitle}>COMPLETED TRIPS</Text>
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>{trips.length}</Text>
            </View>
          </View>

          {trips.length === 0 ? (
            <View style={styles.emptyBlock}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons name="truck-check-outline" size={34} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No completed trips in this period</Text>
            </View>
          ) : (
            trips.map((trip, index) => (
              <TripCard
                key={trip.id}
                trip={trip}
                index={index}
                onPress={() => navigation.navigate('OwnerTripDetails', { tripId: trip.id })}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

// ─────────────────────────────── Styles ───────────────────────────────
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },

  centerContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  centerTitle: { fontSize: 17, fontWeight: '700', color: C.textPrimary, marginTop: 14 },
  centerSub: { fontSize: 13, color: C.textMuted, marginTop: 4 },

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
    width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: C.border, justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: C.textPrimary, flex: 1, textAlign: 'center' },
  headerRightPlaceholder: { width: 42 },
  headerLine: { height: 2, width: '100%' },

  scrollContent: { padding: 16, paddingBottom: 40 },

  // Period tabs
  periodRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  periodBtn: {
    flex: 1, paddingVertical: 11, borderRadius: 12, borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surface, alignItems: 'center',
  },
  periodBtnActive: { backgroundColor: `${C.neonGreen}22`, borderColor: C.neonGreen },
  periodText: { color: C.textSecondary, fontSize: 13, fontWeight: '700' },
  periodTextActive: { color: C.neonGreen },

  // Stats
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, marginBottom: 8 },
  statWrap: { width: '50%', paddingHorizontal: 5, marginBottom: 10 },
  statWrapWide: { width: '100%', paddingHorizontal: 5, marginBottom: 10 },
  statCard: { borderRadius: 18, borderWidth: 1, padding: 14 },
  statIcon: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 17, fontWeight: '900' },
  statValueBig: { fontSize: 26, fontWeight: '900' },
  statLabel: { fontSize: 12, color: C.textSecondary, marginTop: 3 },

  // Section
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 12 },
  sectionLine: { width: 3, height: 14, borderRadius: 2, backgroundColor: C.neonGreen, marginRight: 8 },
  sectionTitle: { color: C.textPrimary, fontSize: 13, fontWeight: '800', letterSpacing: 0.6, flex: 1 },
  countPill: {
    minWidth: 26, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10,
    backgroundColor: `${C.neonGreen}22`, alignItems: 'center',
  },
  countPillText: { color: C.neonGreen, fontSize: 12, fontWeight: '800' },

  // Trip card
  tripCard: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border,
    borderLeftWidth: 4, padding: 14, marginBottom: 12,
  },
  tripTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  tripRoute: { flex: 1, color: C.textPrimary, fontSize: 14, fontWeight: '800', paddingRight: 8 },
  tripDate: { color: C.textMuted, fontSize: 11 },
  tripGrid: { flexDirection: 'row', backgroundColor: C.surface, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 4 },
  tripCol: { flex: 1, alignItems: 'center', paddingHorizontal: 2 },
  tripColLabel: { color: C.textMuted, fontSize: 10, marginBottom: 4 },
  tripColValue: { fontSize: 13, fontWeight: '800' },
  currencyNote: { color: C.textMuted, fontSize: 10, marginTop: 8, textAlign: 'right' },

  // Empty
  emptyBlock: {
    alignItems: 'center', paddingVertical: 36, backgroundColor: C.card, borderRadius: 18,
    borderWidth: 1, borderColor: C.border,
  },
  emptyIconWrap: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { color: C.textPrimary, fontSize: 14, fontWeight: '700' },
});
