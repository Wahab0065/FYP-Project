// screens/company/MyBookings.tsx
import React, { useState, useEffect, useRef } from 'react';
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
  RefreshControl,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles from './style';

// Theme Colors (Matching Dashboard)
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

const OWNERS_COL = 'truckowners';

// Development only: if this account has no bookings, show ALL bookings from Firestore so the UI can be tested.
// Release builds never do this (company must only see its own bookings).
const DEV_SHOW_ALL_IF_EMPTY = true;

interface Booking {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: any;
  goods_type: string;
  weight: number;
  status: string;
  offers_count: number;
  trip_id?: string | null;
  trip_status?: string | null;
  confirmed_price?: number;
  owner_name?: string | null;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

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

// ─── Pulse Dot Component ──────────────────────────────────────────────────────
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

// ─── Animated Status Badge ────────────────────────────────────────────────────
const AnimatedStatusBadge: React.FC<{ status: string; offersCount: number; tripStatus?: string | null }> = ({
  status,
  offersCount,
  tripStatus,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if ((status === 'active' && offersCount > 0) || tripStatus === 'in-progress' || tripStatus === 'picked-up') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [status, offersCount, tripStatus]);

  const getConfig = () => {
    if (tripStatus === 'in-progress') {
      return { bg: `${C.orange}1A`, text: C.orange, label: '🚚 ON THE WAY' };
    }
    if (tripStatus === 'picked-up') {
      return { bg: `${C.green}1A`, text: C.green, label: '📦 GOODS PICKED UP' };
    }
    if (status === 'cancelled') {
      return { bg: `${C.red}1A`, text: C.red, label: 'CANCELLED' };
    }
    if (status === 'in-progress') {
      return { bg: `${C.orange}1A`, text: C.orange, label: 'DRIVER ASSIGNED' };
    }
    if (status === 'confirmed') {
      return { bg: `${C.neonGreen}1A`, text: C.neonGreen, label: 'CONFIRMED' };
    }
    if (status === 'completed') {
      return { bg: `${C.accent}1A`, text: C.accent, label: 'COMPLETED' };
    }
    if (status === 'active') {
      if (offersCount > 0) {
        return { bg: `${C.orange}1A`, text: C.orange, label: `${offersCount} OFFER${offersCount !== 1 ? 'S' : ''}` };
      }
      return { bg: `${C.textMuted}1A`, text: C.textSecondary, label: 'AWAITING OFFERS' };
    }
    return { bg: `${C.textMuted}1A`, text: C.textSecondary, label: status.toUpperCase() };
  };

  const config = getConfig();

  return (
    <Animated.View
      style={[
        styles.statusBadge,
        {
          backgroundColor: config.bg,
          transform: [{ scale: pulseAnim }],
        },
      ]}
    >
      <Text style={[styles.statusText, { color: config.text }]}>{config.label}</Text>
    </Animated.View>
  );
};

// ─── Booking Card Component ───────────────────────────────────────────────────
const BookingCard: React.FC<{
  booking: Booking;
  onPress: () => void;
  index: number;
}> = ({ booking, onPress, index }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 400, delay: index * 100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 400, delay: index * 100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const formatDate = (date: any) => {
    if (!date) return 'Date not set';
    if (date.toDate) {
      return date.toDate().toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
    return new Date(date).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getShortLocation = (location: string) => {
    if (!location) return 'Location';
    if (location.length > 25) {
      return location.substring(0, 22) + '...';
    }
    return location;
  };

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.bookingCard}>
        {/* Pickup and Dropoff Locations */}
        <View style={styles.locationRow}>
          <View style={styles.locationItem}>
            <View style={[styles.locationDotPickup, { backgroundColor: `${C.neonGreen}1A` }]}>
              <Ionicons name="location-outline" size={14} color={C.neonGreen} />
            </View>
            <Text style={styles.locationText} numberOfLines={1}>
              {getShortLocation(booking.pickup_location)}
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={14} color={C.textMuted} />
          <View style={styles.locationItem}>
            <View style={[styles.locationDotDropoff, { backgroundColor: `${C.purple}1A` }]}>
              <Ionicons name="flag-outline" size={14} color={C.purple} />
            </View>
            <Text style={styles.locationText} numberOfLines={1}>
              {getShortLocation(booking.dropoff_location)}
            </Text>
          </View>
        </View>

        {/* Booking Details */}
        <View style={styles.cardDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={14} color={C.textMuted} />
            <Text style={styles.detailText}>Pickup: {formatDate(booking.pickup_date)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cube-outline" size={14} color={C.textMuted} />
            <Text style={styles.detailText}>{booking.goods_type}, {booking.weight} tons</Text>
          </View>
          {!!booking.confirmed_price && (
            <View style={styles.detailRow}>
              <Ionicons name="cash-outline" size={14} color={C.green} />
              <Text style={[styles.detailText, { color: C.green, fontWeight: '600' }]}>
                PKR {booking.confirmed_price.toLocaleString()}
              </Text>
            </View>
          )}
          {!!booking.owner_name && (
            <View style={styles.detailRow}>
              <Ionicons name="person-outline" size={14} color={C.textMuted} />
              <Text style={styles.detailText}>{booking.owner_name}</Text>
            </View>
          )}
        </View>

        {/* Status Badge */}
        <View style={styles.cardFooter}>
          <AnimatedStatusBadge
            status={booking.status}
            offersCount={booking.offers_count}
            tripStatus={booking.trip_status}
          />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Tab Button Component ─────────────────────────────────────────────────────
const TabButton: React.FC<{
  id: string;
  label: string;
  count: number;
  active: boolean;
  onPress: () => void;
}> = ({ label, count, active, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.95, tension: 200, friction: 10, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], marginRight: 8 }}>
      <TouchableOpacity
        style={[styles.tabButton, active && styles.tabButtonActive]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.8}
      >
        <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
        {count > 0 && (
          <View style={[styles.tabCount, active && styles.tabCountActive]}>
            <Text style={[styles.tabCountText, active && styles.tabCountTextActive]}>{count}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const isLive = (b: Booking) =>
  b.status === 'in-progress' || b.trip_status === 'in-progress' || b.trip_status === 'picked-up';

export default function MyBookings() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const userId = auth().currentUser?.uid;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [debugLines, setDebugLines] = useState<string[]>([]);
  const [showingAll, setShowingAll] = useState(false);

  // Raw docs from the two listeners (company_id / companyId) + build sequence
  const rawDocs = useRef<{ snake: any[]; camel: any[] }>({ snake: [], camel: [] });
  const buildSeq = useRef(0);

  // Entrance animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const contentFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(30)).current;
  const searchAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(headerSlide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(contentFade, { toValue: 1, duration: 600, delay: 150, useNativeDriver: true }),
      Animated.spring(contentSlide, { toValue: 0, delay: 150, tension: 50, friction: 7, useNativeDriver: true }),
    ]).start();
  }, []);

  // Build one booking row from its Firestore doc (+ offers count / trip status / owner name)
  const buildBooking = async (bookingDoc: any): Promise<Booking> => {
    const data = bookingDoc.data() || {};
    const status = normalizeStatus(data.status);
    const tripId: string | null = data.trip_id || data.tripId || null;

    let offersCount = 0;
    let tripStatus: string | null = null;
    let ownerName: string | null = null;

    if (status === 'active') {
      try {
        const offersSnapshot = await firestore()
          .collection('offers')
          .where('booking_id', '==', bookingDoc.id)
          .get();
        offersCount = offersSnapshot.docs.filter(o => (o.data() as any).status === 'pending').length;
      } catch (err) {
        console.error('Error getting offers count:', err);
      }
    }

    if ((status === 'confirmed' || status === 'completed' || status === 'in-progress') && tripId) {
      try {
        const tripDoc: any = await firestore().collection('trips').doc(tripId).get();
        if (docExists(tripDoc)) tripStatus = tripDoc.data()?.status || null;
      } catch (error) {
        console.error('Error fetching trip status:', error);
      }

      // Owner name: from the confirmed offer, or from the assigned trip's owner
      try {
        let ownerId: string | undefined;
        const offerId = data.confirmed_offer_id;
        if (offerId) {
          const offerDoc: any = await firestore().collection('offers').doc(offerId).get();
          if (docExists(offerDoc)) ownerId = offerDoc.data()?.owner_id;
        }
        if (!ownerId) {
          const tripDoc: any = await firestore().collection('trips').doc(tripId).get();
          if (docExists(tripDoc)) ownerId = tripDoc.data()?.owner_id;
        }
        if (ownerId) {
          for (const col of [OWNERS_COL, 'users']) {
            const ownerDoc: any = await firestore().collection(col).doc(ownerId).get();
            if (docExists(ownerDoc)) {
              const od = ownerDoc.data() || {};
              ownerName = od.companyName || od.name || od.owner_name || null;
              break;
            }
          }
        }
      } catch (err) {
        console.error('Error fetching owner:', err);
      }
    }

    return {
      id: bookingDoc.id,
      pickup_location: data.pickup_location || data.pickupLocation || '',
      dropoff_location: data.dropoff_location || data.dropoffLocation || '',
      pickup_date: data.pickup_date || data.pickupDate,
      goods_type: data.goods_type || data.goodsType || '',
      weight: data.weight || 0,
      status,
      offers_count: offersCount,
      trip_id: tripId,
      trip_status: tripStatus,
      confirmed_price: data.confirmed_price || data.confirmedPrice,
      owner_name: ownerName,
    };
  };

  const rebuild = async () => {
    const seq = ++buildSeq.current;

    const byNewest = (a: any, b: any) => {
      const da = a.data() || {};
      const db = b.data() || {};
      return toMillis(db.created_at || db.createdAt) - toMillis(da.created_at || da.createdAt);
    };

    // Merge both result sets (a booking can match either field name), newest first
    const merged = new Map<string, any>();
    [...rawDocs.current.snake, ...rawDocs.current.camel].forEach(d => merged.set(d.id, d));
    let docs = Array.from(merged.values()).sort(byNewest);
    let all = false;

    if (docs.length === 0 && __DEV__ && DEV_SHOW_ALL_IF_EMPTY) {
      try {
        const snap = await firestore().collection('bookings').get();
        docs = [...snap.docs].sort(byNewest);
        all = docs.length > 0;
      } catch (e) {
        console.warn('dev fallback failed:', e);
      }
    }

    const list = await Promise.all(docs.map(buildBooking));

    if (seq !== buildSeq.current) return; // a newer snapshot already replaced this one
    setBookings(list);
    setShowingAll(all);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const unsubs: (() => void)[] = [];

    const onError = (error: any) => {
      console.error('Error fetching bookings:', error);
      setLoading(false);
      setRefreshing(false);
    };

    const start = async () => {
      // A company can be stored under its auth UID or under its companyOwners doc id
      const ids = new Set<string>([userId]);
      try {
        const own: any = await firestore().collection('companyOwners').doc(userId).get();
        if (docExists(own)) {
          const u = own.data()?.uid;
          if (u) ids.add(String(u));
        }
        const byUid = await firestore().collection('companyOwners').where('uid', '==', userId).get();
        byUid.forEach(d => ids.add(d.id));
      } catch (e) {
        console.warn('companyOwners lookup failed:', e);
      }
      if (cancelled) return;

      const idList = Array.from(ids).slice(0, 10); // Firestore `in` allows max 10

      unsubs.push(
        firestore()
          .collection('bookings')
          .where('company_id', 'in', idList)
          .onSnapshot(snap => {
            rawDocs.current.snake = snap.docs;
            rebuild();
          }, onError),
      );
      unsubs.push(
        firestore()
          .collection('bookings')
          .where('companyId', 'in', idList)
          .onSnapshot(snap => {
            rawDocs.current.camel = snap.docs;
            rebuild();
          }, onError),
      );

      // Development helper: show why the list may be empty
      if (__DEV__) {
        try {
          const all = await firestore().collection('bookings').get();
          const companyIds = Array.from(
            new Set(all.docs.map(d => {
              const x: any = d.data();
              return String(x.company_id || x.companyId || 'NONE');
            })),
          );
          if (!cancelled) {
            setDebugLines([
              `Logged in as: ${userId}`,
              `Also matching ids: ${idList.filter(i => i !== userId).join(', ') || '-'}`,
              `Bookings in DB: ${all.size}`,
              `company_id values in DB: ${companyIds.join(', ')}`,
            ]);
          }
        } catch (e) {
          console.warn('debug lookup failed:', e);
        }
      }
    };

    start();

    return () => {
      cancelled = true;
      unsubs.forEach(u => u());
    };
  }, [userId]);

  // Filter bookings based on active tab and search
  useEffect(() => {
    let filtered = [...bookings];

    switch (activeTab) {
      case 'active':
        filtered = bookings.filter(b => b.status === 'active');
        break;
      case 'pending-offers':
        filtered = bookings.filter(b => b.status === 'active' && b.offers_count > 0);
        break;
      case 'in-progress':
        filtered = bookings.filter(isLive);
        break;
      case 'confirmed':
        filtered = bookings.filter(b => b.status === 'confirmed');
        break;
      case 'completed':
        filtered = bookings.filter(b => b.status === 'completed');
        break;
      case 'cancelled':
        filtered = bookings.filter(b => b.status === 'cancelled');
        break;
      default:
        filtered = [...bookings];
    }

    if (searchQuery) {
      const term = searchQuery.toLowerCase();
      filtered = filtered.filter(b =>
        b.pickup_location.toLowerCase().includes(term) ||
        b.dropoff_location.toLowerCase().includes(term) ||
        b.goods_type.toLowerCase().includes(term)
      );
    }

    setFilteredBookings(filtered);
  }, [activeTab, searchQuery, bookings]);

  const handleBookingClick = (bookingId: string) => {
    navigation.navigate('BookingDetails' as never, { id: bookingId } as never);
  };

  // Data is realtime, so refresh is just a visual reset
  const onRefresh = () => {
    setRefreshing(true);
    rebuild().finally(() => setTimeout(() => setRefreshing(false), 400));
  };

  const tabs = [
    { id: 'all', label: 'All', count: bookings.length },
    { id: 'active', label: 'Active', count: bookings.filter(b => b.status === 'active').length },
    { id: 'pending-offers', label: 'Offers', count: bookings.filter(b => b.status === 'active' && b.offers_count > 0).length },
    { id: 'in-progress', label: 'Live', count: bookings.filter(isLive).length },
    { id: 'confirmed', label: 'Confirmed', count: bookings.filter(b => b.status === 'confirmed').length },
    { id: 'completed', label: 'Completed', count: bookings.filter(b => b.status === 'completed').length },
    { id: 'cancelled', label: 'Cancelled', count: bookings.filter(b => b.status === 'cancelled').length },
  ];

  useEffect(() => {
    Animated.timing(searchAnim, {
      toValue: showSearch ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [showSearch]);

  const searchHeight = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 70],
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Bookings</Text>
        <Text style={styles.loadingSubtitle}>Please wait...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <Animated.View
          style={[
            styles.headerWrapper,
            { paddingTop: insets.top },
          ]}
        >
          <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <View style={styles.backBtnInner}>
                <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Bookings</Text>
            <TouchableOpacity onPress={() => setShowSearch(!showSearch)} style={styles.searchBtn}>
              <Ionicons name="search-outline" size={22} color={C.textSecondary} />
            </TouchableOpacity>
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
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.neonGreen} />
          }
        >
          {/* Animated Search Bar */}
          <Animated.View style={{ height: searchHeight, overflow: 'hidden' }}>
            <View style={styles.searchContainer}>
              <View style={styles.searchBar}>
                <Ionicons name="search-outline" size={20} color={C.textMuted} />
                <TextInput
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search by route or goods..."
                  placeholderTextColor={C.textMuted}
                  autoFocus={showSearch}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={18} color={C.textMuted} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </Animated.View>

          {/* Filter Tabs - Horizontal Scroll */}
          <View style={styles.tabsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsScrollContent}
              decelerationRate="fast"
              snapToAlignment="start"
            >
              {tabs.map(tab => (
                <TabButton
                  key={tab.id}
                  id={tab.id}
                  label={tab.label}
                  count={tab.count}
                  active={activeTab === tab.id}
                  onPress={() => setActiveTab(tab.id)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Bookings List */}
          <Animated.View style={{ opacity: contentFade, transform: [{ translateY: contentSlide }] }}>
            {filteredBookings.length === 0 ? (
              <View style={styles.emptyContainer}>
                <View style={[styles.emptyIconContainer, { backgroundColor: C.surface }]}>
                  <Ionicons name="document-text-outline" size={48} color={C.textMuted} />
                </View>
                <Text style={styles.emptyTitle}>
                  {searchQuery
                    ? 'No bookings match your search'
                    : activeTab === 'all'
                      ? 'No bookings found'
                      : `No ${activeTab.replace('-', ' ')} bookings`}
                </Text>
                {__DEV__ && bookings.length === 0 && debugLines.length > 0 && (
                  <View style={{ marginTop: 14, paddingHorizontal: 20 }}>
                    {debugLines.map((l, i) => (
                      <Text key={i} style={{ color: C.textMuted, fontSize: 10, marginBottom: 3 }}>{l}</Text>
                    ))}
                  </View>
                )}
                {bookings.length === 0 && (
                  <TouchableOpacity
                    onPress={() => navigation.navigate('PostBooking' as never)}
                    style={styles.emptyButton}
                  >
                    <LinearGradient
                      colors={[C.neonGreen, '#00B37E']}
                      style={styles.emptyButtonGradient}
                    >
                      <Ionicons name="add-circle-outline" size={18} color={C.bg} />
                      <Text style={[styles.emptyButtonText, { color: C.bg }]}>Post Your First Booking</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <View style={styles.bookingsList}>
                {filteredBookings.map((booking, index) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    index={index}
                    onPress={() => handleBookingClick(booking.id)}
                  />
                ))}
              </View>
            )}

            {/* Footer */}
            <View style={styles.footer}>
              <PulseDot />
              <Text style={styles.footerText}>
                {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''} • Live updates
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
