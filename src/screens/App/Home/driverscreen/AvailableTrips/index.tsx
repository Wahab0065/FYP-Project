// DriverAvailableTrips – shows offers sent TO this driver + open bookings they can apply for
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Alert,
  RefreshControl,
  StyleSheet,
  Platform,
  Animated,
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
  yellow: '#FBBF24',
  red: '#EF4444',
  blue: '#3B82F6',
  orange: '#F97316',
  purple: '#A855F7',
};

type TabId = 'offers' | 'bookings';

const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};
const fmtDate = (d: Date | null) => (d ? d.toLocaleDateString('en-PK') : 'Not set');

// ─── Offer Card ───────────────────────────────────────────────────────────────
interface Offer {
  id: string;
  bookingId: string;
  ownerId: string;
  ownerName: string;
  driverPayment: number;
  message: string;
  driverStatus: string;
  createdAt: Date | null;
  pickup: string;
  dropoff: string;
  pickupDate: Date | null;
  goodsType: string;
  weight: number;
  truckType: string;
}

function AnimatedCard({ index = 0, children }: { index?: number; children: React.ReactNode }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1,
      delay: Math.min(index * 60, 360),
      tension: 60,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [anim, index]);
  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

function OfferCard({ offer, onAccept, onReject, loading }: { offer: Offer; onAccept: (id: string) => void; onReject: (id: string) => void; loading: boolean }) {
  const statusColor =
    offer.driverStatus === 'accepted' ? C.green :
    offer.driverStatus === 'rejected' ? C.red : C.yellow;
  const statusLabel =
    offer.driverStatus === 'accepted' ? 'Accepted' :
    offer.driverStatus === 'rejected' ? 'Rejected' : 'Pending';

  return (
    <View style={styles.card}>
      <LinearGradient colors={[`${C.accent}18`, `${C.green}0A`]} style={styles.cardGrad}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.cardIconWrap}>
            <MaterialCommunityIcons name="truck-delivery" size={20} color={C.accent} />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.cardOwner}>{offer.ownerName}</Text>
            <Text style={styles.cardSub}>Truck Owner</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}25`, borderColor: `${statusColor}50` }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>
        </View>

        {/* Route */}
        <View style={styles.routeRow}>
          <View style={styles.routeCol}>
            <Ionicons name="location" size={13} color={C.green} />
            <Text style={styles.routeText} numberOfLines={1}>{offer.pickup || 'N/A'}</Text>
          </View>
          <Ionicons name="arrow-forward" size={14} color={C.textMuted} style={{ marginHorizontal: 6 }} />
          <View style={styles.routeCol}>
            <Ionicons name="flag" size={13} color={C.red} />
            <Text style={styles.routeText} numberOfLines={1}>{offer.dropoff || 'N/A'}</Text>
          </View>
        </View>

        {/* Info row */}
        <View style={styles.infoRow}>
          <InfoChip icon="cube-outline" label={offer.goodsType || 'General'} color={C.accent} />
          <InfoChip icon="weight" label={`${offer.weight} tons`} color={C.textSecondary} />
          <InfoChip icon="calendar-outline" label={fmtDate(offer.pickupDate)} color={C.textSecondary} />
        </View>

        {/* Payment */}
        <View style={styles.payRow}>
          <Text style={styles.payLabel}>Your Payment</Text>
          <Text style={styles.payVal}>PKR {(offer.driverPayment || 0).toLocaleString()}</Text>
        </View>

        {/* Message */}
        {!!offer.message && (
          <View style={styles.msgBox}>
            <Text style={styles.msgText}>"{offer.message}"</Text>
          </View>
        )}

        {/* Actions – only for pending offers */}
        {offer.driverStatus === 'pending' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, { borderColor: C.red }]}
              onPress={() => onReject(offer.id)}
              disabled={loading}>
              <Text style={[styles.actionBtnText, { color: C.red }]}>Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onAccept(offer.id)}
              disabled={loading}
              style={styles.acceptBtnWrap}>
              <LinearGradient colors={[C.green, '#00B37E']} style={styles.acceptBtn}>
                {loading
                  ? <ActivityIndicator size="small" color={C.bg} />
                  : <Text style={styles.acceptBtnText}>Accept Offer</Text>}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </LinearGradient>
    </View>
  );
}

function InfoChip({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <View style={styles.chip}>
      <Ionicons name={icon} size={12} color={color} />
      <Text style={[styles.chipText, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Open Booking Card ────────────────────────────────────────────────────────
interface OpenBooking {
  id: string;
  companyName: string;
  companyId: string;
  pickup: string;
  dropoff: string;
  pickupDate: Date | null;
  goodsType: string;
  weight: number;
  bodyType: string;
  budget: number;
}

function BookingCard({ booking }: { booking: OpenBooking }) {
  const nav = useNavigation<any>();
  return (
    <View style={styles.card}>
      <LinearGradient colors={[`${C.purple}15`, `${C.blue}08`]} style={styles.cardGrad}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIconWrap, { backgroundColor: `${C.purple}20` }]}>
            <MaterialCommunityIcons name="package-variant" size={20} color={C.purple} />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.cardOwner}>{booking.companyName}</Text>
            <Text style={styles.cardSub}>Company · Open Booking</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${C.green}20`, borderColor: `${C.green}40` }]}>
            <Text style={[styles.statusText, { color: C.green }]}>Open</Text>
          </View>
        </View>

        <View style={styles.routeRow}>
          <View style={styles.routeCol}>
            <Ionicons name="location" size={13} color={C.green} />
            <Text style={styles.routeText} numberOfLines={1}>{booking.pickup || 'N/A'}</Text>
          </View>
          <Ionicons name="arrow-forward" size={14} color={C.textMuted} style={{ marginHorizontal: 6 }} />
          <View style={styles.routeCol}>
            <Ionicons name="flag" size={13} color={C.red} />
            <Text style={styles.routeText} numberOfLines={1}>{booking.dropoff || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <InfoChip icon="cube-outline" label={booking.goodsType || 'General'} color={C.purple} />
          <InfoChip icon="weight" label={`${booking.weight} tons`} color={C.textSecondary} />
          <InfoChip icon="truck-outline" label={booking.bodyType || 'Any'} color={C.textSecondary} />
        </View>

        <View style={styles.payRow}>
          <Text style={styles.payLabel}>Budget</Text>
          <Text style={[styles.payVal, { color: C.purple }]}>PKR {(booking.budget || 0).toLocaleString()}</Text>
        </View>

        <TouchableOpacity
          style={styles.viewBtnWrap}
          onPress={() => nav.navigate('FindOwners')}>
          <LinearGradient colors={[C.purple, C.blue]} style={styles.viewBtn}>
            <Text style={styles.viewBtnText}>Find Truck Owners</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function DriverAvailableTrips() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const user = auth().currentUser;
  const uid = user?.uid;

  const [activeTab, setActiveTab] = useState<TabId>('offers');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [bookings, setBookings] = useState<OpenBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [driverStatus, setDriverStatus] = useState<string>('');
  const unsubs = useRef<(() => void)[]>([]);

  // ── Load driver status ──
  useEffect(() => {
    if (!uid) return;
    (async () => {
      try {
        const d: any = await firestore().collection('drivers').doc(uid).get();
        if (docExists(d)) setDriverStatus(d.data()?.status || '');
      } catch {}
    })();
  }, [uid]);

  // ── Real-time offers for this driver (supports both driver_id and driverId) ──
  const subscribeOffers = useCallback(() => {
    if (!uid) return;
    const offerMap = new Map<string, Offer>();

    const processDocs = async (docs: any[]) => {
      for (const doc of docs) {
        const d: any = doc.data() || {};
        const bookingId = d.bookingId || d.booking_id || '';
        const ownerId = d.ownerId || d.owner_id || '';
        let pickup = d.pickupLocation || d.pickup_location || '';
        let dropoff = d.dropoffLocation || d.dropoff_location || '';
        let pickupDate: Date | null = toDate(d.pickupDate) || toDate(d.pickup_date);
        let goodsType = d.goodsType || d.goods_type || '';
        let weight = d.weight || 0;
        let truckType = d.truckType || d.truck_type || '';
        let ownerName = d.ownerName || d.owner_name || 'Truck Owner';

        if (bookingId && !pickup) {
          try {
            const bk: any = await firestore().collection('bookings').doc(bookingId).get();
            if (docExists(bk)) {
              const bd = bk.data() || {};
              pickup = bd.pickup_location || bd.pickupLocation || pickup;
              dropoff = bd.dropoff_location || bd.dropoffLocation || dropoff;
              pickupDate = toDate(bd.pickup_date) || toDate(bd.pickupDate) || pickupDate;
              goodsType = bd.goods_type || bd.goodsType || goodsType;
              weight = bd.weight || weight;
              truckType = bd.body_type || bd.bodyType || truckType;
            }
          } catch {}
        }

        if ((!ownerName || ownerName === 'Truck Owner') && ownerId) {
          try {
            const ow: any = await firestore().collection('truckowners').doc(ownerId).get();
            if (docExists(ow)) ownerName = ow.data()?.name || ow.data()?.ownerName || ow.data()?.companyName || ownerName;
          } catch {}
        }

        offerMap.set(doc.id, {
          id: doc.id,
          bookingId,
          ownerId,
          ownerName,
          driverPayment: Number(d.driverPayment ?? d.driver_payment ?? d.agreedPrice ?? d.price ?? 0),
          message: d.message || d.comments || d.notes || '',
          driverStatus: d.driverStatus || d.driver_status || d.status || 'pending',
          createdAt: toDate(d.createdAt) || toDate(d.created_at),
          pickup,
          dropoff,
          pickupDate,
          goodsType,
          weight,
          truckType,
        });
      }
      const rows = Array.from(offerMap.values()).sort(
        (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0),
      );
      setOffers(rows);
      setLoading(false);
      setRefreshing(false);
    };

    const u1 = firestore()
      .collection('offers')
      .where('driverId', '==', uid)
      .onSnapshot(
        snap => { processDocs(snap.docs); },
        err => { console.warn('offers(driverId) listener:', (err as any)?.code || err); setLoading(false); setRefreshing(false); },
      );
    const u2 = firestore()
      .collection('offers')
      .where('driver_id', '==', uid)
      .onSnapshot(
        snap => { processDocs(snap.docs); },
        err => { console.warn('offers(driver_id) listener:', (err as any)?.code || err); setLoading(false); setRefreshing(false); },
      );
    unsubs.current.push(u1, u2);
  }, [uid]);

  // ── Real-time open bookings (status active/pending, no driver yet) ──
  const subscribeBookings = useCallback(() => {
    const unsub = firestore()
      .collection('bookings')
      .where('status', 'in', ['active', 'pending', 'open'])
      .limit(30)
      .onSnapshot(
        async snap => {
          const rows: OpenBooking[] = [];
          for (const doc of snap.docs) {
            const d: any = doc.data() || {};
            // skip bookings that already have a driver assigned
            if (d.driverId || d.driver_id) continue;

            let companyName = d.companyName || d.company_name || 'Company';
            if (!companyName || companyName === 'Company') {
              const cid = d.company_id || d.companyId;
              if (cid) {
                try {
                  const co: any = await firestore().collection('companyOwners').doc(cid).get();
                  if (docExists(co)) companyName = co.data()?.companyName || co.data()?.name || companyName;
                } catch {}
              }
            }

            rows.push({
              id: doc.id,
              companyId: d.company_id || d.companyId || '',
              companyName,
              pickup: d.pickup_location || d.pickupLocation || '',
              dropoff: d.dropoff_location || d.dropoffLocation || '',
              pickupDate: toDate(d.pickup_date) || toDate(d.pickupDate),
              goodsType: d.goods_type || d.goodsType || 'General',
              weight: Number(d.weight || 0),
              bodyType: d.body_type || d.bodyType || 'Any',
              budget: Number(d.budget || 0),
            });
          }
          setBookings(rows);
        },
        err => console.warn('bookings listener:', (err as any)?.code || err),
      );
    unsubs.current.push(unsub);
  }, []);

  useEffect(() => {
    setLoading(true);
    subscribeOffers();
    subscribeBookings();
    return () => {
      unsubs.current.forEach(u => u());
      unsubs.current = [];
    };
  }, [subscribeOffers, subscribeBookings]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    unsubs.current.forEach(u => u());
    unsubs.current = [];
    subscribeOffers();
    subscribeBookings();
  }, [subscribeOffers, subscribeBookings]);

  // ── Accept offer ──
  const handleAccept = async (offerId: string) => {
    const offer = offers.find(o => o.id === offerId);
    if (!offer || !uid) return;
    setActionLoading(true);
    try {
      const batch = firestore().batch();
      // Update offer status
      batch.update(firestore().collection('offers').doc(offerId), {
        driverStatus: 'accepted',
        driver_status: 'accepted',
        acceptedAt: firestore.FieldValue.serverTimestamp(),
      });
      // Update driver status
      batch.update(firestore().collection('drivers').doc(uid), {
        status: 'assigned',
      });
      // Create a trip document (write both snake_case and camelCase for full compatibility)
      const tripRef = firestore().collection('trips').doc();
      batch.set(tripRef, {
        offerId,
        offer_id: offerId,
        bookingId: offer.bookingId,
        booking_id: offer.bookingId,
        driverId: uid,
        driver_id: uid,
        ownerId: offer.ownerId,
        owner_id: offer.ownerId,
        status: 'pending',
        pickup_location: offer.pickup,
        pickupLocation: offer.pickup,
        dropoff_location: offer.dropoff,
        dropoffLocation: offer.dropoff,
        goods_type: offer.goodsType,
        goodsType: offer.goodsType,
        weight: offer.weight,
        driver_payment: offer.driverPayment,
        agreed_price: offer.driverPayment,
        agreedPrice: offer.driverPayment,
        pickup_date: offer.pickupDate,
        pickupDate: offer.pickupDate,
        createdAt: firestore.FieldValue.serverTimestamp(),
        created_at: firestore.FieldValue.serverTimestamp(),
      });
      // Notify owner
      batch.set(firestore().collection('notifications').doc(), {
        userId: offer.ownerId,
        user_id: offer.ownerId,
        type: 'offer-accepted',
        title: '✅ Offer Accepted',
        message: `Driver has accepted your offer for ${offer.pickup} → ${offer.dropoff}`,
        relatedId: offerId,
        related_id: offerId,
        read: false,
        createdAt: firestore.FieldValue.serverTimestamp(),
        created_at: firestore.FieldValue.serverTimestamp(),
      });
      await batch.commit();
      Alert.alert('Offer Accepted!', 'A trip has been created. Go to My Trips to start.', [
        { text: 'My Trips', onPress: () => navigation.navigate('My Trips') },
        { text: 'OK', style: 'cancel' },
      ]);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to accept offer. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Reject offer ──
  const handleReject = async (offerId: string) => {
    Alert.alert('Decline Offer', 'Are you sure you want to decline this offer?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Decline', style: 'destructive',
        onPress: async () => {
          try {
            await firestore().collection('offers').doc(offerId).update({
              driverStatus: 'rejected',
              driver_status: 'rejected',
              rejectedAt: firestore.FieldValue.serverTimestamp(),
            });
          } catch (e) {
            Alert.alert('Error', 'Failed to decline offer.');
          }
        },
      },
    ]);
  };

  const pendingOffers = offers.filter(o => o.driverStatus === 'pending');
  const otherOffers = offers.filter(o => o.driverStatus !== 'pending');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
      <LinearGradient
        colors={[C.bg, C.surface]}
        style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.headerTitle}>Available Trips</Text>
        <Text style={styles.headerSub}>Offers & Open Bookings</Text>
      </LinearGradient>
      <LinearGradient
        colors={[C.green, C.accent, 'transparent']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={styles.headerLine}
      />

      {/* Driver status warning */}
      {driverStatus !== 'available' && driverStatus !== 'assigned' && driverStatus !== 'on-trip' && (
        <TouchableOpacity
          style={styles.warningBanner}
          onPress={() => navigation.navigate('DriverActivate')}>
          <Ionicons name="warning-outline" size={16} color={C.yellow} />
          <Text style={styles.warningText}>
            You're offline. Tap to activate your profile so owners can find you.
          </Text>
          <Ionicons name="chevron-forward" size={16} color={C.yellow} />
        </TouchableOpacity>
      )}

      {/* Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'offers' && styles.tabActive]}
          onPress={() => setActiveTab('offers')}>
          <Text style={[styles.tabText, activeTab === 'offers' && styles.tabTextActive]}>
            My Offers {pendingOffers.length > 0 ? `(${pendingOffers.length})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'bookings' && styles.tabActive]}
          onPress={() => setActiveTab('bookings')}>
          <Text style={[styles.tabText, activeTab === 'bookings' && styles.tabTextActive]}>
            Open Bookings {bookings.length > 0 ? `(${bookings.length})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={C.green} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.green} />}>

          {activeTab === 'offers' && (
            <>
              {offers.length === 0 ? (
                <EmptyState
                  icon="mail-outline"
                  title="No offers yet"
                  subtitle={
                    driverStatus === 'available'
                      ? 'Truck owners will send you offers when they need a driver.'
                      : 'Activate your profile first so owners can find you.'
                  }
                  btnLabel={driverStatus !== 'available' ? 'Activate Profile' : undefined}
                  onBtn={() => navigation.navigate('DriverActivate')}
                />
              ) : (
                <>
                  {pendingOffers.length > 0 && (
                    <>
                      <Text style={styles.sectionLabel}>⏳ Pending Offers</Text>
                      {pendingOffers.map((o, idx) => (
                        <AnimatedCard key={o.id} index={idx}>
                          <OfferCard offer={o} onAccept={handleAccept} onReject={handleReject} loading={actionLoading} />
                        </AnimatedCard>
                      ))}
                    </>
                  )}
                  {otherOffers.length > 0 && (
                    <>
                      <Text style={styles.sectionLabel}>History</Text>
                      {otherOffers.map(o => (
                        <OfferCard key={o.id} offer={o} onAccept={handleAccept} onReject={handleReject} loading={actionLoading} />
                      ))}
                    </>
                  )}
                </>
              )}
            </>
          )}

          {activeTab === 'bookings' && (
            <>
              {bookings.length === 0 ? (
                <EmptyState
                  icon="search-outline"
                  title="No open bookings"
                  subtitle="There are no unassigned bookings right now. Check back later."
                />
              ) : (
                <>
                  <Text style={styles.sectionLabel}>Open Bookings ({bookings.length})</Text>
                  {bookings.map((b, idx) => (
                    <AnimatedCard key={b.id} index={idx}>
                      <BookingCard booking={b} />
                    </AnimatedCard>
                  ))}
                </>
              )}
            </>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      )}
    </View>
  );
}

function EmptyState({ icon, title, subtitle, btnLabel, onBtn }: {
  icon: string; title: string; subtitle: string; btnLabel?: string; onBtn?: () => void;
}) {
  return (
    <View style={styles.emptyWrap}>
      <LinearGradient colors={[`${C.accent}18`, `${C.green}0A`]} style={styles.emptyIconWrap}>
        <Ionicons name={icon} size={40} color={C.accent} />
      </LinearGradient>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySub}>{subtitle}</Text>
      {btnLabel && onBtn && (
        <TouchableOpacity onPress={onBtn}>
          <LinearGradient colors={[C.green, '#00B37E']} style={styles.emptyBtn}>
            <Text style={styles.emptyBtnText}>{btnLabel}</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3 },
  headerSub: { fontSize: 13, color: C.textSecondary, marginTop: 2 },
  headerLine: { height: 2 },

  warningBanner: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: `${C.yellow}18`,
    borderColor: `${C.yellow}40`, borderWidth: 1, borderRadius: 10,
    marginHorizontal: 16, marginTop: 10, paddingHorizontal: 12, paddingVertical: 10, gap: 8,
  },
  warningText: { flex: 1, fontSize: 12, color: C.yellow },

  tabRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: 14, backgroundColor: C.surface, borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: `${C.accent}25` },
  tabText: { fontSize: 13, fontWeight: '600', color: C.textMuted },
  tabTextActive: { color: C.accent },

  scroll: { paddingHorizontal: 16, paddingTop: 14 },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: C.textSecondary, marginBottom: 10, marginTop: 4, letterSpacing: 0.5 },

  card: { borderRadius: 16, overflow: 'hidden', marginBottom: 14, borderWidth: 1, borderColor: C.border },
  cardGrad: { padding: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: `${C.accent}20`, justifyContent: 'center', alignItems: 'center' },
  cardOwner: { fontSize: 15, fontWeight: '700', color: C.textPrimary },
  cardSub: { fontSize: 11, color: C.textMuted, marginTop: 1 },
  statusBadge: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },

  routeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  routeCol: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  routeText: { flex: 1, fontSize: 13, color: C.textPrimary, fontWeight: '600' },

  infoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  chipText: { fontSize: 11, fontWeight: '600' },

  payRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  payLabel: { fontSize: 12, color: C.textMuted },
  payVal: { fontSize: 18, fontWeight: '800', color: C.green },

  msgBox: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: 10, marginBottom: 10 },
  msgText: { fontSize: 12, color: C.textSecondary, fontStyle: 'italic' },

  actionRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  actionBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
  actionBtnText: { fontSize: 13, fontWeight: '700' },
  acceptBtnWrap: { flex: 2, borderRadius: 10, overflow: 'hidden' },
  acceptBtn: { paddingVertical: 12, alignItems: 'center' },
  acceptBtnText: { fontSize: 13, fontWeight: '800', color: C.bg },

  viewBtnWrap: { borderRadius: 10, overflow: 'hidden', marginTop: 8 },
  viewBtn: { paddingVertical: 12, alignItems: 'center' },
  viewBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  loadingText: { color: C.textSecondary, marginTop: 10, fontSize: 14 },

  emptyWrap: { paddingTop: 60, alignItems: 'center', paddingHorizontal: 24 },
  emptyIconWrap: { width: 90, height: 90, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: C.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: 13, color: C.textSecondary, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  emptyBtn: { marginTop: 24, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  emptyBtnText: { fontSize: 14, fontWeight: '800', color: C.bg },
});
