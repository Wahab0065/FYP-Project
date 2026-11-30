import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
} from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles from './style';

const OWNERS_COL = 'truckowners';

// Theme Colors - same as Company Owner Dashboard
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
  accent2: '#6BBEE0',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  red: '#EF4444',
  yellow: '#FBBF24',
  muted: '#2E4D66',
  blue: '#3B82F6',
};

// Same rule as the Available Bookings screen
const CLOSED_STATUSES = ['completed', 'cancelled', 'canceled', 'rejected', 'expired', 'confirmed', 'in-progress'];
// Bookings I already sent an offer on (with these offer statuses) are not "available" for me
const HIDE_IF_MY_OFFER_STATUS = ['pending', 'accepted'];
const RECENT_LIMIT = 5;

interface DashboardStats {
  totalTrucks: number;
  totalDrivers: number;
  availableDrivers: number;
  activeTrips: number;
  totalProfit: number;
  monthlyProfit: number;
  pendingOffers: number;
  pendingDriverRequests: number;
}

interface Booking {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date?: any;
  goods_type?: string;
  budget?: number;
  company_name?: string;
}

interface RawDoc {
  id: string;
  data: any;
}

// ==================== HELPERS ====================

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

const toMillis = (v: any): number => toDate(v)?.getTime() || 0;

// ==================== COMPONENTS ====================

const PortalChip: React.FC = () => {
  const insets = useSafeAreaInsets();
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 2500, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2500, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[
      styles.chip,
      { transform: [{ translateY: floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }] }
    ]}>
      <Animated.View style={[styles.chipDot, { backgroundColor: C.accent, opacity: pulseAnim }]} />
      <Text style={styles.chipText}>ðŸš› TRUCK OWNER PORTAL</Text>
    </Animated.View>
  );
};

const HeroBanner: React.FC = () => {
  const insets = useSafeAreaInsets();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);

  const quotes = [
    { text: "Your Trucks, Maximum Uptime", subtext: "Manage fleet & drivers in one place" },
    { text: "Never Miss a Load",             subtext: "Browse fresh bookings every day"    },
    { text: "Track Your Earnings",           subtext: "See profit trends trip by trip"     },
  ];

  useEffect(() => {
    const scaleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.02, duration: 3000, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1,    duration: 3000, useNativeDriver: true }),
      ])
    );
    scaleLoop.start();
    const interval = setInterval(() => {
      setCurrentQuoteIndex((prev) => (prev + 1) % quotes.length);
    }, 4000);
    return () => { scaleLoop.stop(); clearInterval(interval); };
  }, []);

  const currentQuote = quotes[currentQuoteIndex];

  return (
    <Animated.View style={[styles.heroBannerWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800' }}
        style={styles.heroBanner}
        imageStyle={styles.heroBannerImage}
      >
        <LinearGradient
          colors={['rgba(13,27,53,0.55)', 'rgba(77,217,255,0.18)', 'rgba(13,27,53,0.55)']}
          style={styles.heroOverlay}
        />
        <View style={styles.rotatingGlow} />
        <View style={styles.heroContent}>
          <View style={styles.heroBadge}>
            <View style={styles.heroBadgeDot} />
            <Text style={styles.heroBadgeText}>âœ¨ OWNER DASHBOARD</Text>
          </View>
          <Text style={styles.heroQuote}>{currentQuote.text}</Text>
          <Text style={styles.heroSubQuote}>{currentQuote.subtext}</Text>
        </View>
        <View style={styles.quoteDots}>
          {quotes.map((_, index) => (
            <View key={index} style={[styles.quoteDot, currentQuoteIndex === index && styles.quoteDotActive]} />
          ))}
        </View>
      </ImageBackground>
    </Animated.View>
  );
};

const StatCard: React.FC<{ icon: string; value: string | number; label: string; color: string; index: number }> = ({
  icon, value, label, color, index
}) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: index * 90 + 250, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, [index]);

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
    }}>
      <LinearGradient colors={[color + '22', color + '08']} style={styles.scrollStatCard}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
        <Text style={styles.scrollStatValue}>{value}</Text>
        <Text style={styles.scrollStatLabel}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

const ProfitCard: React.FC<{ totalProfit: number; availableDrivers: number; totalDrivers: number }> = ({
  totalProfit, availableDrivers, totalDrivers
}) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: 300, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
    }}>
      <LinearGradient colors={[C.green + '18', C.green + '05']} style={styles.profitCard}>
        <View style={styles.profitTopRow}>
          <View style={styles.profitIconBox}>
            <Feather name="trending-up" size={22} color={C.green} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profitLabel}>Total Net Profit</Text>
            <Text style={styles.profitValue}>PKR {Math.round(totalProfit).toLocaleString()}</Text>
          </View>
        </View>
        <View style={styles.profitBottomRow}>
          <View>
            <Text style={styles.profitSubLabel}>Available Drivers</Text>
            <Text style={[styles.profitSubValue, { color: C.green }]}>{availableDrivers}</Text>
          </View>
          <View style={styles.profitDivider} />
          <View>
            <Text style={styles.profitSubLabel}>Total Drivers</Text>
            <Text style={[styles.profitSubValue, { color: C.accent }]}>{totalDrivers}</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const QuickActionTile: React.FC<{
  icon: string; label: string; color: string; onPress: () => void; index: number;
}> = ({ icon, label, color, onPress, index }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: index * 80 + 400, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, [index]);

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
      flexBasis: '48%',
    }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
        onPress={onPress}
      >
        <Animated.View style={[styles.quickTile, { transform: [{ scale }] }]}>
          <LinearGradient colors={[color + '28', color + '10']} style={styles.quickTileIcon}>
            <MaterialCommunityIcons name={icon} size={24} color={color} />
          </LinearGradient>
          <Text style={styles.quickTileLabel}>{label}</Text>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const WideActionButton: React.FC<{
  icon: string; label: string; color: string; badgeCount?: number; badgeText?: string; onPress: () => void;
}> = ({ icon, label, color, badgeCount, badgeText, onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
      onPress={onPress}
      style={{ marginTop: 10 }}
    >
      <Animated.View style={[styles.wideBtn, { borderColor: color + '40', transform: [{ scale } ] }]}>
        <LinearGradient colors={[color + '22', color + '08']} style={styles.wideBtnIcon}>
          <MaterialCommunityIcons name={icon} size={20} color={color} />
        </LinearGradient>
        <Text style={styles.wideBtnLabel}>{label}</Text>
        {!!badgeCount && badgeCount > 0 && (
          <View style={[styles.wideBtnBadge, { backgroundColor: color }]}>
            <Text style={styles.wideBtnBadgeText}>{badgeCount} {badgeText}</Text>
          </View>
        )}
        <Feather name="chevron-right" size={16} color={C.textMuted} />
      </Animated.View>
    </TouchableOpacity>
  );
};

const SectionHeader: React.FC<{ title: string; action: string; onAction: () => void; accentColor?: string }> = ({
  title, action, onAction, accentColor = C.accent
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

const BookingCard: React.FC<{ item: Booking; onPress: () => void; index: number }> = ({ item, onPress, index }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: index * 80 + 450, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, [index]);

  const formatDate = (date: any) => {
    const d = toDate(date);
    if (!d) return 'Date not set';
    return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
    }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
        onPress={onPress}
      >
        <Animated.View style={[styles.bCard, { transform: [{ scale }], borderLeftColor: C.accent }]}>
          <LinearGradient colors={[C.accent + '18', 'transparent']} style={styles.bCardGlow} />

          <LinearGradient colors={[C.accent + '30', C.accent + '10']} style={styles.bCardIco}>
            <Feather name="package" size={18} color={C.accent} />
          </LinearGradient>

          <View style={styles.bCardBody}>
            <Text style={styles.bCardRoute} numberOfLines={2}>
              {item.pickup_location} â†’ {item.dropoff_location}
            </Text>
            <Text style={styles.bCardSub}>{item.goods_type || 'General'} Â· {formatDate(item.pickup_date)}</Text>
            {!!item.budget && (
              <View style={styles.bCardPriceRow}>
                <Ionicons name="cash-outline" size={12} color={C.green} />
                <Text style={styles.bCardPrice}>PKR {item.budget.toLocaleString()}</Text>
              </View>
            )}
            {!!item.company_name && (
              <View style={styles.bCardOwnerRow}>
                <Ionicons name="business-outline" size={10} color={C.textMuted} />
                <Text style={styles.bCardOwner}>{item.company_name}</Text>
              </View>
            )}
          </View>

          <View style={styles.bCardRight}>
            <View style={[styles.badge, { backgroundColor: C.accent + '18', borderColor: C.accent + '40' }]}>
              <Text style={[styles.badgeTxt, { color: C.accent }]}>SEND OFFER</Text>
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ==================== MAIN DASHBOARD ====================

const OwnerDashboard: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const user = auth().currentUser;
  const uid = user?.uid;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');

  // Realtime sources
  const [bookingDocs, setBookingDocs] = useState<RawDoc[]>([]);
  const [offeredIds, setOfferedIds] = useState<Set<string>>(new Set());
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});
  const [completedTrips, setCompletedTrips] = useState<RawDoc[]>([]);
  const [profitTick, setProfitTick] = useState(0);

  const [stats, setStats] = useState<DashboardStats>({
    totalTrucks: 0,
    totalDrivers: 0,
    availableDrivers: 0,
    activeTrips: 0,
    totalProfit: 0,
    monthlyProfit: 0,
    pendingOffers: 0,
    pendingDriverRequests: 0,
  });

  const headerAnim = useRef(new Animated.Value(0)).current;
  const driverDocs = useRef<RawDoc[]>([]);
  const linkedDriverIds = useRef<Set<string>>(new Set());
  const fetchedCompanies = useRef<Set<string>>(new Set());
  const bookingPriceCache = useRef<Record<string, number>>({});
  const profitSeq = useRef(0);

  // â”€â”€ Owner name / email (truckowners collection) â”€â”€
  useEffect(() => {
    if (!user) {
      setOwnerName('Guest Owner');
      setOwnerEmail('');
      return;
    }
    setOwnerEmail(user.email || '');
    setOwnerName(user.displayName || user.email?.split('@')[0] || '');

    (async () => {
      const d = await getFirstDoc([OWNERS_COL, 'users'], user.uid);
      const name = d?.name || d?.owner_name || d?.companyName;
      if (name) setOwnerName(name);
    })();
  }, [uid]);

  // Drivers linked to me: owner field on the driver doc, accepted hiring requests, or trips I assigned
  const recomputeDrivers = () => {
  const insets = useSafeAreaInsets();
    if (!uid) return;
    let total = 0;
    let available = 0;
    driverDocs.current.forEach(({ id, data }) => {
      const owner = data.owner_id || data.ownerId;
      const linked =
        owner === uid ||
        linkedDriverIds.current.has(id) ||
        (!!data.uid && linkedDriverIds.current.has(String(data.uid)));
      if (linked) {
        total++;
        if (data.status === 'available') available++;
      }
    });
    setStats(prev => ({ ...prev, totalDrivers: total, availableDrivers: available }));
  };

  // â”€â”€ Realtime listeners â”€â”€
  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }

    const unsubs: (() => void)[] = [];
    const warn = (name: string) => (err: any) => console.warn(`${name} listener:`, err?.code || err);

    // Trucks
    unsubs.push(
      firestore().collection('trucks').where('owner_id', '==', uid)
        .onSnapshot(snap => setStats(prev => ({ ...prev, totalTrucks: snap.size })), warn('trucks')),
    );

    // Accepted hiring requests (one-time) â†’ linked drivers
    firestore()
      .collection('driver_hiring_requests')
      .where('ownerId', '==', uid)
      .where('status', '==', 'accepted')
      .get()
      .then(s => {
        s.forEach(r => {
          const id = (r.data() as any).driverId;
          if (id) linkedDriverIds.current.add(String(id));
        });
        recomputeDrivers();
      })
      .catch(() => {});

    // Drivers
    unsubs.push(
      firestore().collection('drivers').onSnapshot(snap => {
        driverDocs.current = snap.docs.map(d => ({ id: d.id, data: d.data() || {} }));
        recomputeDrivers();
      }, warn('drivers')),
    );

    // My trips: active count, linked drivers, completed trips for profit (one listener, correct owner_id field)
    unsubs.push(
      firestore().collection('trips').where('owner_id', '==', uid).onSnapshot(snap => {
        const docs = snap.docs.map(d => ({ id: d.id, data: d.data() || {} }));
        const ACTIVE = ['confirmed', 'in-progress', 'picked-up', 'paused'];

        docs.forEach(t => {
          if (t.data.driver_id) linkedDriverIds.current.add(String(t.data.driver_id));
        });
        recomputeDrivers();

        setStats(prev => ({ ...prev, activeTrips: docs.filter(t => ACTIVE.includes(t.data.status)).length }));
        setCompletedTrips(docs.filter(t => t.data.status === 'completed' || t.data.status === 'rated'));
      }, warn('trips')),
    );

    // My offers: pending count + bookings I already offered on
    unsubs.push(
      firestore().collection('offers').where('owner_id', '==', uid).onSnapshot(snap => {
        const ids = new Set<string>();
        let pending = 0;
        snap.docs.forEach(d => {
          const o: any = d.data() || {};
          if (o.status === 'pending') pending++;
          if (o.booking_id && HIDE_IF_MY_OFFER_STATUS.includes(o.status || 'pending')) ids.add(o.booking_id);
        });
        setOfferedIds(ids);
        setStats(prev => ({ ...prev, pendingOffers: pending }));
      }, warn('offers')),
    );

    // Pending driver requests
    unsubs.push(
      firestore().collection('driver_hiring_requests')
        .where('ownerId', '==', uid)
        .where('status', '==', 'pending')
        .onSnapshot(snap => setStats(prev => ({ ...prev, pendingDriverRequests: snap.size })), warn('requests')),
    );

    // Bookings: NO orderBy (it needed a composite index and the field is created_at, which caused the error popup)
    unsubs.push(
      firestore().collection('bookings').onSnapshot(
        snap => {
          setBookingDocs(snap.docs.map(d => ({ id: d.id, data: d.data() || {} })));
          setLoading(false);
          setRefreshing(false);
        },
        err => {
          console.warn('bookings listener:', err?.code || err);
          setLoading(false);
          setRefreshing(false);
        },
      ),
    );

    return () => unsubs.forEach(u => u());
  }, [uid]);

  // Recompute profit again whenever this screen gets focus (expenses may have been added meanwhile)
  useFocusEffect(
    useCallback(() => {
      setProfitTick(t => t + 1);
    }, []),
  );

  // â”€â”€ Profit (same rules as the Earnings screen) â”€â”€
  useEffect(() => {
    if (!uid) return;
    const mySeq = ++profitSeq.current;

    (async () => {
      const now = new Date();
      let total = 0;
      let monthly = 0;

      for (const { id, data } of completedTrips) {
        const ownerAssigned = data.trip_type === 'owner-assigned';

        const driverPayment = Number(
          data.driver_payment ?? (ownerAssigned ? data.agreed_price ?? data.price : 0),
        ) || 0;

        let bookingPrice = Number(data.booking_price ?? data.booking_amount) || 0;
        if (!bookingPrice) {
          if (ownerAssigned && data.booking_id) {
            if (bookingPriceCache.current[data.booking_id] === undefined) {
              const b = await getFirstDoc(['bookings'], data.booking_id);
              bookingPriceCache.current[data.booking_id] =
                Number(b?.confirmed_price ?? b?.budget ?? b?.budgetMin) || 0;
            }
            bookingPrice = bookingPriceCache.current[data.booking_id];
          } else {
            bookingPrice = Number(data.price) || 0;
          }
        }

        // expenses stored with tripId or trip_id (never counted twice)
        const seen = new Set<string>();
        let expenses = 0;
        for (const field of ['tripId', 'trip_id']) {
          try {
            const s = await firestore().collection('expenses').where(field, '==', id).get();
            s.docs.forEach(e => {
              if (seen.has(e.id)) return;
              seen.add(e.id);
              expenses += Number((e.data() as any).amount) || 0;
            });
          } catch {}
        }

        const profit = bookingPrice - driverPayment - expenses;
        total += profit;

        const completedAt = toDate(data.completed_at) || toDate(data.completedAt) || toDate(data.created_at);
        if (completedAt && completedAt.getMonth() === now.getMonth() && completedAt.getFullYear() === now.getFullYear()) {
          monthly += profit;
        }
      }

      if (mySeq === profitSeq.current) {
        setStats(prev => ({ ...prev, totalProfit: total, monthlyProfit: monthly }));
      }
    })();
  }, [uid, completedTrips, profitTick]);

  // â”€â”€ Bookings available for me (same rules as the Available Bookings screen) â”€â”€
  const visibleBookings = useMemo(() => {
    return bookingDocs
      .filter(b => !CLOSED_STATUSES.includes(String(b.data.status || 'active').toLowerCase()))
      .filter(b => !offeredIds.has(b.id))
      .sort(
        (a, b) =>
          toMillis(b.data.created_at || b.data.createdAt) - toMillis(a.data.created_at || a.data.createdAt),
      );
  }, [bookingDocs, offeredIds]);

  const recentSlice = useMemo(() => visibleBookings.slice(0, RECENT_LIMIT), [visibleBookings]);

  // â”€â”€ Company names of the recent bookings (companyOwners first, users as fallback; cached) â”€â”€
  useEffect(() => {
    recentSlice.forEach(({ data }) => {
      const companyId = data.company_id || data.companyId;
      if (!companyId || companyNames[companyId] || fetchedCompanies.current.has(companyId)) return;
      fetchedCompanies.current.add(companyId);
      getFirstDoc(['companyOwners', 'users'], companyId).then(c => {
        const name = c?.companyName || c?.name;
        if (name) setCompanyNames(prev => ({ ...prev, [companyId]: name }));
      });
    });
  }, [recentSlice, companyNames]);

  const recentBookings: Booking[] = recentSlice.map(({ id, data }) => {
    const companyId = data.company_id || data.companyId;
    return {
      id,
      pickup_location: data.pickup_location || data.pickupLocation || 'Not specified',
      dropoff_location: data.dropoff_location || data.dropoffLocation || 'Not specified',
      pickup_date: data.pickup_date || data.pickupDate,
      goods_type: data.goods_type || data.goodsType || 'General',
      budget: data.budget || data.budgetMin,
      company_name:
        (companyId && companyNames[companyId]) || data.company_name || data.contact_person || 'Company',
    };
  });

  useEffect(() => {
    const anim = Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, []);

  // Data is realtime, so pull-to-refresh only re-runs the profit calculation
  const onRefresh = () => {
  const insets = useSafeAreaInsets();
    setRefreshing(true);
    setProfitTick(t => t + 1);
    setTimeout(() => setRefreshing(false), 700);
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator color={C.accent} size="large" />
        <Text style={{ color: C.textSub, marginTop: 10, fontSize: 13 }}>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <Animated.View style={[styles.hdr, { paddingTop: insets.top + 16,
        opacity: headerAnim,
        transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }],
      }]}>
        <View style={{ flex: 1 }}>
          <PortalChip />
          <Text style={styles.greet}>Welcome back,</Text>
          <Text style={styles.uname}>{ownerName || 'Owner'}</Text>
          <View style={styles.emailRow}>
            <Feather name="mail" size={10} color={C.textMuted} />
            <Text style={styles.emailTxt}>{ownerEmail}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons name="notifications-outline" size={20} color={C.textSub} />
          <View style={[styles.bellDot, { backgroundColor: C.accent, borderColor: C.bg }]} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100, paddingTop: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.accent} />}
      >
        <HeroBanner />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollStatsRow}>
          <StatCard icon="truck" value={stats.totalTrucks} label="My Trucks" color={C.accent} index={0} />
          <StatCard icon="file-document-outline" value={visibleBookings.length} label="Available Bookings" color={C.yellow} index={1} />
          <StatCard icon="package-variant" value={stats.activeTrips} label="Active Trips" color={C.green} index={2} />
          <StatCard icon="currency-usd" value={`${Math.round(stats.monthlyProfit / 1000)}K`} label="Profit (Month)" color={C.blue} index={3} />
        </ScrollView>

        <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
          <ProfitCard
            totalProfit={stats.totalProfit}
            availableDrivers={stats.availableDrivers}
            totalDrivers={stats.totalDrivers}
          />
        </View>

        <View style={styles.sec}>
          <SectionHeader title="QUICK ACTIONS" action="" onAction={() => {}} accentColor={C.cyan} />
          <View style={styles.quickGrid}>
            <QuickActionTile
              icon="file-document-outline"
              label="Available Bookings"
              color={C.yellow}
              index={0}
              onPress={() => navigation.navigate('AvailableBookings')}
            />
            <QuickActionTile
              icon="trending-up"
              label="Return Loads"
              color={C.accent}
              index={1}
              onPress={() => navigation.navigate('ReturnLoads')}
            />
            <QuickActionTile
              icon="truck"
              label="My Trucks"
              color={C.blue}
              index={2}
              onPress={() => navigation.navigate('MyTrucks')}
            />
            <QuickActionTile
              icon="account-group"
              label="My Drivers"
              color={C.green}
              index={3}
              onPress={() => navigation.navigate('MyDrivers')}
            />
          </View>

          <WideActionButton
            icon="clipboard-list-outline"
            label="My Offers"
            color={C.accent2}
            badgeCount={stats.pendingOffers}
            badgeText="Pending"
            onPress={() => navigation.navigate('MyOffers')}
          />
          <WideActionButton
            icon="account-plus-outline"
            label="Driver Requests"
            color={C.green}
            badgeCount={stats.pendingDriverRequests}
            badgeText="New"
            onPress={() => navigation.navigate('DriverRequests')}
          />
          <WideActionButton
            icon="cash-multiple"
            label="Earnings"
            color={C.yellow}
            onPress={() => navigation.navigate('OwnerEarnings')}
          />
        </View>

        <View style={[styles.sec, { paddingBottom: 20 }]}>
          <SectionHeader
            title="RECENT AVAILABLE BOOKINGS"
            action="View All â†’"
            onAction={() => navigation.navigate('AvailableBookings')}
            accentColor={C.yellow}
          />
          {recentBookings.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="file-document-outline" size={48} color={C.textMuted} />
              <Text style={styles.emptyStateText}>No available bookings at the moment</Text>
            </View>
          ) : (
            recentBookings.map((item, i) => (
              <BookingCard
                key={item.id}
                item={item}
                index={i}
                onPress={() => navigation.navigate('SendOfferCompany', { bookingId: item.id })}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default OwnerDashboard;

