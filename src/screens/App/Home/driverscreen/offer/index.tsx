// DriverOffers/index.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Animated,
  Easing,
  Alert,
  RefreshControl,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

type TabId = 'pending' | 'accepted' | 'rejected';

interface DriverOffer {
  id: string;
  bookingId: string;
  ownerId: string;
  ownerName: string;
  driverPayment: number;
  message: string;
  driverStatus: TabId;
  createdAt: Date | null;
  truckId: string;
  booking: {
    pickupLocation: string;
    dropoffLocation: string;
    pickupDate: Date | null;
    goodsType: string;
    weight: number;
    truckTypeNeeded: string;
    companyId: string;
  };
  truck: { id: string; truckNumber: string; truckType: string };
}

interface DriverRef {
  col: string;
  id: string;
  uid: string;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const getFirstDoc = async (cols: string[], id: string): Promise<any | null> => {
  if (!id) return null;
  for (const col of cols) {
    try {
      const d: any = await firestore().collection(col).doc(id).get();
      if (docExists(d)) return d.data() || null;
    } catch {}
  }
  return null;
};

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const formatDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not set';

const tabColor = (t: TabId) => (t === 'accepted' ? C.green : t === 'rejected' ? C.red : C.orange);

// ─── Offer card ───────────────────────────────────────────────────────────────
const OfferCard: React.FC<{
  offer: DriverOffer;
  index: number;
  busy: boolean;
  onDetails: () => void;
  onAccept: () => void;
  onReject: () => void;
  onViewTrip: () => void;
}> = ({ offer, index, busy, onDetails, onAccept, onReject, onViewTrip }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 380, delay: Math.min(index, 6) * 70, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 380, delay: Math.min(index, 6) * 70, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const color = tabColor(offer.driverStatus);
  const label = offer.driverStatus === 'pending' ? 'PENDING' : offer.driverStatus === 'accepted' ? 'ACCEPTED' : 'REJECTED';

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <View style={[styles.card, { borderLeftColor: color }]}>
        <LinearGradient colors={[`${color}14`, 'transparent']} style={styles.cardGlow} />

        <View style={styles.cardTop}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.route} numberOfLines={2}>
              {offer.booking.pickupLocation} → {offer.booking.dropoffLocation}
            </Text>
            <Text style={styles.ownerName}>{offer.ownerName}</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: `${color}1A`, borderColor: `${color}55` }]}>
            <Text style={[styles.statusText, { color }]}>{label}</Text>
          </View>
        </View>

        <View style={styles.metaWrap}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={14} color={C.textMuted} />
            <Text style={styles.metaText}>{formatDate(offer.booking.pickupDate)}</Text>
          </View>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons name="truck-outline" size={14} color={C.textMuted} />
            <Text style={styles.metaText}>{offer.truck.truckNumber || 'N/A'}</Text>
          </View>
          <View style={[styles.metaItem, styles.metaItemFull]}>
            <Ionicons name="cube-outline" size={14} color={C.textMuted} />
            <Text style={styles.metaText}>{offer.booking.goodsType}, {offer.booking.weight} tons</Text>
          </View>
        </View>

        {offer.driverStatus === 'pending' ? (
          <>
            <View style={styles.payBox}>
              <Text style={styles.payLabel}>Your Payment</Text>
              <Text style={styles.payValue}>PKR {offer.driverPayment.toLocaleString()}</Text>
            </View>

            <View style={styles.btnRow}>
              <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={onDetails}>
                <Ionicons name="eye-outline" size={15} color={C.neonBlue} />
                <Text style={styles.btnOutlineText}>Details</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnAccept, busy && styles.disabled]} onPress={onAccept} disabled={busy}>
                {busy ? (
                  <ActivityIndicator size="small" color={C.bg} />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle-outline" size={16} color={C.bg} />
                    <Text style={styles.btnAcceptText}>Accept</Text>
                  </>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnReject, busy && styles.disabled]} onPress={onReject} disabled={busy}>
                <Ionicons name="close-circle-outline" size={16} color={C.red} />
                <Text style={styles.btnRejectText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <View style={styles.payRow}>
              <Text style={styles.payRowLabel}>Your Payment:</Text>
              <Text style={styles.payRowValue}>PKR {offer.driverPayment.toLocaleString()}</Text>
            </View>

            {offer.driverStatus === 'accepted' && (
              <TouchableOpacity style={styles.btnFull} onPress={onViewTrip}>
                <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.btnFullGrad}>
                  <Text style={styles.btnFullText}>VIEW TRIP</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </Animated.View>
  );
};

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.fieldBlock}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <Text style={styles.fieldValue}>{value}</Text>
  </View>
);

export default function DriverOffers() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const uid = auth().currentUser?.uid;

  const [driver, setDriver] = useState<DriverRef | null>(null);
  const [offers, setOffers] = useState<DriverOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [responding, setResponding] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('pending');
  const [selected, setSelected] = useState<DriverOffer | null>(null);

  const seq = useRef(0);
  const bookingCache = useRef<Map<string, DriverOffer['booking']>>(new Map());
  const truckCache = useRef<Map<string, DriverOffer['truck']>>(new Map());
  const headerFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  // ── Find this driver's document (offers store the driver document id) ──
  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      let ref: DriverRef | null = null;
      for (const col of ['drivers', 'users']) {
        try {
          const d: any = await firestore().collection(col).doc(uid).get();
          if (docExists(d)) {
            ref = { col, id: d.id, uid };
            break;
          }
        } catch {}
      }
      if (!ref) {
        try {
          const q = await firestore().collection('drivers').where('uid', '==', uid).limit(1).get();
          if (!q.empty) ref = { col: 'drivers', id: q.docs[0].id, uid };
        } catch {}
      }
      if (!cancelled) setDriver(ref || { col: 'drivers', id: uid, uid });
    })();
    return () => { cancelled = true; };
  }, [uid]);

  const getBooking = async (bookingId: string) => {
    const cached = bookingCache.current.get(bookingId);
    if (cached) return cached;
    const b = await getFirstDoc(['bookings'], bookingId);
    const info = {
      pickupLocation: b?.pickup_location || b?.pickupLocation || '',
      dropoffLocation: b?.dropoff_location || b?.dropoffLocation || '',
      pickupDate: toDate(b?.pickup_date || b?.pickupDate),
      goodsType: b?.goods_type || b?.goodsType || '',
      weight: b?.weight || 0,
      truckTypeNeeded: b?.truck_type_needed || b?.truckTypeNeeded || '',
      companyId: b?.company_id || b?.companyId || '',
    };
    bookingCache.current.set(bookingId, info);
    return info;
  };

  const getTruck = async (truckId: string) => {
    if (!truckId) return { id: '', truckNumber: '', truckType: '' };
    const cached = truckCache.current.get(truckId);
    if (cached) return cached;
    const t = await getFirstDoc(['trucks'], truckId);
    const info = { id: truckId, truckNumber: t?.truck_number || '', truckType: t?.truck_type || '' };
    truckCache.current.set(truckId, info);
    return info;
  };

  // ── Realtime offers assigned to this driver (no orderBy → no composite index) ──
  useEffect(() => {
    if (!driver) return;

    const ids = Array.from(new Set([driver.id, driver.uid])).slice(0, 10);

    const unsub = firestore()
      .collection('offers')
      .where('driver_id', 'in', ids)
      .onSnapshot(
        async snap => {
          const mySeq = ++seq.current;

          const list = await Promise.all(
            snap.docs
              .filter(d => ['pending', 'accepted', 'rejected'].includes((d.data() as any).driverStatus || 'pending'))
              .map(async d => {
                const o: any = d.data() || {};
                const [booking, truck] = await Promise.all([
                  o.booking_id ? getBooking(o.booking_id) : Promise.resolve(null),
                  getTruck(o.truck_id),
                ]);
                return {
                  id: d.id,
                  bookingId: o.booking_id,
                  ownerId: o.owner_id,
                  ownerName: o.owner_name || 'Truck Owner',
                  driverPayment: Number(o.driver_payment ?? o.price) || 0,
                  message: o.comments || '',
                  driverStatus: (o.driverStatus || 'pending') as TabId,
                  createdAt: toDate(o.created_at || o.createdAt),
                  truckId: o.truck_id || '',
                  booking: booking || {
                    pickupLocation: '', dropoffLocation: '', pickupDate: null, goodsType: '', weight: 0,
                    truckTypeNeeded: '', companyId: '',
                  },
                  truck,
                } as DriverOffer;
              }),
          );

          if (mySeq !== seq.current) return;
          list.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
          setOffers(list);
          setLoading(false);
          setRefreshing(false);
        },
        err => {
          console.error('Driver offers listener:', err);
          setLoading(false);
          setRefreshing(false);
        },
      );

    return () => unsub();
  }, [driver?.id]);

  // notification written with both field conventions
  const addNotification = (batch: any, userId: string, type: string, title: string, message: string, relatedId: string) => {
    if (!userId) return;
    const ts = firestore.FieldValue.serverTimestamp();
    batch.set(firestore().collection('notifications').doc(), {
      user_id: userId,
      userId,
      type,
      title,
      message,
      related_id: relatedId,
      relatedId,
      read: false,
      created_at: ts,
      createdAt: ts,
    });
  };

  // ── Accept: offer + trip + driver status + booking + notifications, all in one batch ──
  const doAccept = async (offer: DriverOffer) => {
    if (!driver || responding) return;
    setResponding(offer.id);
    try {
      const ts = firestore.FieldValue.serverTimestamp();
      const bookingSnap: any = await firestore().collection('bookings').doc(offer.bookingId).get();
      const bd = docExists(bookingSnap) ? bookingSnap.data() || {} : {};
      const companyId = bd.company_id || bd.companyId || offer.booking.companyId;

      const tripRef = firestore().collection('trips').doc();
      const batch = firestore().batch();

      batch.update(firestore().collection('offers').doc(offer.id), {
        driverStatus: 'accepted',
        driverRespondedAt: ts,
        status: 'accepted',
      });

      const tripData: any = {
        booking_id: offer.bookingId,
        offer_id: offer.id,
        owner_id: offer.ownerId,
        driver_id: driver.id,
        driverId: driver.id,
        truck_id: offer.truckId,
        truck_number: offer.truck.truckNumber,
        truck_type: offer.truck.truckType,
        pickup_location: offer.booking.pickupLocation,
        dropoff_location: offer.booking.dropoffLocation,
        goods_type: offer.booking.goodsType,
        weight: offer.booking.weight,
        // same shape as trips assigned from the owner screen, so earnings / dashboards read it the same way
        price: offer.driverPayment,
        agreed_price: offer.driverPayment,
        driver_payment: offer.driverPayment,
        trip_type: 'owner-assigned',
        status: 'confirmed',
        created_at: ts,
      };
      if (companyId) {
        tripData.company_id = companyId;
        tripData.companyId = companyId;
      }
      if (offer.booking.pickupDate) tripData.pickup_date = firestore.Timestamp.fromDate(offer.booking.pickupDate);
      batch.set(tripRef, tripData);

      batch.update(firestore().collection(driver.col).doc(driver.id), {
        status: 'on-trip',
        current_trip_id: tripRef.id,
        last_assigned_at: ts,
      });

      batch.update(firestore().collection('bookings').doc(offer.bookingId), {
        status: 'in-progress',
        accepted_offer_id: offer.id,
        trip_id: tripRef.id,
        assigned_driver_id: driver.id,
        assigned_at: ts,
      });

      addNotification(
        batch, offer.ownerId, 'trip-assigned', 'Driver Accepted Trip',
        `${offer.truck.truckNumber || 'Your'} driver has accepted the trip`, tripRef.id,
      );
      addNotification(
        batch, companyId, 'trip-started', 'Trip Confirmed',
        `Driver has accepted the trip from ${offer.booking.pickupLocation} → ${offer.booking.dropoffLocation}`, tripRef.id,
      );

      await batch.commit();

      Alert.alert('Trip accepted', 'You can now start the trip.', [
        { text: 'OK', onPress: () => navigation.navigate('DriverBottomTab') },
      ]);
    } catch (e: any) {
      console.error('Error accepting offer:', e);
      Alert.alert('Error', `Failed to accept offer: ${e?.message || ''}`);
    } finally {
      setResponding(null);
    }
  };

  // ── Reject ──
  const doReject = async (offer: DriverOffer) => {
    if (responding) return;
    setResponding(offer.id);
    try {
      const ts = firestore.FieldValue.serverTimestamp();
      const batch = firestore().batch();

      batch.update(firestore().collection('offers').doc(offer.id), {
        driverStatus: 'rejected',
        driverRespondedAt: ts,
        status: 'rejected',
        rejected_by_driver: true,
      });

      // booking goes back to "active" so the owner can assign another driver
      batch.update(firestore().collection('bookings').doc(offer.bookingId), {
        status: 'active',
        accepted_offer_id: null,
      });

      addNotification(
        batch, offer.ownerId, 'offer-rejected', 'Driver Rejected Trip',
        `Driver rejected the trip to ${offer.booking.dropoffLocation}`, offer.id,
      );
      addNotification(
        batch, offer.booking.companyId, 'offer-rejected', 'Driver Rejected Trip',
        "The assigned driver has rejected the trip. We're finding a new driver.", offer.bookingId,
      );

      await batch.commit();
      Alert.alert('Offer rejected', 'The owner will assign another driver.');
    } catch (e: any) {
      console.error('Error rejecting offer:', e);
      Alert.alert('Error', `Failed to reject offer: ${e?.message || ''}`);
    } finally {
      setResponding(null);
    }
  };

  const confirmAccept = (offer: DriverOffer) =>
    Alert.alert('Accept Trip', `Accept this trip for PKR ${offer.driverPayment.toLocaleString()}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Accept', onPress: () => doAccept(offer) },
    ]);

  const confirmReject = (offer: DriverOffer) =>
    Alert.alert('Reject Trip', 'Reject this trip?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: () => doReject(offer) },
    ]);

  // The trip created from an accepted offer (found through offer_id)
  const openTrip = async (offer: DriverOffer) => {
    try {
      const s = await firestore().collection('trips').where('offer_id', '==', offer.id).limit(1).get();
      if (s.empty) {
        Alert.alert('Not ready', 'Trip not found for this offer yet');
        return;
      }
      navigation.navigate('DriverTripDetails', { tripId: s.docs[0].id });
    } catch (e) {
      Alert.alert('Error', 'Failed to open trip');
    }
  };

  const counts = useMemo(
    () => ({
      pending: offers.filter(o => o.driverStatus === 'pending').length,
      accepted: offers.filter(o => o.driverStatus === 'accepted').length,
      rejected: offers.filter(o => o.driverStatus === 'rejected').length,
    }),
    [offers],
  );

  const shown = useMemo(() => offers.filter(o => o.driverStatus === activeTab), [offers, activeTab]);

  const tabs: { id: TabId; label: string; count: number }[] = [
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'accepted', label: 'Accepted', count: counts.accepted },
    { id: 'rejected', label: 'Rejected', count: counts.rejected },
  ];

  // Data is realtime, so refresh is only a visual reset
  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.centerTitle}>Loading offers...</Text>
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
            <Text style={styles.headerTitle}>My Offers</Text>
            <View style={styles.headerSpacer} />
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
          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.orange }]}>{counts.pending}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.green }]}>{counts.accepted}</Text>
              <Text style={styles.statLabel}>Accepted</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.red }]}>{counts.rejected}</Text>
              <Text style={styles.statLabel}>Rejected</Text>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabsRow}>
            {tabs.map(tab => {
              const active = activeTab === tab.id;
              const color = tabColor(tab.id);
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.8}
                  onPress={() => setActiveTab(tab.id)}
                  style={[styles.tab, active && { backgroundColor: `${color}26`, borderColor: color }]}
                >
                  <Text style={[styles.tabLabel, active && { color }]}>{tab.label}</Text>
                  {tab.count > 0 && (
                    <View style={[styles.tabCount, active && { backgroundColor: color }]}>
                      <Text style={[styles.tabCountText, active && { color: C.bg }]}>{tab.count}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* List */}
          {shown.length === 0 ? (
            <View style={styles.emptyBlock}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons name="truck-outline" size={34} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>
                {activeTab === 'pending' ? 'No pending offers' : activeTab === 'accepted' ? 'No accepted offers' : 'No rejected offers'}
              </Text>
              {activeTab === 'pending' && (
                <Text style={styles.emptySub}>When owners assign trips to you, you'll see them here</Text>
              )}
            </View>
          ) : (
            shown.map((offer, index) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                index={index}
                busy={responding === offer.id}
                onDetails={() => setSelected(offer)}
                onAccept={() => confirmAccept(offer)}
                onReject={() => confirmReject(offer)}
                onViewTrip={() => openTrip(offer)}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Details sheet */}
      <Modal visible={!!selected} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalOverlay}>
          {!!selected && (
            <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
              <View style={styles.sheetHandle} />
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Trip Details</Text>
                <TouchableOpacity onPress={() => setSelected(null)}>
                  <Ionicons name="close" size={24} color={C.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.routeBox}>
                  <View style={styles.routeRow}>
                    <View style={styles.routeCol}>
                      <Text style={styles.routeLabel}>From</Text>
                      <Text style={styles.routeCity}>{selected.booking.pickupLocation}</Text>
                    </View>
                    <Ionicons name="arrow-forward" size={18} color={C.neonGreen} style={{ marginHorizontal: 8 }} />
                    <View style={styles.routeColRight}>
                      <Text style={styles.routeLabel}>To</Text>
                      <Text style={[styles.routeCity, { textAlign: 'right' }]}>{selected.booking.dropoffLocation}</Text>
                    </View>
                  </View>
                </View>

                <Field label="Goods" value={`${selected.booking.goodsType}, ${selected.booking.weight} tons`} />
                <Field label="Pickup Date" value={formatDate(selected.booking.pickupDate)} />
                <Field label="Owner" value={selected.ownerName} />
                <Field
                  label="Truck"
                  value={`${selected.truck.truckNumber || 'N/A'}${selected.truck.truckType ? ` (${selected.truck.truckType})` : ''}`}
                />

                <View style={styles.payBox}>
                  <Text style={styles.payLabel}>Your Payment</Text>
                  <Text style={[styles.payValue, { fontSize: 30 }]}>PKR {selected.driverPayment.toLocaleString()}</Text>
                </View>

                {!!selected.message && (
                  <View style={styles.fieldBlock}>
                    <Text style={styles.fieldLabel}>Message from Owner</Text>
                    <View style={styles.messageBox}>
                      <Text style={styles.messageText}>{selected.message}</Text>
                    </View>
                  </View>
                )}
              </ScrollView>

              {selected.driverStatus === 'pending' && (
                <View style={[styles.btnRow, { marginTop: 8 }]}>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnAccept]}
                    onPress={() => {
                      const o = selected;
                      setSelected(null);
                      confirmAccept(o);
                    }}
                  >
                    <Text style={styles.btnAcceptText}>Accept Trip</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnReject]}
                    onPress={() => {
                      const o = selected;
                      setSelected(null);
                      confirmReject(o);
                    }}
                  >
                    <Text style={styles.btnRejectText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>
      </Modal>
    </>
  );
}
