import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Alert,
  Linking,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import Geolocation from '@react-native-community/geolocation';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

const OWNERS_COL = 'truckowners';
const LOCATION_WRITE_EVERY_MS = 10000;

type Lang = 'en' | 'ur';

const translations = {
  en: {
    tripDetails: 'Trip Details',
    route: 'Route',
    from: 'From',
    to: 'To',
    updateStatus: 'Update Status',
    current: 'Current',
    pendingStart: 'Pending Start',
    inProgress: 'In Progress',
    paused: 'Paused',
    completed: 'Completed',
    cancelled: 'Cancelled',
    startTrip: 'START TRIP',
    pauseTrip: 'PAUSE TRIP',
    resumeTrip: 'RESUME TRIP',
    markCompleted: 'MARK COMPLETED',
    tripInfo: 'Trip Information',
    owner: 'Owner',
    goods: 'Goods',
    yourPayment: 'Your Fixed Payment',
    pickupAddress: 'Pickup Address',
    dropoffAddress: 'Dropoff Address',
    contactPerson: 'Contact Person',
    call: 'Call',
    expenses: 'Trip Expenses (Added by You)',
    noExpenses: 'No expenses added yet',
    addExpense: 'ADD',
    totalExpenses: 'Total Expenses Added',
    note: "Expenses are for the owner's record only. Your fixed payment remains PKR",
    reportIssue: 'REPORT ISSUE',
    startedAt: 'Started',
    pickupDate: 'Pickup Date',
    deliveryDate: 'Delivery Date',
    pausedAt: 'Paused At',
    liveTracking: 'Live location sharing is ON',
  },
  ur: {
    tripDetails: 'ٹرپ کی تفصیلات',
    route: 'راستہ',
    from: 'سے',
    to: 'تک',
    updateStatus: 'حیثیت اپ ڈیٹ کریں',
    current: 'موجودہ',
    pendingStart: 'شروع ہونے کا انتظار',
    inProgress: 'جاری ہے',
    paused: 'روکا ہوا',
    completed: 'مکمل',
    cancelled: 'منسوخ',
    startTrip: 'ٹرپ شروع کریں',
    pauseTrip: 'ٹرپ روکیں',
    resumeTrip: 'ٹرپ دوبارہ شروع کریں',
    markCompleted: 'مکمل شدہ نشان زد کریں',
    tripInfo: 'ٹرپ کی معلومات',
    owner: 'مالک',
    goods: 'سامان',
    yourPayment: 'آپ کی مقررہ ادائیگی',
    pickupAddress: 'پک اپ ایڈریس',
    dropoffAddress: 'ڈراپ آف ایڈریس',
    contactPerson: 'رابطہ شخص',
    call: 'کال کریں',
    expenses: 'ٹرپ کے اخراجات (آپ نے شامل کیے)',
    noExpenses: 'ابھی تک کوئی خرچہ شامل نہیں',
    addExpense: 'شامل کریں',
    totalExpenses: 'کل شامل کردہ اخراجات',
    note: 'اخراجات صرف مالک کے ریکارڈ کے لیے ہیں۔ آپ کی مقررہ ادائیگی PKR',
    reportIssue: 'مسئلہ رپورٹ کریں',
    startedAt: 'شروع ہوا',
    pickupDate: 'پک اپ تاریخ',
    deliveryDate: 'ڈیلیوری کی تاریخ',
    pausedAt: 'روکا گیا',
    liveTracking: 'لائیو لوکیشن شیئرنگ آن ہے',
  },
};

interface TripView {
  id: string;
  booking_id: string;
  owner_id: string;
  company_id: string;
  status: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: Date | null;
  dropoff_date: Date | null;
  goods_type: string;
  weight: number;
  payment: number;
  started_at: Date | null;
  paused_at: Date | null;
  pause_count: number;
  total_paused_duration: number;
  owner_name: string;
  contact_person: string;
  contact_phone: string;
}

interface ExpenseRow {
  id: string;
  type: string;
  amount: number;
  description?: string;
  ts: number;
}

interface DriverRef {
  col: string;
  id: string;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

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

const fmtDate = (d: Date | null) => (d ? d.toLocaleDateString('en-PK') : 'Not set');
const fmtDateTime = (d: Date | null) =>
  d ? d.toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

const requestLocationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION, {
      title: 'Location permission',
      message: 'Your location is shared with the owner while the trip is in progress.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    });
    return res === PermissionsAndroid.RESULTS.GRANTED;
  }
  return new Promise(resolve => {
    try {
      (Geolocation as any).requestAuthorization(() => resolve(true), () => resolve(false));
    } catch {
      resolve(true);
    }
  });
};

const InfoBlock: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.infoBlock}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

// ─── Screen ───────────────────────────────────────────────────────────────────

const DriverTripDetails: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const tripId: string | undefined = route.params?.tripId || route.params?.id;
  const user = auth().currentUser;
  const uid = user?.uid;

  const [lang, setLang] = useState<Lang>('en');
  const t = translations[lang];

  const [trip, setTrip] = useState<TripView | null>(null);
  const [driver, setDriver] = useState<DriverRef | null>(null);
  const [driverName, setDriverName] = useState(user?.displayName || 'Driver');
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [tracking, setTracking] = useState(false);

  const watchId = useRef<number | null>(null);
  const trackingGeneration = useRef(0);
  const lastWrite = useRef(0);
  const ownerCache = useRef<Record<string, { name: string; phone: string }>>({});

  // ── Driver document (language, name, status updates) ──
  useEffect(() => {
    if (!uid) return;
    (async () => {
      for (const col of ['drivers', 'users']) {
        try {
          const d: any = await firestore().collection(col).doc(uid).get();
          if (docExists(d)) {
            const data = d.data() || {};
            setDriver({ col, id: d.id });
            if (data.app_language === 'ur' || data.app_language === 'en') setLang(data.app_language);
            const n = data.name || data.fullName;
            if (n) setDriverName(n);
            return;
          }
        } catch {}
      }
    })();
  }, [uid]);

  // ── Live location sharing (writes trips/{id}.driver_location, which the owner's map reads) ──
  const startTracking = async (id: string) => {
    if (watchId.current !== null) return;
    const generation = ++trackingGeneration.current;
    let ok = false;
    try {
      ok = await requestLocationPermission();
    } catch (e) {
      console.warn('Location permission error:', e);
    }
    // The trip may have been paused/completed or the screen unmounted while permission was open.
    if (generation !== trackingGeneration.current) return;
    if (!ok) {
      Alert.alert('Location needed', 'Allow location access so the owner can follow this trip.');
      return;
    }
    lastWrite.current = 0;
    watchId.current = Geolocation.watchPosition(
      pos => {
        const now = Date.now();
        if (now - lastWrite.current < LOCATION_WRITE_EVERY_MS) return;
        lastWrite.current = now;
        firestore()
          .collection('trips')
          .doc(id)
          .update({
            driver_location: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              timestamp: firestore.FieldValue.serverTimestamp(),
            },
          })
          .catch(e => console.warn('location write failed:', e?.code || e));
      },
      err => console.warn('watchPosition error:', err?.message || err),
      { enableHighAccuracy: true, distanceFilter: 20, interval: 10000, fastestInterval: 5000 } as any,
    );
    setTracking(true);
  };

  const stopTracking = () => {
    // Invalidates any pending permission request so it cannot start tracking later.
    trackingGeneration.current += 1;
    if (watchId.current !== null) {
      Geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setTracking(false);
  };

  // ── Realtime trip + expenses ──
  useEffect(() => {
    if (!tripId || !uid) {
      setLoading(false);
      return;
    }

    const unsubTrip = firestore()
      .collection('trips')
      .doc(tripId)
      .onSnapshot(
        async (snap: any) => {
          if (!docExists(snap)) {
            Alert.alert('Error', 'Trip not found');
            navigation.goBack();
            return;
          }
          const d = snap.data() || {};
          const ownerId = d.owner_id || d.ownerId || '';

          let ownerName = d.owner_name || 'Owner';
          let ownerPhone = '';
          if (ownerId) {
            if (!ownerCache.current[ownerId]) {
              const o = await getFirstDoc([OWNERS_COL, 'users'], ownerId);
              ownerCache.current[ownerId] = {
                name: o?.name || o?.companyName || o?.owner_name || '',
                phone: o?.phoneNumber || o?.phone || '',
              };
            }
            ownerName = ownerCache.current[ownerId].name || ownerName;
            ownerPhone = ownerCache.current[ownerId].phone;
          }

          // company contact (pickup / delivery) first, owner as fallback
          const contactPhone = d.contact_phone || ownerPhone;
          const contactPerson = d.contact_person || ownerName;

          setTrip({
            id: snap.id,
            booking_id: d.booking_id || d.bookingId || '',
            owner_id: ownerId,
            company_id: d.company_id || d.companyId || '',
            status: d.status || 'pending',
            pickup_location: d.pickup_location || d.pickupLocation || '',
            dropoff_location: d.dropoff_location || d.dropoffLocation || '',
            pickup_date: toDate(d.pickup_date) || toDate(d.pickupDate),
            dropoff_date: toDate(d.dropoff_date) || toDate(d.deliveryDate),
            goods_type: d.goods_type || d.goodsType || 'General',
            weight: d.weight || 0,
            payment: Number(d.driver_payment ?? d.agreed_price ?? d.agreedPrice ?? d.price) || 0,
            started_at: toDate(d.started_at) || toDate(d.startedAt),
            paused_at: toDate(d.paused_at),
            pause_count: d.pause_count || 0,
            total_paused_duration: d.total_paused_duration || 0,
            owner_name: ownerName,
            contact_person: contactPerson,
            contact_phone: contactPhone,
          });
          setLoading(false);
        },
        err => {
          console.error('Error fetching trip:', err);
          Alert.alert('Error', 'Failed to load trip details');
          setLoading(false);
        },
      );

    // no orderBy → no composite index; sorted below
    const unsubExpenses = firestore()
      .collection('expenses')
      .where('tripId', '==', tripId)
      .where('addedByRole', '==', 'driver')
      .onSnapshot(
        snap => {
          const rows: ExpenseRow[] = snap.docs.map(x => {
            const e: any = x.data() || {};
            return {
              id: x.id,
              type: e.type || 'Other',
              amount: Number(e.amount) || 0,
              description: e.description,
              ts: (toDate(e.createdAt || e.created_at) || new Date(0)).getTime(),
            };
          });
          rows.sort((a, b) => b.ts - a.ts);
          setExpenses(rows);
        },
        err => console.warn('expenses listener:', err?.code || err),
      );

    return () => {
      unsubTrip();
      unsubExpenses();
      stopTracking();
    };
  }, [tripId, uid]);

  // Track only while the trip is actually moving (pause / complete stop it, resume starts it again)
  useEffect(() => {
    if (!trip) return;
    if (trip.status === 'in-progress') startTracking(trip.id);
    else stopTracking();
  }, [trip?.status, trip?.id]);

  // ── notifications (both field conventions) ──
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

  const route_ = trip ? `${trip.pickup_location} → ${trip.dropoff_location}` : '';

  // ── Start ──
  const handleStartTrip = async () => {
    if (!trip || updating) return;
    setUpdating(true);
    try {
      const ts = firestore.FieldValue.serverTimestamp();
      const batch = firestore().batch();
      batch.update(firestore().collection('trips').doc(trip.id), {
        status: 'in-progress',
        startedAt: ts,
        started_at: ts,
      });
      if (driver) {
        batch.update(firestore().collection(driver.col).doc(driver.id), {
          status: 'on-trip',
          currentTripId: trip.id,
          current_trip_id: trip.id,
        });
      }
      addNotification(
        batch, trip.owner_id, 'trip-started', '🚛 Trip Started',
        `Driver ${driverName} has started the trip from ${trip.pickup_location} to ${trip.dropoff_location}`, trip.id,
      );
      await batch.commit();
      Alert.alert('Trip started', 'Location tracking is active.');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to start trip');
    } finally {
      setUpdating(false);
    }
  };

  // ── Pause ──
  const handlePauseTrip = async () => {
    if (!trip || updating) return;
    setUpdating(true);
    try {
      const batch = firestore().batch();
      batch.update(firestore().collection('trips').doc(trip.id), {
        status: 'paused',
        paused_at: firestore.FieldValue.serverTimestamp(),
        pause_count: (trip.pause_count || 0) + 1,
      });
      addNotification(
        batch, trip.owner_id, 'trip-update', '⏸️ Trip Paused',
        `Driver has paused the trip from ${trip.pickup_location} to ${trip.dropoff_location}`, trip.id,
      );
      await batch.commit();
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to pause trip');
    } finally {
      setUpdating(false);
    }
  };

  // ── Resume (paused time is calculated from the saved paused_at, so it survives app restarts) ──
  const handleResumeTrip = async () => {
    if (!trip || updating) return;
    setUpdating(true);
    try {
      const pausedMs = trip.paused_at ? Date.now() - trip.paused_at.getTime() : 0;
      const batch = firestore().batch();
      batch.update(firestore().collection('trips').doc(trip.id), {
        status: 'in-progress',
        resumed_at: firestore.FieldValue.serverTimestamp(),
        paused_at: null,
        total_paused_duration: (trip.total_paused_duration || 0) + Math.max(pausedMs, 0),
      });
      addNotification(
        batch, trip.owner_id, 'trip-update', '▶️ Trip Resumed',
        `Driver has resumed the trip from ${trip.pickup_location} to ${trip.dropoff_location}`, trip.id,
      );
      await batch.commit();
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to resume trip');
    } finally {
      setUpdating(false);
    }
  };

  // ── Complete ──
  const doComplete = async () => {
    if (!trip) return;
    setUpdating(true);
    try {
      let durationText = '';
      if (trip.started_at) {
        const currentPauseMs = trip.status === 'paused' && trip.paused_at
          ? Math.max(Date.now() - trip.paused_at.getTime(), 0)
          : 0;
        const elapsedMs = Math.max(Date.now() - trip.started_at.getTime(), 0);
        const activeMs = Math.max(
          elapsedMs - (trip.total_paused_duration || 0) - currentPauseMs,
          0,
        );
        const h = Math.floor(activeMs / 3600000);
        const m = Math.floor((activeMs % 3600000) / 60000);
        durationText = h > 0 ? `${h} hours ${m} minutes` : `${m} minutes`;
      }

      const ts = firestore.FieldValue.serverTimestamp();
      const batch = firestore().batch();

      batch.update(firestore().collection('trips').doc(trip.id), {
        status: 'completed',
        completedAt: ts,
        completed_at: ts,
        final_paused_duration: (trip.total_paused_duration || 0) + (
          trip.status === 'paused' && trip.paused_at
            ? Math.max(Date.now() - trip.paused_at.getTime(), 0)
            : 0
        ),
      });

      if (driver) {
        batch.update(firestore().collection(driver.col).doc(driver.id), {
          status: 'available',
          currentTripId: null,
          current_trip_id: null,
        });
      }

      // the booking is finished too (company screens list it under "Completed")
      if (trip.booking_id) {
        const b = await getFirstDoc(['bookings'], trip.booking_id);
        if (b) batch.update(firestore().collection('bookings').doc(trip.booking_id), { status: 'completed', completed_at: ts });
      }

      addNotification(
        batch, trip.owner_id, 'trip-completed', '✅ Trip Completed',
        `Driver ${driverName} has completed the trip from ${trip.pickup_location} to ${trip.dropoff_location}.${
          durationText ? ` Duration: ${durationText}` : ''
        }`,
        trip.id,
      );
      addNotification(
        batch, trip.company_id, 'trip-completed', '✅ Delivery Completed',
        `Your shipment from ${trip.pickup_location} to ${trip.dropoff_location} has been delivered. Please rate the trip.`,
        trip.id,
      );

      await batch.commit();
      Alert.alert('Trip completed', 'Owner notified.');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to complete trip');
    } finally {
      setUpdating(false);
    }
  };

  const handleCompleteTrip = () => {
    if (!trip || updating) return;
    Alert.alert('Complete Trip', 'Mark this trip as completed?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete', onPress: doComplete },
    ]);
  };

  const callContact = () => {
    if (!trip?.contact_phone) return;
    Linking.openURL(`tel:${trip.contact_phone}`);
  };

  const reportIssue = () => {
    if (!trip) return;
    const raw = (trip.contact_phone || '').replace(/\D/g, '');
    if (!raw) {
      Alert.alert('Support', 'Contact your owner for support');
      return;
    }
    // Pakistani local numbers (03xx...) → international format for WhatsApp
    const intl = raw.startsWith('0') ? `92${raw.slice(1)}` : raw;
    Linking.openURL(`https://wa.me/${intl}?text=${encodeURIComponent(`I need help with trip ${trip.id}`)}`).catch(() =>
      Alert.alert('Error', 'Could not open WhatsApp'),
    );
  };

  const totalExpenses = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);

  const statusText = (s: string) => {
    switch (s) {
      case 'pending':
      case 'confirmed':
        return t.pendingStart;
      case 'in-progress':
        return t.inProgress;
      case 'paused':
        return t.paused;
      case 'completed':
        return t.completed;
      case 'cancelled':
        return t.cancelled;
      default:
        return s;
    }
  };
  const statusColor = (s: string) =>
    s === 'in-progress' ? C.neonGreen : s === 'paused' ? C.star : s === 'completed' ? C.blue : s === 'cancelled' ? C.red : C.accent;

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <LinearGradient colors={[C.bg, C.surface]} style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <View style={styles.backBtnInner}>
            <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.tripDetails}</Text>
        <View style={styles.headerSpacer} />
      </LinearGradient>
      <LinearGradient
        colors={[C.neonGreen, C.accent, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerLine}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
      </View>
    );
  }
  if (!trip) return null;

  const canStart = trip.status === 'pending' || trip.status === 'confirmed';
  const canPause = trip.status === 'in-progress';
  const canResume = trip.status === 'paused';
  // A paused trip can also be completed; it should not force the driver to resume first.
  const canComplete = trip.status === 'in-progress' || trip.status === 'paused';
  const canAddExpense = trip.status !== 'completed' && trip.status !== 'cancelled';
  const sColor = statusColor(trip.status);

  const ActionButton: React.FC<{ onPress: () => void; icon: string; label: string; colors: string[] }> = ({
    onPress, icon, label, colors,
  }) => (
    <TouchableOpacity style={[styles.actionBtn, updating && styles.disabled]} onPress={onPress} disabled={updating}>
      <LinearGradient colors={colors} style={styles.actionGrad}>
        {updating ? (
          <ActivityIndicator size="small" color={C.bg} />
        ) : (
          <>
            <MaterialCommunityIcons name={icon} size={20} color={C.bg} />
            <Text style={styles.actionText}>{label}</Text>
          </>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { direction: lang === 'ur' ? 'rtl' : 'ltr' } as any]}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      {renderHeader()}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Route */}
        <LinearGradient colors={[`${C.accent}40`, `${C.neonGreen}18`]} style={styles.routeCard}>
          <Text style={styles.routeTitle}>{t.route}</Text>
          <View style={styles.routeRow}>
            <View style={styles.routeCol}>
              <Text style={styles.routeLabel}>{t.from}</Text>
              <Text style={styles.routeCity} numberOfLines={2}>{trip.pickup_location || 'Not specified'}</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={C.neonGreen} style={styles.routeArrow} />
            <View style={styles.routeColRight}>
              <Text style={styles.routeLabel}>{t.to}</Text>
              <Text style={[styles.routeCity, { textAlign: 'right' }]} numberOfLines={2}>
                {trip.dropoff_location || 'Not specified'}
              </Text>
            </View>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={12} color={C.textSecondary} />
            <Text style={styles.dateText}>{t.pickupDate}: {fmtDate(trip.pickup_date)}</Text>
          </View>
          {!!trip.dropoff_date && (
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={12} color={C.textSecondary} />
              <Text style={styles.dateText}>{t.deliveryDate}: {fmtDate(trip.dropoff_date)}</Text>
            </View>
          )}
        </LinearGradient>

        {/* Status + actions */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="navigate-outline" size={15} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>{t.updateStatus}</Text>
            </View>
          </View>

          <View style={[styles.statusBox, { backgroundColor: `${sColor}14`, borderColor: `${sColor}55` }]}>
            <Text style={[styles.statusMain, { color: sColor }]}>
              {t.current}: {statusText(trip.status)}
            </Text>
            {!!trip.started_at && <Text style={styles.statusSub}>{t.startedAt}: {fmtDateTime(trip.started_at)}</Text>}
            {trip.status === 'paused' && !!trip.paused_at && (
              <Text style={styles.statusSub}>{t.pausedAt}: {fmtDateTime(trip.paused_at)}</Text>
            )}
            {tracking && (
              <View style={styles.trackingRow}>
                <View style={styles.trackingDot} />
                <Text style={styles.trackingText}>{t.liveTracking}</Text>
              </View>
            )}
          </View>

          {canStart && (
            <ActionButton onPress={handleStartTrip} icon="play" label={t.startTrip} colors={[C.neonGreen, '#00B37E']} />
          )}
          {canPause && (
            <ActionButton onPress={handlePauseTrip} icon="pause" label={t.pauseTrip} colors={[C.star, C.orange]} />
          )}
          {canResume && (
            <ActionButton onPress={handleResumeTrip} icon="play" label={t.resumeTrip} colors={[C.accent, C.blue]} />
          )}
          {canComplete && (
            <ActionButton onPress={handleCompleteTrip} icon="stop" label={t.markCompleted} colors={[C.purple, C.blue]} />
          )}
        </View>

        {/* Trip info */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="information-circle-outline" size={16} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>{t.tripInfo}</Text>
            </View>
          </View>

          <InfoBlock label={t.owner} value={trip.owner_name} />

          <View style={[styles.infoBlock, styles.goodsRow]}>
            <Ionicons name="cube-outline" size={20} color={C.textMuted} style={styles.goodsIcon} />
            <View>
              <Text style={styles.infoLabel}>{t.goods}</Text>
              <Text style={styles.infoValue}>{trip.goods_type}, {trip.weight} tons</Text>
            </View>
          </View>

          <View style={styles.divider} />
          <Text style={styles.payLabel}>{t.yourPayment}</Text>
          <Text style={styles.payValue}>PKR {trip.payment.toLocaleString()}</Text>
          <Text style={styles.payNote}>{t.note} {trip.payment.toLocaleString()}</Text>

          <View style={styles.divider} />
          <InfoBlock label={t.pickupAddress} value={trip.pickup_location || 'Not specified'} />
          <InfoBlock label={t.dropoffAddress} value={trip.dropoff_location || 'Not specified'} />

          <View style={styles.divider} />
          <View style={styles.contactRow}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.infoLabel}>{t.contactPerson}</Text>
              <Text style={styles.infoValue}>{trip.contact_person}</Text>
            </View>
            {!!trip.contact_phone && (
              <TouchableOpacity style={styles.callBtn} onPress={callContact}>
                <Ionicons name="call" size={15} color={C.bg} />
                <Text style={styles.callText}>{t.call}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Expenses */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="receipt-outline" size={15} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>{t.expenses}</Text>
            </View>
            {canAddExpense && (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => navigation.navigate('DriverAddExpense', { tripId: trip.id })}
              >
                <Ionicons name="add" size={14} color={C.neonBlue} />
                <Text style={styles.addBtnText}>{t.addExpense}</Text>
              </TouchableOpacity>
            )}
          </View>

          {expenses.length === 0 ? (
            <Text style={styles.emptyText}>{t.noExpenses}</Text>
          ) : (
            expenses.map(exp => (
              <View key={exp.id} style={styles.expenseRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.expenseType}>{exp.type}</Text>
                  {!!exp.description && <Text style={styles.expenseDesc}>{exp.description}</Text>}
                </View>
                <Text style={styles.expenseAmount}>PKR {exp.amount.toLocaleString()}</Text>
              </View>
            ))
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t.totalExpenses}:</Text>
            <Text style={styles.totalValue}>PKR {totalExpenses.toLocaleString()}</Text>
          </View>

          <View style={styles.noteBox}>
            <Ionicons name="information-circle" size={16} color={C.accent} />
            <Text style={styles.noteText}>{t.note} {trip.payment.toLocaleString()}</Text>
          </View>
        </View>

        {/* Report issue */}
        <TouchableOpacity style={styles.reportBtn} onPress={reportIssue}>
          <Ionicons name="alert-circle-outline" size={20} color={C.red} />
          <Text style={styles.reportText}>{t.reportIssue}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default DriverTripDetails;