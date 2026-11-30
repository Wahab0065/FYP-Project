// DriverDashboard/index.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  StatusBar,
  ActivityIndicator,
  ImageBackground,
  RefreshControl,
  Alert,
} from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './styles';

type Lang = 'en' | 'ur';

const translations = {
  en: {
    portal: 'DRIVER PORTAL',
    welcome: 'Welcome back,',
    currentStatus: 'Current Status',
    available: 'Available',
    offDuty: 'Off Duty',
    currentAssignment: 'Current Assignment',
    pendingStart: 'PENDING START',
    inProgress: 'IN PROGRESS',
    pickedUp: 'GOODS PICKED UP',
    paused: 'PAUSED',
    viewTripDetails: 'VIEW TRIP DETAILS',
    quickActions: 'QUICK ACTIONS',
    updateStatus: 'Update Status',
    addExpense: 'Add Expense',
    findOwners: 'Find Owners',
    myTrips: 'My Trips',
    upcomingTrips: 'UPCOMING TRIPS',
    viewAll: 'View All →',
    scheduled: 'SCHEDULED',
    totalTrips: 'Total Trips',
    activeTrips: 'Active Trips',
    completed: 'Completed',
    avgRating: 'Avg Rating',
    noCurrentTrip: 'No Current Trip',
    youAreAvailable: 'You are available for new trips',
    noUpcoming: 'No upcoming trips',
    loading: 'Loading your dashboard...',
    noDriverData: 'Driver data not found. Please contact your owner.',
    retry: 'Retry',
    goToLogin: 'Go to Login',
    refresh: 'Refresh',
    pickup: 'Pickup',
    from: 'From',
    to: 'To',
    statusUpdated: 'Status updated to',
  },
  ur: {
    portal: 'ڈرائیور پورٹل',
    welcome: 'خوش آمدید،',
    currentStatus: 'موجودہ حیثیت',
    available: 'دستیاب',
    offDuty: 'چھٹی پر',
    currentAssignment: 'موجودہ اسائنمنٹ',
    pendingStart: 'شروع ہونے کا انتظار',
    inProgress: 'جاری ہے',
    pickedUp: 'سامان اٹھا لیا',
    paused: 'رکا ہوا',
    viewTripDetails: 'ٹرپ کی تفصیلات دیکھیں',
    quickActions: 'فوری اقدامات',
    updateStatus: 'حیثیت اپ ڈیٹ کریں',
    addExpense: 'خرچہ شامل کریں',
    findOwners: 'مالکان تلاش کریں',
    myTrips: 'میرے ٹرپس',
    upcomingTrips: 'آنے والے ٹرپس',
    viewAll: 'سب دیکھیں ←',
    scheduled: 'طے شدہ',
    totalTrips: 'کل ٹرپس',
    activeTrips: 'فعال ٹرپس',
    completed: 'مکمل',
    avgRating: 'اوسط ریٹنگ',
    noCurrentTrip: 'کوئی موجودہ ٹرپ نہیں',
    youAreAvailable: 'آپ نئے ٹرپس کے لیے دستیاب ہیں',
    noUpcoming: 'کوئی آنے والا ٹرپ نہیں',
    loading: 'آپ کا ڈیش بورڈ لوڈ ہو رہا ہے...',
    noDriverData: 'ڈرائیور کا ڈیٹا نہیں ملا۔ براہ کرم اپنے مالک سے رابطہ کریں۔',
    retry: 'دوبارہ کوشش',
    goToLogin: 'لاگ اِن',
    refresh: 'ریفریش',
    pickup: 'پک اپ',
    from: 'سے',
    to: 'تک',
    statusUpdated: 'حیثیت تبدیل ہو گئی:',
  },
};

interface DriverRef {
  col: string;
  id: string;
  data: any;
}

interface TripRow {
  id: string;
  status: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: Date | null;
  created_at: Date | null;
  goods_type: string;
  weight: number;
  price: number;
  rating: number;
}

// ==================== HELPERS ====================

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const normalizeTrip = (id: string, d: any): TripRow => ({
  id,
  status: d.status || 'pending',
  pickup_location: d.pickup_location || d.pickupLocation || '',
  dropoff_location: d.dropoff_location || d.dropoffLocation || '',
  pickup_date: toDate(d.pickup_date) || toDate(d.pickupDate),
  created_at: toDate(d.created_at) || toDate(d.createdAt),
  goods_type: d.goods_type || d.goodsType || '',
  weight: d.weight || 0,
  price: Number(d.agreed_price ?? d.agreedPrice ?? d.price) || 0,
  rating: Number(d.rating ?? d.owner_rating ?? d.ownerRating) || 0,
});

const formatDate = (d: Date | null) =>
  d ? d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not set';

const LIVE_STATUSES = ['in-progress', 'picked-up', 'on-the-way', 'paused'];
const FINISHED_STATUSES = ['completed', 'cancelled', 'rated'];

// ==================== COMPONENTS ====================

const PortalChip: React.FC<{ label: string }> = ({ label }) => {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 2500, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2500, useNativeDriver: true }),
      ]),
    );
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 900, useNativeDriver: true }),
      ]),
    );
    a.start();
    b.start();
    return () => { a.stop(); b.stop(); };
  }, []);

  return (
    <Animated.View
      style={[
        styles.chip,
        { transform: [{ translateY: floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }] },
      ]}
    >
      <Animated.View style={[styles.chipDot, { backgroundColor: C.accent, opacity: pulseAnim }]} />
      <Text style={styles.chipText}>🚚 {label}</Text>
    </Animated.View>
  );
};

const HeroBanner: React.FC = () => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [idx, setIdx] = useState(0);

  const quotes = [
    { text: 'Drive Safe, Deliver Smart', subtext: 'Every trip is a promise kept' },
    { text: 'Your Next Load Awaits', subtext: 'Stay available, stay ahead' },
    { text: 'Track Every Trip', subtext: 'Expenses, status and ratings in one place' },
  ];

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.02, duration: 3000, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
      ]),
    );
    loop.start();
    const interval = setInterval(() => setIdx(p => (p + 1) % quotes.length), 4000);
    return () => { loop.stop(); clearInterval(interval); };
  }, []);

  const q = quotes[idx];

  return (
    <Animated.View style={[styles.heroBannerWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800' }}
        style={styles.heroBanner}
        imageStyle={styles.heroBannerImage}
      >
        <LinearGradient
          colors={['rgba(13,27,53,0.55)', 'rgba(77,217,255,0.18)', 'rgba(13,27,53,0.65)']}
          style={styles.heroOverlay}
        />
        <View style={styles.heroContent}>
          <View style={styles.heroBadge}>
            <View style={styles.heroBadgeDot} />
            <Text style={styles.heroBadgeText}>✨ DRIVER DASHBOARD</Text>
          </View>
          <Text style={styles.heroQuote}>{q.text}</Text>
          <Text style={styles.heroSubQuote}>{q.subtext}</Text>
        </View>
        <View style={styles.quoteDots}>
          {quotes.map((_, i) => (
            <View key={i} style={[styles.quoteDot, idx === i && styles.quoteDotActive]} />
          ))}
        </View>
      </ImageBackground>
    </Animated.View>
  );
};

const StatCard: React.FC<{ icon: string; value: string | number; label: string; color: string; index: number }> = ({
  icon, value, label, color, index,
}) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: index * 90 + 250, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, [index]);

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
      }}
    >
      <LinearGradient colors={[color + '22', color + '08']} style={styles.scrollStatCard}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
        <Text style={styles.scrollStatValue}>{value}</Text>
        <Text style={styles.scrollStatLabel}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

const QuickTile: React.FC<{
  icon: string; label: string; color: string; onPress: () => void; disabled?: boolean; index: number;
}> = ({ icon, label, color, onPress, disabled, index }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: index * 80 + 400, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, [index]);

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
        flexBasis: '48%',
      }}
    >
      <TouchableOpacity
        activeOpacity={1}
        disabled={disabled}
        onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
        onPress={onPress}
      >
        <Animated.View style={[styles.quickTile, disabled && styles.quickTileDisabled, { transform: [{ scale }] }]}>
          <LinearGradient colors={[color + '28', color + '10']} style={styles.quickTileIcon}>
            <MaterialCommunityIcons name={icon} size={24} color={color} />
          </LinearGradient>
          <Text style={styles.quickTileLabel}>{label}</Text>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const SectionHeader: React.FC<{ title: string; action?: string; onAction?: () => void; accentColor?: string }> = ({
  title, action, onAction, accentColor = C.accent,
}) => (
  <View style={styles.secHdr}>
    <View style={styles.secTitleRow}>
      <View style={[styles.secLine, { backgroundColor: accentColor }]} />
      <Text style={styles.secTitle}>{title}</Text>
    </View>
    {!!action && (
      <TouchableOpacity onPress={onAction} style={[styles.actionBtn, { borderColor: accentColor + '50' }]}>
        <Text style={[styles.secAction, { color: accentColor }]}>{action}</Text>
      </TouchableOpacity>
    )}
  </View>
);

const UpcomingCard: React.FC<{ trip: TripRow; label: string; pickupLabel: string; onPress: () => void; index: number }> = ({
  trip, label, pickupLabel, onPress, index,
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: Math.min(index, 6) * 80 + 450, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, [index]);

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
      }}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
        onPress={onPress}
      >
        <Animated.View style={[styles.bCard, { transform: [{ scale }], borderLeftColor: C.accent }]}>
          <LinearGradient colors={[C.accent + '18', 'transparent']} style={styles.bCardGlow} />
          <LinearGradient colors={[C.accent + '30', C.accent + '10']} style={styles.bCardIco}>
            <Feather name="calendar" size={18} color={C.accent} />
          </LinearGradient>
          <View style={styles.bCardBody}>
            <Text style={styles.bCardRoute} numberOfLines={2}>
              {trip.pickup_location} → {trip.dropoff_location}
            </Text>
            <Text style={styles.bCardSub}>
              {pickupLabel}: {formatDate(trip.pickup_date)} · {trip.goods_type || 'General'}, {trip.weight} tons
            </Text>
            {!!trip.price && <Text style={styles.bCardPrice}>PKR {trip.price.toLocaleString()}</Text>}
          </View>
          <View style={[styles.badge, { backgroundColor: C.accent + '18', borderColor: C.accent + '40' }]}>
            <Text style={[styles.badgeTxt, { color: C.accent }]}>{label}</Text>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ==================== MAIN DASHBOARD ====================

const DriverDashboard: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const user = auth().currentUser;
  const uid = user?.uid;

  const [lang, setLang] = useState<Lang>('en');
  const t = translations[lang];

  const [driver, setDriver] = useState<DriverRef | null>(null);
  const [driverLoading, setDriverLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [trips, setTrips] = useState<TripRow[]>([]);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [unread, setUnread] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, []);

  // ── 1) Find this driver's document (drivers/{uid}, users/{uid}, or drivers where uid == me) ──
  useEffect(() => {
    if (!uid) {
      setDriverLoading(false);
      setHasError(true);
      return;
    }

    let cancelled = false;
    setDriverLoading(true);
    setHasError(false);

    (async () => {
      try {
        let found: DriverRef | null = null;

        for (const col of ['drivers', 'users']) {
          const d: any = await firestore().collection(col).doc(uid).get();
          if (docExists(d)) {
            found = { col, id: d.id, data: d.data() || {} };
            break;
          }
        }
        if (!found) {
          const q = await firestore().collection('drivers').where('uid', '==', uid).limit(1).get();
          if (!q.empty) found = { col: 'drivers', id: q.docs[0].id, data: q.docs[0].data() || {} };
        }

        if (cancelled) return;
        if (!found) {
          setHasError(true);
        } else {
          setDriver(found);
          setIsAvailable(found.data.status === 'available');
          if (found.data.app_language === 'ur' || found.data.app_language === 'en') {
            setLang(found.data.app_language);
          }
        }
      } catch (e) {
        console.error('Error fetching driver data:', e);
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setDriverLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [uid, refreshKey]);

  // ── 2) Realtime trips of this driver (driver_id / driverId, matched by doc id and uid) ──
  useEffect(() => {
    if (!driver || !uid) return;

    const ids = Array.from(new Set([uid, driver.id, driver.data.uid].filter(Boolean).map(String))).slice(0, 10);
    const docs: { a: any[]; b: any[] } = { a: [], b: [] };
    const unsubs: (() => void)[] = [];

    const publish = () => {
      const map = new Map<string, any>();
      [...docs.a, ...docs.b].forEach(d => map.set(d.id, d));
      setTrips(Array.from(map.values()).map(d => normalizeTrip(d.id, d.data() || {})));
      setTripsLoading(false);
      setRefreshing(false);
    };
    const onError = (err: any) => {
      console.warn('trips listener:', err?.code || err);
      setTripsLoading(false);
      setRefreshing(false);
    };

    unsubs.push(
      firestore().collection('trips').where('driver_id', 'in', ids)
        .onSnapshot(s => { docs.a = s.docs; publish(); }, onError),
    );
    unsubs.push(
      firestore().collection('trips').where('driverId', 'in', ids)
        .onSnapshot(s => { docs.b = s.docs; publish(); }, onError),
    );

    return () => unsubs.forEach(u => u());
  }, [driver?.id, uid, refreshKey]);

  // ── 3) Unread notifications (red badge on the bell) ──
  useEffect(() => {
    if (!uid) return;
    const sets: { a: Set<string>; b: Set<string> } = { a: new Set(), b: new Set() };
    const publish = () => setUnread(new Set([...sets.a, ...sets.b]).size);

    const u1 = firestore().collection('notifications').where('user_id', '==', uid).where('read', '==', false)
      .onSnapshot(s => { sets.a = new Set(s.docs.map(d => d.id)); publish(); }, () => {});
    const u2 = firestore().collection('notifications').where('userId', '==', uid).where('read', '==', false)
      .onSnapshot(s => { sets.b = new Set(s.docs.map(d => d.id)); publish(); }, () => {});

    return () => { u1(); u2(); };
  }, [uid]);

  // ── Derived data ──
  const { currentTrip, upcomingTrips, stats } = useMemo(() => {
    const byNewest = (a: TripRow, b: TripRow) => (b.created_at?.getTime() || 0) - (a.created_at?.getTime() || 0);
    const open = trips.filter(x => !FINISHED_STATUSES.includes(x.status)).sort(byNewest);

    const current = open.find(x => LIVE_STATUSES.includes(x.status)) || open.find(x => x.status === 'confirmed') || null;
    const upcoming = open
      .filter(x => x.status === 'confirmed' && x.id !== current?.id)
      .sort((a, b) => (a.pickup_date?.getTime() || Infinity) - (b.pickup_date?.getTime() || Infinity));

    const rated = trips.filter(x => x.rating > 0);
    return {
      currentTrip: current,
      upcomingTrips: upcoming,
      stats: {
        total: trips.length,
        active: open.filter(x => x.status === 'confirmed' || LIVE_STATUSES.includes(x.status)).length,
        completed: trips.filter(x => x.status === 'completed' || x.status === 'rated').length,
        avgRating: rated.length ? rated.reduce((s, x) => s + x.rating, 0) / rated.length : 0,
      },
    };
  }, [trips]);

  // ── Actions ──
  const handleStatusToggle = async () => {
    if (updatingStatus || !driver) return;
    setUpdatingStatus(true);
    try {
      const next = !isAvailable;
      await firestore().collection(driver.col).doc(driver.id).update({
        status: next ? 'available' : 'off-duty',
        lastStatusUpdate: firestore.FieldValue.serverTimestamp(),
      });
      setIsAvailable(next);
    } catch (e) {
      console.error('Failed to update status:', e);
      Alert.alert('Error', 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const changeLanguage = (l: Lang) => {
    setLang(l);
    if (driver) {
      // saved on the driver document so the choice is remembered (best effort)
      firestore().collection(driver.col).doc(driver.id).update({ app_language: l }).catch(() => {});
    }
  };

  const forceRefresh = () => {
    setRefreshing(true);
    setTripsLoading(true);
    setRefreshKey(k => k + 1);
    setTimeout(() => setRefreshing(false), 1200);
  };

  const openTrip = (tripId: string) => navigation.navigate('DriverTripDetails', { tripId });

  const statusLabel = (s: string) => {
    if (s === 'in-progress' || s === 'on-the-way') return t.inProgress;
    if (s === 'picked-up') return t.pickedUp;
    if (s === 'paused') return t.paused;
    return t.pendingStart;
  };
  const statusColor = (s: string) => (s === 'paused' ? C.yellow : LIVE_STATUSES.includes(s) ? C.neonGreen : C.accent);

  // ── Screens ──
  if (driverLoading || (driver && tripsLoading)) {
    return (
      <View style={styles.loading}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator color={C.accent} size="large" />
        <Text style={styles.loadingText}>{t.loading}</Text>
      </View>
    );
  }

  if (hasError || !driver) {
    return (
      <View style={[styles.errorWrap, { paddingTop: insets.top + 24 }]}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <View style={styles.errorIcon}>
          <Ionicons name="alert-circle-outline" size={44} color={C.red} />
        </View>
        <Text style={styles.errorText}>{t.noDriverData}</Text>
        <View style={styles.errorBtns}>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => setRefreshKey(k => k + 1)}>
            <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.primaryBtnGrad}>
              <Text style={styles.primaryBtnText}>{t.retry}</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.outlineBtn}
            onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] })}
          >
            <Text style={styles.outlineBtnText}>{t.goToLogin}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const driverName = driver.data.fullName || driver.data.name || user?.displayName || 'Driver';
  const cur = currentTrip;
  const curColor = cur ? statusColor(cur.status) : C.accent;

  return (
    <View style={[styles.safe, { paddingTop: insets.top, direction: lang === 'ur' ? 'rtl' : 'ltr' } as any]}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <Animated.View
        style={[
          styles.hdr,
          {
            opacity: headerAnim,
            transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }],
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <PortalChip label={t.portal} />
          <Text style={styles.greet}>{t.welcome}</Text>
          <Text style={styles.uname}>{driverName}</Text>
          <View style={styles.emailRow}>
            <Feather name="mail" size={10} color={C.textMuted} />
            <Text style={styles.emailTxt}>{driver.data.email || user?.email || ''}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons name="notifications-outline" size={20} color={C.textSecondary} />
          {unread > 0 && (
            <View style={[styles.bellDot, { backgroundColor: C.accent, borderColor: C.bg }]}>
              <Text style={{ color: C.bg, fontSize: 8, fontWeight: '900' }}>{unread > 9 ? '9+' : unread}</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100, paddingTop: 4 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={forceRefresh} tintColor={C.accent} />}
      >
        {/* Language + refresh */}
        <View style={styles.langRow}>
          <View style={styles.langBox}>
            <TouchableOpacity
              style={[styles.langBtn, lang === 'en' && styles.langBtnActive]}
              onPress={() => changeLanguage('en')}
            >
              <Text style={[styles.langText, lang === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langBtn, lang === 'ur' && styles.langBtnActive]}
              onPress={() => changeLanguage('ur')}
            >
              <Text style={[styles.langText, lang === 'ur' && styles.langTextActive]}>اردو</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={forceRefresh}>
            <Feather name="refresh-cw" size={13} color={C.accent} />
            <Text style={styles.refreshText}>{t.refresh}</Text>
          </TouchableOpacity>
        </View>

        <HeroBanner />

        {/* Stats */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollStatsRow}>
          <StatCard icon="map-marker-path" value={stats.total} label={t.totalTrips} color={C.accent} index={0} />
          <StatCard icon="truck-fast" value={stats.active} label={t.activeTrips} color={C.green} index={1} />
          <StatCard icon="check-circle-outline" value={stats.completed} label={t.completed} color={C.blue} index={2} />
          <StatCard icon="star-outline" value={stats.avgRating.toFixed(1)} label={t.avgRating} color={C.yellow} index={3} />
        </ScrollView>

        {/* Status toggle */}
        <View style={styles.statusCard}>
          <View>
            <Text style={styles.statusLabel}>{t.currentStatus}</Text>
            <Text style={[styles.statusValue, { color: isAvailable ? C.neonGreen : C.textMuted }]}>
              {isAvailable ? t.available : t.offDuty}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleStatusToggle}
            disabled={updatingStatus}
            activeOpacity={0.8}
            style={[styles.toggle, isAvailable && styles.toggleOn, updatingStatus && { opacity: 0.5 }]}
          >
            <View style={[styles.toggleKnob, isAvailable && styles.toggleKnobOn]} />
          </TouchableOpacity>
        </View>

        {/* Current assignment */}
        <View style={styles.sec}>
          <SectionHeader title={t.currentAssignment.toUpperCase()} accentColor={curColor} />
          {cur ? (
            <LinearGradient colors={[`${curColor}26`, `${curColor}08`]} style={styles.currentCard}>
              <View style={styles.currentTop}>
                <View style={styles.currentTitleRow}>
                  <View style={styles.currentIcon}>
                    <MaterialCommunityIcons name="truck-fast" size={22} color={curColor} />
                  </View>
                  <Text style={styles.currentTitle}>{t.currentAssignment}</Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: `${curColor}1A`, borderColor: `${curColor}55` }]}>
                  <Text style={[styles.statusPillText, { color: curColor }]}>{statusLabel(cur.status)}</Text>
                </View>
              </View>

              <View style={styles.routeRow}>
                <View style={styles.routeCol}>
                  <Text style={styles.routeLabel}>{t.from}</Text>
                  <Text style={styles.routeCity} numberOfLines={2}>{cur.pickup_location}</Text>
                </View>
                <Ionicons name="arrow-forward" size={20} color={curColor} style={styles.routeArrow} />
                <View style={styles.routeColRight}>
                  <Text style={styles.routeLabel}>{t.to}</Text>
                  <Text style={[styles.routeCity, { textAlign: 'right' }]} numberOfLines={2}>
                    {cur.dropoff_location}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <Feather name="package" size={14} color={C.textSecondary} />
                <Text style={styles.metaText}>{cur.goods_type || 'General'} • {cur.weight} tons</Text>
              </View>
              <View style={styles.metaRow}>
                <Feather name="calendar" size={14} color={C.textSecondary} />
                <Text style={styles.metaText}>{t.pickup}: {formatDate(cur.pickup_date)}</Text>
              </View>
              {!!cur.price && (
                <View style={styles.metaRow}>
                  <Ionicons name="cash-outline" size={14} color={C.neonGreen} />
                  <Text style={styles.metaPrice}>PKR {cur.price.toLocaleString()}</Text>
                </View>
              )}

              <TouchableOpacity style={styles.viewBtn} onPress={() => openTrip(cur.id)}>
                <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.viewBtnGrad}>
                  <Text style={styles.viewBtnText}>{t.viewTripDetails} →</Text>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          ) : (
            <View style={styles.noTrip}>
              <View style={styles.noTripIcon}>
                <MaterialCommunityIcons name="truck-outline" size={34} color={C.textMuted} />
              </View>
              <Text style={styles.noTripTitle}>{t.noCurrentTrip}</Text>
              <Text style={styles.noTripSub}>{t.youAreAvailable}</Text>
            </View>
          )}
        </View>

        {/* Quick actions */}
        <View style={styles.sec}>
          <SectionHeader title={t.quickActions} accentColor={C.cyan} />
          <View style={styles.quickGrid}>
            <QuickTile
              icon="navigation-variant-outline"
              label={t.updateStatus}
              color={C.green}
              index={0}
              disabled={!cur}
              onPress={() => cur && openTrip(cur.id)}
            />
            <QuickTile
              icon="cash-plus"
              label={t.addExpense}
              color={C.yellow}
              index={1}
              disabled={!cur}
              onPress={() => cur && navigation.navigate('DriverAddExpense', { tripId: cur.id })}
            />
            <QuickTile
              icon="account-search-outline"
              label={t.findOwners}
              color={C.accent}
              index={2}
              onPress={() => navigation.navigate('FindOwners')}
            />
            <QuickTile
              icon="clipboard-list-outline"
              label={t.myTrips}
              color={C.blue}
              index={3}
              onPress={() => navigation.navigate('DriverTrips')}
            />
            <QuickTile
              icon="robot-excited-outline"
              label={lang === 'ur' ? 'AI روڈ اسسٹنٹ' : 'AI Road Bot'}
              color={C.accent}
              index={4}
              onPress={() => navigation.navigate('DriverChatBot')}
            />
          </View>
        </View>

        {/* Upcoming */}
        <View style={[styles.sec, { paddingBottom: 20 }]}>
          <SectionHeader
            title={t.upcomingTrips}
            action={upcomingTrips.length > 0 ? t.viewAll : undefined}
            onAction={() => navigation.navigate('DriverTrips')}
            accentColor={C.yellow}
          />
          {upcomingTrips.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="calendar-blank-outline" size={44} color={C.textMuted} />
              <Text style={styles.emptyStateText}>{t.noUpcoming}</Text>
            </View>
          ) : (
            upcomingTrips.slice(0, 5).map((trip, i) => (
              <UpcomingCard
                key={trip.id}
                trip={trip}
                index={i}
                label={t.scheduled}
                pickupLabel={t.pickup}
                onPress={() => openTrip(trip.id)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default DriverDashboard;
