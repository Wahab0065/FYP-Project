// Driver My Trips — full Firebase implementation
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
  RefreshControl,
  StyleSheet,
  Platform,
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
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  yellow: '#FBBF24',
  red: '#EF4444',
  blue: '#3B82F6',
  orange: '#F97316',
};

type TabId = 'active' | 'completed' | 'all';

interface TripRow {
  id: string;
  status: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: Date | null;
  goods_type: string;
  weight: number;
  payment: number;
  owner_name: string;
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

const formatDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const statusColor = (s: string) => {
  const st = (s || '').toLowerCase();
  if (['completed', 'done'].includes(st)) return C.green;
  if (['in-progress', 'inprogress', 'picked_up', 'paused'].includes(st)) return C.accent;
  if (['cancelled', 'canceled'].includes(st)) return C.red;
  return C.yellow;
};

const statusLabel = (s: string) => {
  const st = (s || '').toLowerCase();
  if (['completed', 'done'].includes(st)) return 'Completed';
  if (['in-progress', 'inprogress'].includes(st)) return 'In Progress';
  if (['picked_up'].includes(st)) return 'Goods Picked Up';
  if (['paused'].includes(st)) return 'Paused';
  if (['pending_start', 'pending'].includes(st)) return 'Pending Start';
  if (['cancelled', 'canceled'].includes(st)) return 'Cancelled';
  return s;
};

// ─── Trip Card ──────────────────────────────────────────────────────────────
const TripCard: React.FC<{ trip: TripRow; index: number; onPress: () => void }> = ({ trip, index, onPress }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 350, delay: Math.min(index, 8) * 55, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 350, delay: Math.min(index, 8) * 55, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const color = statusColor(trip.status);
  const isCompleted = ['completed', 'done'].includes((trip.status || '').toLowerCase());

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <TouchableOpacity
        style={[styles.card, { borderLeftColor: color }]}
        onPress={onPress}
        activeOpacity={0.85}
      >
        <LinearGradient colors={[`${color}10`, 'transparent']} style={styles.cardGlow} />

        {/* Route */}
        <View style={styles.routeRow}>
          <View style={styles.routeCol}>
            <Text style={styles.routeLabel}>From</Text>
            <Text style={styles.routeCity} numberOfLines={1}>{trip.pickup_location || '—'}</Text>
          </View>
          <Ionicons name="arrow-forward" size={16} color={color} style={{ marginHorizontal: 8, marginTop: 14 }} />
          <View style={[styles.routeCol, { alignItems: 'flex-end' }]}>
            <Text style={styles.routeLabel}>To</Text>
            <Text style={[styles.routeCity, { textAlign: 'right' }]} numberOfLines={1}>{trip.dropoff_location || '—'}</Text>
          </View>
        </View>

        {/* Meta */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={12} color={C.textMuted} />
            <Text style={styles.metaText}>{formatDate(trip.pickup_date)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="cube-outline" size={12} color={C.textMuted} />
            <Text style={styles.metaText}>{trip.goods_type || 'General'} • {trip.weight || 0}t</Text>
          </View>
        </View>

        {/* Bottom */}
        <View style={styles.cardBottom}>
          <View style={styles.ownerRow}>
            <MaterialCommunityIcons name="truck-outline" size={13} color={C.textMuted} />
            <Text style={styles.ownerName}>{trip.owner_name || 'Owner'}</Text>
          </View>
          <View style={styles.rightSide}>
            {!!trip.payment && (
              <Text style={[styles.payment, { color: isCompleted ? C.green : C.accent }]}>
                PKR {trip.payment.toLocaleString()}
              </Text>
            )}
            <View style={[styles.statusPill, { backgroundColor: `${color}1A`, borderColor: `${color}55` }]}>
              <Text style={[styles.statusText, { color }]}>{statusLabel(trip.status)}</Text>
            </View>
          </View>
        </View>

        {/* View arrow */}
        <Ionicons name="chevron-forward" size={16} color={C.textMuted} style={styles.chevron} />
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Tab Button ─────────────────────────────────────────────────────────────
const TabBtn: React.FC<{ id: TabId; label: string; count: number; active: boolean; onPress: () => void }> = ({ id, label, count, active, onPress }) => (
  <TouchableOpacity
    style={[styles.tab, active && styles.tabActive]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    {count > 0 && (
      <View style={[styles.tabBadge, active && styles.tabBadgeActive]}>
        <Text style={[styles.tabBadgeText, active && styles.tabBadgeTextActive]}>{count}</Text>
      </View>
    )}
  </TouchableOpacity>
);

// ─── Main Component ─────────────────────────────────────────────────────────
export default function DriverMyTrips() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [trips, setTrips] = useState<TripRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('all');

  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const uid = auth().currentUser?.uid;
      if (!uid) return;

      // Try both collections — driver could be in 'drivers' or 'truckowners'
      const cols = ['drivers', 'truckowners'];
      let driverData: any = null;
      let driverCol = '';

      for (const col of cols) {
        const d: any = await firestore().collection(col).doc(uid).get();
        if (docExists(d)) { driverData = d.data(); driverCol = col; break; }
      }

      if (!driverData) {
        // Maybe driver is a sub-document of a truck owner
        const ownersSnap = await firestore().collection('truckowners').get();
        for (const ownerDoc of ownersSnap.docs) {
          const sub: any = await firestore()
            .collection('truckowners').doc(ownerDoc.id)
            .collection('drivers').doc(uid).get();
          if (docExists(sub)) { driverData = sub.data(); break; }
        }
      }

      // Fetch trips where driver_id == uid
      const tripSnap = await firestore()
        .collection('trips')
        .where('driver_id', '==', uid)
        .orderBy('created_at', 'desc')
        .get();

      const rows: TripRow[] = await Promise.all(
        tripSnap.docs.map(async (doc) => {
          const d = doc.data();
          // Fetch owner name
          let ownerName = d.owner_name || '';
          if (!ownerName && d.owner_id) {
            const ownerDoc: any = await firestore().collection('truckowners').doc(d.owner_id).get();
            if (docExists(ownerDoc)) ownerName = ownerDoc.data()?.name || ownerDoc.data()?.fullName || 'Owner';
          }
          return {
            id: doc.id,
            status: d.status || 'pending',
            pickup_location: d.pickup_location || '',
            dropoff_location: d.dropoff_location || '',
            pickup_date: toDate(d.pickup_date),
            goods_type: d.goods_type || '',
            weight: d.weight || 0,
            payment: d.driver_payment || d.payment || 0,
            owner_name: ownerName,
          };
        })
      );

      setTrips(rows);
    } catch (e) {
      console.error('DriverMyTrips fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => { setRefreshing(true); fetchTrips(); };

  const shown = useMemo(() => {
    if (activeTab === 'active') return trips.filter(t => !['completed', 'done', 'cancelled', 'canceled'].includes((t.status || '').toLowerCase()));
    if (activeTab === 'completed') return trips.filter(t => ['completed', 'done'].includes((t.status || '').toLowerCase()));
    return trips;
  }, [trips, activeTab]);

  const counts = useMemo(() => ({
    all: trips.length,
    active: trips.filter(t => !['completed', 'done', 'cancelled', 'canceled'].includes((t.status || '').toLowerCase())).length,
    completed: trips.filter(t => ['completed', 'done'].includes((t.status || '').toLowerCase())).length,
  }), [trips]);

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator color={C.accent} size="large" />
        <Text style={styles.loadingText}>Loading your trips...</Text>
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.headerWrap, { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }] }]}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={C.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Trips</Text>
          <View style={{ width: 42 }} />
        </View>
        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </Animated.View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {(['all', 'active', 'completed'] as TabId[]).map(t => (
          <TabBtn
            key={t}
            id={t}
            label={t === 'all' ? 'All' : t === 'active' ? 'Active' : 'Completed'}
            count={counts[t]}
            active={activeTab === t}
            onPress={() => setActiveTab(t)}
          />
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.accent} />}
      >
        {shown.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="truck-outline" size={52} color={C.textMuted} />
            <Text style={styles.emptyTitle}>
              {activeTab === 'active' ? 'No active trips' : activeTab === 'completed' ? 'No completed trips yet' : 'No trips found'}
            </Text>
            <Text style={styles.emptySub}>Trips assigned to you will appear here</Text>
          </View>
        ) : (
          shown.map((trip, i) => (
            <TripCard
              key={trip.id}
              trip={trip}
              index={i}
              onPress={() => navigation.navigate('DriverTripDetails', { tripId: trip.id })}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: C.textSecondary, marginTop: 10, fontSize: 13 },

  headerWrap: { backgroundColor: C.bg, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 10 }, android: { elevation: 8 } }) },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, minHeight: 60 },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: C.textPrimary, textAlign: 'center' },
  headerLine: { height: 2, width: '100%' },

  tabsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, gap: 8 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, gap: 6 },
  tabActive: { backgroundColor: `${C.neonGreen}22`, borderColor: C.neonGreen },
  tabText: { fontSize: 12, fontWeight: '700', color: C.textMuted },
  tabTextActive: { color: C.neonGreen },
  tabBadge: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.08)' },
  tabBadgeActive: { backgroundColor: `${C.neonGreen}33` },
  tabBadgeText: { fontSize: 11, fontWeight: '800', color: C.textMuted },
  tabBadgeTextActive: { color: C.neonGreen },

  scroll: { padding: 16, paddingBottom: 40 },

  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, borderLeftWidth: 4, padding: 14, marginBottom: 12, overflow: 'hidden' },
  cardGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 60, borderRadius: 18 },
  routeRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  routeCol: { flex: 1 },
  routeLabel: { fontSize: 10, color: C.textMuted, marginBottom: 2 },
  routeCity: { fontSize: 14, fontWeight: '700', color: C.textPrimary },
  metaRow: { flexDirection: 'row', gap: 16, marginBottom: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: C.textMuted },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ownerName: { fontSize: 12, color: C.textSecondary },
  rightSide: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  payment: { fontSize: 13, fontWeight: '800' },
  statusPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1 },
  statusText: { fontSize: 10, fontWeight: '700' },
  chevron: { position: 'absolute', right: 12, top: 14 },

  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700', marginTop: 14 },
  emptySub: { color: C.textMuted, fontSize: 12, marginTop: 6 },
});
