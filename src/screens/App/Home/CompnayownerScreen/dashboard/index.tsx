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
  Alert,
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
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles from './styles';

const OWNERS_COL = 'truckowners';

// Development only: if this company account has no bookings yet, show the latest bookings from Firestore
// so the dashboard can be tested. Release builds never do this.
const DEV_SHOW_ALL_IF_EMPTY = true;
// How many recent bookings each dashboard section shows
const RECENT_LIMIT = 3;

// âœ… Theme Colors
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
  neonPurple: '#6BBEE0',
  red: '#EF4444',
  yellow: '#FBBF24',
  star: '#FBBF24',
  muted: '#2E4D66',
  blue: '#3B82F6',
};

interface Shipment {
  id: string;
  from: string;
  to: string;
  sub: string;
  status: 'live' | 'done';
  offers: number;
  bookingId: string;
  tripId?: string;
  tripStatus?: string;
  goods_type?: string;
  weight?: number;
  pickup_date?: any;
  confirmed_price?: number;
  owner_name?: string;
  truck_number?: string;
  driver_name?: string;
  isRated?: boolean;
  company_rating?: number;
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

const toMillis = (v: any): number => {
  if (!v) return 0;
  if (typeof v.toMillis === 'function') return v.toMillis();
  if (typeof v.toDate === 'function') return v.toDate().getTime();
  const d = new Date(v);
  return isNaN(d.getTime()) ? 0 : d.getTime();
};

// Different screens write different status words for "posted, waiting for offers"
const normalizeStatus = (raw: any): string => {
  const s = String(raw || 'active').toLowerCase();
  if (['pending', 'open', 'posted', 'available'].includes(s)) return 'active';
  if (s === 'canceled') return 'cancelled';
  return s;
};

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
        Animated.timing(pulseAnim, { toValue: 1,   duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[
      styles.chip,
      {
        transform: [{ translateY: floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }],
      }
    ]}>
      <Animated.View style={[styles.chipDot, { backgroundColor: C.accent, opacity: pulseAnim }]} />
      <Text style={styles.chipText}>ðŸ¢ COMPANY OWNER PORTAL</Text>
    </Animated.View>
  );
};

const HeroBanner: React.FC = () => {
  const insets = useSafeAreaInsets();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);

  const quotes = [
    { text: "Your Fleet, Our Priority", subtext: "Manage all your trucks efficiently" },
    { text: "Maximize Profits",         subtext: "Track shipments & reduce costs"   },
    { text: "Grow Your Business",       subtext: "Connect with trusted drivers"     },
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
        <View style={[styles.rotatingGlow]} />
        <View style={styles.heroContent}>
          <View style={styles.heroBadge}>
            <View style={styles.heroBadgeDot} />
            <Text style={styles.heroBadgeText}>âœ¨ COMPANY DASHBOARD</Text>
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

const PostCTA: React.FC<{ onPress: () => void }> = ({ onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const anim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: 320, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
      marginHorizontal: 16, marginTop: 12, marginBottom: 8,
    }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1,    useNativeDriver: true }).start()}
        onPress={onPress}
      >
        <Animated.View style={[styles.cta, { transform: [{ scale }] }]}>
          <View style={styles.ctaLeft}>
            <LinearGradient
              colors={['rgba(77,217,255,0.25)', 'rgba(77,217,255,0.10)']}
              style={styles.ctaIconBox}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <Feather name="plus" size={20} color={C.accent} />
            </LinearGradient>
            <View>
              <Text style={styles.ctaTitle}>Post New Booking</Text>
              <Text style={styles.ctaSub}>Find truck owners instantly</Text>
            </View>
          </View>
          <Feather name="arrow-right" size={18} color={C.accent} />
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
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
    <TouchableOpacity onPress={onAction} style={[styles.actionBtn, { borderColor: accentColor + '50' }]}>
      <Text style={[styles.secAction, { color: accentColor }]}>{action}</Text>
    </TouchableOpacity>
  </View>
);

const BookingCard: React.FC<{ item: Shipment; onPress: () => void; index: number }> = ({ item, onPress, index }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const anim  = useRef(new Animated.Value(0)).current;
  const isDone       = item.status === 'done';
  const isInProgress = item.tripStatus === 'in-progress' || item.tripStatus === 'picked-up' || item.tripStatus === 'on-the-way' || item.tripStatus === 'on the way';
  const isCompleted  = item.tripStatus === 'completed';

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: Math.min(index, 6) * 80 + 400, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, []);

  const cardColor = isInProgress ? C.accent : (isCompleted ? C.green : (isDone ? C.green : C.accent));

  const getStatusLabel = () => {
  const insets = useSafeAreaInsets();
    if (isInProgress && (item.tripStatus === 'picked-up' || item.tripStatus === 'picked up')) return 'ðŸ“¦ GOODS PICKED UP';
    if (isInProgress) return 'ðŸšš ON THE WAY';
    if (isCompleted || isDone) {
      if (item.isRated) return 'â­ RATED';
      return 'â­ RATE NOW';
    }
    if (item.tripId) return 'âœ… CONFIRMED';
    if (item.offers > 0) return `ðŸ’° ${item.offers} OFFER${item.offers !== 1 ? 'S' : ''}`;
    return 'â³ AWAITING OFFERS';
  };

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
    }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1,    useNativeDriver: true }).start()}
        onPress={onPress}
      >
        <Animated.View style={[styles.bCard, { transform: [{ scale }], borderLeftColor: cardColor }]}>
          <LinearGradient colors={[cardColor + '18', 'transparent']} style={styles.bCardGlow} />

          <LinearGradient
            colors={[cardColor + '30', cardColor + '10']}
            style={styles.bCardIco}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            {isInProgress ? (
              <MaterialCommunityIcons name="truck-fast" size={18} color={cardColor} />
            ) : (isCompleted || isDone) ? (
              <MaterialCommunityIcons name="check-circle-outline" size={18} color={cardColor} />
            ) : (
              <Feather name="truck" size={18} color={cardColor} />
            )}
          </LinearGradient>

          <View style={styles.bCardBody}>
            <Text style={styles.bCardRoute} numberOfLines={2}>{item.from} â†’ {item.to}</Text>
            <Text style={styles.bCardSub}>{item.sub}</Text>
            {!!item.confirmed_price && (
              <View style={styles.bCardPriceRow}>
                <Ionicons name="cash-outline" size={12} color={C.green} />
                <Text style={styles.bCardPrice}>PKR {item.confirmed_price.toLocaleString()}</Text>
              </View>
            )}
            {!!item.owner_name && (
              <View style={styles.bCardOwnerRow}>
                <Ionicons name="business-outline" size={10} color={C.textMuted} />
                <Text style={styles.bCardOwner}>{item.owner_name}</Text>
                {!!item.truck_number && <Text style={styles.bCardTruck}> | ðŸš› {item.truck_number}</Text>}
              </View>
            )}
            {!!item.driver_name && (
              <View style={styles.bCardDriverRow}>
                <Ionicons name="person-outline" size={10} color={C.textMuted} />
                <Text style={styles.bCardDriver}>Driver: {item.driver_name}</Text>
              </View>
            )}
          </View>

          <View style={styles.bCardRight}>
            <View style={[styles.badge, { backgroundColor: cardColor + '18', borderColor: cardColor + '40' }]}>
              <Text style={[styles.badgeTxt, { color: cardColor }]}>{getStatusLabel()}</Text>
            </View>
            {isInProgress && (
              <View style={[styles.badge, { backgroundColor: C.accent + '18', borderColor: C.accent + '40', marginTop: 4 }]}>
                <Text style={[styles.badgeTxt, { color: C.accent }]}>ðŸ“ LIVE</Text>
              </View>
            )}
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ==================== MAIN DASHBOARD ====================

interface RawBooking { id: string; data: any }

const CompanyDashboard: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const user = auth().currentUser;
  const userId = user?.uid;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');

  // Realtime sources
  const [companyIds, setCompanyIds] = useState<string[]>([]);
  const [rawBookings, setRawBookings] = useState<RawBooking[]>([]);
  const [tripsById, setTripsById] = useState<Record<string, any>>({});
  const [offersCount, setOffersCount] = useState<Record<string, number>>({});
  const [ownerNames, setOwnerNames] = useState<Record<string, string>>({});
  const [devAll, setDevAll] = useState(false);

  const fetchedTrips = useRef<Set<string>>(new Set());
  const fetchedOwners = useRef<Set<string>>(new Set());

  const headerAnim = useRef(new Animated.Value(0)).current;

  // â”€â”€ Header info â”€â”€
  useEffect(() => {
    if (!user) {
      setUserName('Guest');
      setUserEmail('');
      return;
    }
    setUserName(user.displayName || user.email?.split('@')[0] || 'User');
    setUserEmail(user.email || '');

    // Prefer the company name from companyOwners
    (async () => {
      const d = await getFirstDoc(['companyOwners'], user.uid);
      const name = d?.companyName || d?.name;
      if (name) setUserName(name);
    })();
  }, [userId]);

  // â”€â”€ 1) Which ids can identify this company in bookings/trips â”€â”€
  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const ids = new Set<string>([userId]);
      try {
        const byUid = await firestore().collection('companyOwners').where('uid', '==', userId).get();
        byUid.forEach(d => ids.add(d.id));
      } catch {}
      if (!cancelled) setCompanyIds(Array.from(ids).slice(0, 10)); // Firestore `in` allows max 10
    })();
    return () => { cancelled = true; };
  }, [userId]);

  // â”€â”€ 2) Realtime bookings + trips â”€â”€
  useEffect(() => {
    if (companyIds.length === 0) return;

    const raw: { snake: any[]; camel: any[] } = { snake: [], camel: [] };
    const unsubs: (() => void)[] = [];

    const onError = (error: any) => {
      console.error('Realtime listener error:', error);
      setLoading(false);
      setRefreshing(false);
    };

    const publish = () => {
  const insets = useSafeAreaInsets();
      const map = new Map<string, any>();
      [...raw.snake, ...raw.camel].forEach(d => map.set(d.id, d));
      const list = Array.from(map.values()).map(d => ({ id: d.id, data: d.data() || {} }));

      if (list.length === 0 && DEV_SHOW_ALL_IF_EMPTY && __DEV__) {
        setDevAll(true); // the "all bookings" listener below fills the list
      } else {
        setDevAll(false);
        setRawBookings(list);
      }
      setLoading(false);
      setRefreshing(false);
    };

    unsubs.push(
      firestore().collection('bookings').where('company_id', 'in', companyIds)
        .onSnapshot(snap => { raw.snake = snap.docs; publish(); }, onError),
    );
    unsubs.push(
      firestore().collection('bookings').where('companyId', 'in', companyIds)
        .onSnapshot(snap => { raw.camel = snap.docs; publish(); }, onError),
    );

    // Trips of this company (status changes like on-the-way / completed arrive live)
    unsubs.push(
      firestore().collection('trips').where('company_id', 'in', companyIds)
        .onSnapshot(snap => {
          const next: Record<string, any> = {};
          snap.docs.forEach(d => { next[d.id] = d.data() || {}; });
          setTripsById(prev => ({ ...prev, ...next }));
        }, err => console.warn('trips listener:', err)),
    );

    return () => unsubs.forEach(u => u());
  }, [companyIds]);

  // â”€â”€ 2b) Development fallback: latest bookings of everyone, when this account has none â”€â”€
  useEffect(() => {
    if (!devAll) return;
    const unsub = firestore().collection('bookings').onSnapshot(
      snap => {
        setRawBookings(snap.docs.map(d => ({ id: d.id, data: d.data() || {} })));
        setLoading(false);
      },
      err => console.warn('dev bookings listener:', err),
    );
    return () => unsub();
  }, [devAll]);

  // â”€â”€ 3) Trips referenced by a booking but not returned by the listener (fetched once) â”€â”€
  useEffect(() => {
    rawBookings.forEach(({ data }) => {
      const tripId = data.trip_id || data.tripId;
      if (!tripId || tripsById[tripId] || fetchedTrips.current.has(tripId)) return;
      fetchedTrips.current.add(tripId);
      getFirstDoc(['trips'], tripId).then(t => {
        if (t) setTripsById(prev => ({ ...prev, [tripId]: t }));
      });
    });
  }, [rawBookings, tripsById]);

  // â”€â”€ 4) Realtime pending-offers count for active bookings â”€â”€
  const activeIdsKey = useMemo(
    () =>
      rawBookings
        .filter(b => normalizeStatus(b.data.status) === 'active')
        .map(b => b.id)
        .sort()
        .join(','),
    [rawBookings],
  );

  useEffect(() => {
    const ids = activeIdsKey ? activeIdsKey.split(',') : [];
    if (ids.length === 0) {
      setOffersCount({});
      return;
    }

    const chunkCounts: Record<number, Record<string, number>> = {};
    const unsubs: (() => void)[] = [];

    for (let i = 0; i < ids.length; i += 10) {
      const key = i / 10;
      chunkCounts[key] = {};
      unsubs.push(
        firestore().collection('offers').where('booking_id', 'in', ids.slice(i, i + 10))
          .onSnapshot(snap => {
            const counts: Record<string, number> = {};
            snap.docs.forEach(d => {
              const o: any = d.data();
              if (o.status === 'pending' && o.booking_id) {
                counts[o.booking_id] = (counts[o.booking_id] || 0) + 1;
              }
            });
            chunkCounts[key] = counts;
            const merged: Record<string, number> = {};
            Object.values(chunkCounts).forEach(c => Object.assign(merged, c));
            setOffersCount(merged);
          }, err => console.warn('offers listener:', err)),
      );
    }

    return () => unsubs.forEach(u => u());
  }, [activeIdsKey]);

  // â”€â”€ 5) Truck owner names for confirmed bookings (cached) â”€â”€
  useEffect(() => {
    rawBookings.forEach(({ id, data }) => {
      const tripId = data.trip_id || data.tripId;
      const trip = tripId ? tripsById[tripId] : undefined;
      if (ownerNames[id] || fetchedOwners.current.has(id)) return;
      if (!trip && !data.confirmed_offer_id) return;

      fetchedOwners.current.add(id);
      (async () => {
        let ownerId: string | undefined = trip?.owner_id;
        let name = '';
        if (!ownerId && data.confirmed_offer_id) {
          const offer = await getFirstDoc(['offers'], data.confirmed_offer_id);
          ownerId = offer?.owner_id;
          name = offer?.owner_name || '';
        }
        if (!name && ownerId) {
          const o = await getFirstDoc([OWNERS_COL, 'users'], ownerId);
          name = o?.companyName || o?.name || o?.owner_name || '';
        }
        if (name) setOwnerNames(prev => ({ ...prev, [id]: name }));
      })();
    });
  }, [rawBookings, tripsById]);

  // â”€â”€ Derived shipment lists (always in sync with the realtime sources) â”€â”€
  const { activeShipments, completedShipments } = useMemo(() => {
    const active: Shipment[] = [];
    const done: Shipment[] = [];

    const sorted = [...rawBookings].sort(
      (a, b) =>
        toMillis(b.data.created_at || b.data.createdAt) - toMillis(a.data.created_at || a.data.createdAt),
    );

    sorted.forEach(({ id, data }) => {
      const status = normalizeStatus(data.status);
      if (status === 'cancelled') return; // cancelled bookings are listed in My Bookings

      const tripId: string | undefined = data.trip_id || data.tripId || undefined;
      const trip = tripId ? tripsById[tripId] : undefined;
      const tripStatus: string | undefined = trip?.status;
      const isCompleted = status === 'completed' || tripStatus === 'completed';

      const pickup = data.pickup_location || data.pickupLocation || 'Pickup Location';
      const dropoff = data.dropoff_location || data.dropoffLocation || 'Dropoff Location';
      const goods = data.goods_type || data.goodsType;

      const shipment: Shipment = {
        id,
        bookingId: id,
        tripId,
        from: pickup,
        to: dropoff,
        sub: `${goods || 'Goods'} Â· ${data.weight || 0} tons`,
        status: isCompleted ? 'done' : 'live',
        offers: status === 'active' ? offersCount[id] || 0 : 0,
        tripStatus,
        goods_type: goods,
        weight: data.weight,
        pickup_date: data.pickup_date || data.pickupDate,
        confirmed_price: data.confirmed_price || data.confirmedPrice || trip?.price || undefined,
        owner_name: ownerNames[id],
        truck_number: trip?.truck_number,
        driver_name: trip?.driver_name,
        isRated: !!data.company_rating || !!trip?.company_rating,
        company_rating: data.company_rating || trip?.company_rating,
      };

      (isCompleted ? done : active).push(shipment);
    });

    done.sort((a, b) => toMillis(b.pickup_date) - toMillis(a.pickup_date));

    return { activeShipments: active, completedShipments: done };
  }, [rawBookings, tripsById, offersCount, ownerNames]);

  const stats = {
    totalBookings: activeShipments.length + completedShipments.length,
    activeBookings: activeShipments.length,
    completedBookings: completedShipments.length,
  };

  useEffect(() => {
    const anim = Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, []);

  // Data is realtime, so pull-to-refresh is just a visual reset
  const onRefresh = () => {
  const insets = useSafeAreaInsets();
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const handleBookingPress = (booking: Shipment) => {
    if (!booking.bookingId) {
      Alert.alert('Error', 'Invalid booking ID');
      return;
    }

    // Trip on the road â†’ live trip screen
    if (
      booking.tripId &&
      (booking.tripStatus === 'in-progress' || booking.tripStatus === 'on-the-way' || booking.tripStatus === 'picked-up')
    ) {
      navigation.navigate('TripDetails', { tripId: booking.tripId, bookingId: booking.bookingId });
      return;
    }

    // Finished trip â†’ rate it
    if (booking.status === 'done') {
      if (booking.isRated) {
        Alert.alert('Already Rated', 'You have already rated this trip.', [{ text: 'OK' }]);
        return;
      }
      navigation.navigate('RateTrip', { tripId: booking.tripId || booking.bookingId });
      return;
    }

    // Everything else (awaiting offers / confirmed) â†’ booking details
    navigation.navigate('BookingDetails', { bookingId: booking.bookingId, id: booking.bookingId });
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
          <Text style={styles.uname}>{userName || 'User'}</Text>
          <View style={styles.emailRow}>
            <Feather name="mail" size={10} color={C.textMuted} />
            <Text style={styles.emailTxt}>{userEmail}</Text>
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

        <View style={styles.statsContainer}>
          {[
            { icon: 'truck-fast', value: stats.activeBookings, label: 'Active Bookings', color: C.accent },
            { icon: 'check-circle', value: stats.completedBookings, label: 'Completed', color: C.green },
            { icon: 'clipboard-list', value: stats.totalBookings, label: 'Total Bookings', color: C.cyan },
          ].map((s, i) => (
            <View key={i} style={styles.statCard}>
              <LinearGradient colors={[s.color + '20', s.color + '08']} style={styles.statCardInner}>
                <MaterialCommunityIcons name={s.icon} size={24} color={s.color} />
                <Text style={styles.statNumber}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </LinearGradient>
            </View>
          ))}
        </View>

        <PostCTA onPress={() => navigation.navigate('PostBooking')} />

        <View style={styles.sec}>
          <SectionHeader title="ACTIVE SHIPMENTS" action="View All â†’" onAction={() => navigation.navigate('MyBookings')} accentColor={C.cyan} />
          {activeShipments.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="truck-off" size={48} color={C.textMuted} />
              <Text style={styles.emptyStateText}>No active shipments</Text>
              <TouchableOpacity onPress={() => navigation.navigate('PostBooking')}>
                <Text style={styles.emptyStateLink}>Post a booking â†’</Text>
              </TouchableOpacity>
            </View>
          ) : (
            activeShipments.slice(0, RECENT_LIMIT).map((item, i) => (
              <BookingCard key={item.id} item={item} index={i} onPress={() => handleBookingPress(item)} />
            ))
          )}
        </View>

        <View style={[styles.sec, { paddingBottom: 20 }]}>
          <SectionHeader title="RECENTLY COMPLETED" action="History â†’" onAction={() => navigation.navigate('MyBookings')} accentColor={C.green} />
          {completedShipments.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="check-circle-outline" size={48} color={C.textMuted} />
              <Text style={styles.emptyStateText}>No completed shipments yet</Text>
            </View>
          ) : (
            completedShipments.slice(0, RECENT_LIMIT).map((item, i) => (
              <BookingCard key={item.id} item={item} index={i + Math.min(activeShipments.length, RECENT_LIMIT)} onPress={() => handleBookingPress(item)} />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default CompanyDashboard;

