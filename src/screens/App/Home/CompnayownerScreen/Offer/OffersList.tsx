// screens/company/OffersList.tsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Platform,
  StyleSheet,
  Easing,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const OWNERS_COL = 'truckowners';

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
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  purple: '#6BBEE0',
  orange: '#F97316',
  red: '#EF4444',
  star: '#FBBF24',
};

type StatusFilter = 'all' | 'pending' | 'accepted' | 'rejected';
type SortBy = 'price' | 'rating' | 'trips';

interface Offer {
  id: string;
  booking_id: string;
  owner_id: string;
  owner_name: string;
  owner_rating: number;
  owner_phone: string;
  owner_total_trips: number;
  price: number;
  truck_type: string;
  body_type: string;
  capacity: number;
  driver_name: string;
  comments: string;
  status: string;
  created_at: any;
}

interface Booking {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  goods_type: string;
  weight: number;
  status: string;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const getFirstDoc = async (cols: string[], id: string): Promise<any | null> => {
  if (!id || id === 'undefined' || id === 'null') return null;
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

const formatDate = (date: any) => {
  const ms = toMillis(date);
  if (!ms) return 'Recently';
  return new Date(ms).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const statusConfig = (status: string) => {
  switch (status) {
    case 'pending':
      return { color: C.star, label: 'PENDING' };
    case 'accepted':
      return { color: C.green, label: 'ACCEPTED' };
    case 'rejected':
      return { color: C.red, label: 'REJECTED' };
    default:
      return { color: C.textSecondary, label: (status || '').toUpperCase() };
  }
};

// ─── Chip ─────────────────────────────────────────────────────────────────────
const Chip: React.FC<{
  label: string;
  active: boolean;
  color?: string;
  icon?: string;
  onPress: () => void;
}> = ({ label, active, color = C.neonGreen, icon, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={[
      styles.chip,
      active && { backgroundColor: `${color}26`, borderColor: color },
    ]}
  >
    {!!icon && <Ionicons name={icon} size={13} color={active ? color : C.textSecondary} style={{ marginRight: 4 }} />}
    <Text style={[styles.chipText, active && { color }]}>{label}</Text>
  </TouchableOpacity>
);

// ─── Offer Card ───────────────────────────────────────────────────────────────
const OfferCard: React.FC<{ offer: Offer; index: number; onPress: () => void }> = ({ offer, index, onPress }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 380, delay: Math.min(index, 6) * 70, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 380, delay: Math.min(index, 6) * 70, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const sc = statusConfig(offer.status);
  const borderColor =
    offer.status === 'accepted' ? `${C.green}66` : offer.status === 'rejected' ? `${C.red}55` : C.border;
  const bg =
    offer.status === 'accepted' ? `${C.green}0D` : offer.status === 'rejected' ? `${C.red}0D` : C.card;

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        style={[styles.offerCard, { borderColor, backgroundColor: bg }]}
      >
        <View style={styles.offerTop}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <View style={styles.nameRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{offer.owner_name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.ownerName} numberOfLines={1}>{offer.owner_name}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={13} color={C.star} />
                  <Text style={styles.ratingText}>{offer.owner_rating.toFixed(1)}</Text>
                  <Text style={styles.tripText}>({offer.owner_total_trips} trips)</Text>
                </View>
              </View>
            </View>
          </View>
          <View style={styles.priceCol}>
            <Text style={styles.price}>PKR {offer.price.toLocaleString()}</Text>
            <Text style={styles.dateText}>{formatDate(offer.created_at)}</Text>
          </View>
        </View>

        <View style={[styles.statusPill, { backgroundColor: `${sc.color}1A` }]}>
          <Text style={[styles.statusPillText, { color: sc.color }]}>{sc.label}</Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons name="truck-outline" size={15} color={C.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>
              {offer.truck_type} • {offer.body_type}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="person-outline" size={14} color={C.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>Driver: {offer.driver_name}</Text>
          </View>
        </View>

        {!!offer.comments && (
          <View style={styles.commentBox}>
            <Text style={styles.commentText} numberOfLines={2}>"{offer.comments}"</Text>
          </View>
        )}

        <View style={styles.offerFooter}>
          <View style={styles.phoneRow}>
            <Ionicons name="call-outline" size={14} color={C.textMuted} />
            <Text style={styles.phoneText}>{offer.owner_phone}</Text>
          </View>
          <View style={styles.viewBtn}>
            <Text style={styles.viewBtnText}>View Details</Text>
            <Ionicons name="chevron-forward" size={14} color={C.bg} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function OffersList() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const routeBookingId: string | undefined = route.params?.bookingId || route.params?.id;
  const userId = auth().currentUser?.uid;

  const [offers, setOffers] = useState<Offer[]>([]);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);
  // null = offers of ALL my bookings
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(routeBookingId || null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('price');
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('all');
  const [showBookingSelector, setShowBookingSelector] = useState(false);

  // caches so re-renders / snapshots don't refetch the same owner again
  const ownerCache = useRef<Map<string, { data: any; trips: number }>>(new Map());

  // ── 1) My bookings (for the selector and for "all offers") ──
  useEffect(() => {
    if (!userId) {
      setBookingsLoaded(true);
      setLoading(false);
      return;
    }

    const run = async () => {
      try {
        const ids = new Set<string>([userId]);
        try {
          const byUid = await firestore().collection('companyOwners').where('uid', '==', userId).get();
          byUid.forEach(d => ids.add(d.id));
        } catch {}
        const idList = Array.from(ids).slice(0, 10);

        const [a, b] = await Promise.all([
          firestore().collection('bookings').where('company_id', 'in', idList).get(),
          firestore().collection('bookings').where('companyId', 'in', idList).get(),
        ]);

        const map = new Map<string, any>();
        [...a.docs, ...b.docs].forEach(d => map.set(d.id, d));

        const list: Booking[] = Array.from(map.values())
          .sort((x, y) => {
            const dx = x.data() || {};
            const dy = y.data() || {};
            return toMillis(dy.created_at || dy.createdAt) - toMillis(dx.created_at || dx.createdAt);
          })
          .map(d => {
            const data: any = d.data() || {};
            return {
              id: d.id,
              pickup_location: data.pickup_location || data.pickupLocation || '',
              dropoff_location: data.dropoff_location || data.dropoffLocation || '',
              goods_type: data.goods_type || data.goodsType || '',
              weight: data.weight || 0,
              status: String(data.status || 'active'),
            };
          });

        setAllBookings(list);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setBookingsLoaded(true);
      }
    };

    run();
  }, [userId]);

  // ── 2) Selected booking summary ──
  useEffect(() => {
    if (!selectedBookingId) {
      setBooking(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const data = await getFirstDoc(['bookings'], selectedBookingId);
      if (cancelled) return;
      if (data) {
        setBooking({
          id: selectedBookingId,
          pickup_location: data.pickup_location || data.pickupLocation || '',
          dropoff_location: data.dropoff_location || data.dropoffLocation || '',
          goods_type: data.goods_type || data.goodsType || '',
          weight: data.weight || 0,
          status: String(data.status || 'active'),
        });
      } else {
        setBooking(null);
      }
    })();
    return () => { cancelled = true; };
  }, [selectedBookingId]);

  // Build the card data of one offer (owner account + truck + driver)
  const buildOffer = async (offerDoc: any): Promise<Offer> => {
    const o = offerDoc.data() || {};

    // Truck owner account (cached)
    let cached = o.owner_id ? ownerCache.current.get(o.owner_id) : undefined;
    if (!cached && o.owner_id) {
      const data = await getFirstDoc([OWNERS_COL, 'users'], o.owner_id);
      let trips = Number(data?.totalTrips) || 0;
      if (!trips) {
        try {
          const s = await firestore()
            .collection('trips')
            .where('owner_id', '==', o.owner_id)
            .where('status', '==', 'completed')
            .get();
          trips = s.size;
        } catch {}
      }
      cached = { data, trips };
      ownerCache.current.set(o.owner_id, cached);
    }
    const ownerData = cached?.data;

    const truckData = o.truck_id ? await getFirstDoc(['trucks'], o.truck_id) : null;
    const driverData = o.driver_id ? await getFirstDoc(['drivers', 'users'], o.driver_id) : null;

    return {
      id: offerDoc.id,
      booking_id: o.booking_id,
      owner_id: o.owner_id || '',
      owner_name: o.owner_name || ownerData?.companyName || ownerData?.name || ownerData?.owner_name || 'Unknown',
      owner_rating: Number(ownerData?.averageRating) || 0,
      owner_phone: ownerData?.phoneNumber || ownerData?.phone || 'N/A',
      owner_total_trips: cached?.trips || 0,
      price: Number(o.price) || 0,
      truck_type: truckData?.truck_type || truckData?.type || o.truck_type || 'N/A',
      body_type: truckData?.body_type || o.body_type || 'N/A',
      capacity: truckData?.capacity || o.capacity || 0,
      driver_name: driverData?.name || o.driver_name || 'Not Assigned',
      comments: o.comments || '',
      status: o.status || 'pending',
      created_at: o.created_at,
    };
  };

  // ── 3) Realtime offers (one booking, or all my bookings in chunks of 10) ──
  useEffect(() => {
    if (!userId) return;
    if (!selectedBookingId && !bookingsLoaded) return;

    setLoading(true);
    let cancelled = false;
    let seq = 0;
    const unsubs: (() => void)[] = [];
    const chunkDocs: Record<number, any[]> = {};

    const ids = selectedBookingId ? [selectedBookingId] : allBookings.map(b => b.id);

    if (ids.length === 0) {
      setOffers([]);
      setLoading(false);
      return;
    }

    const rebuild = async () => {
      const mySeq = ++seq;
      const docs = Object.values(chunkDocs).flat();
      const results = await Promise.all(
        docs.map(async d => {
          try {
            return await buildOffer(d);
          } catch (err) {
            console.error('Error processing offer:', d.id, err);
            return null;
          }
        }),
      );
      if (cancelled || mySeq !== seq) return;
      setOffers(results.filter(Boolean) as Offer[]);
      setLoading(false);
    };

    for (let i = 0; i < ids.length; i += 10) {
      const chunk = ids.slice(i, i + 10);
      const key = i / 10;
      chunkDocs[key] = [];
      unsubs.push(
        firestore()
          .collection('offers')
          .where('booking_id', 'in', chunk)
          .onSnapshot(
            snap => {
              chunkDocs[key] = snap.docs;
              rebuild();
            },
            error => {
              console.error('Error fetching offers:', error);
              setLoading(false);
            },
          ),
      );
    }

    return () => {
      cancelled = true;
      unsubs.forEach(u => u());
    };
  }, [userId, selectedBookingId, bookingsLoaded, allBookings]);

  // ── Filter + sort ──
  const filteredOffers = useMemo(() => {
    let list = [...offers];

    if (filterStatus !== 'all') list = list.filter(o => o.status === filterStatus);

    if (searchQuery.trim()) {
      const t = searchQuery.toLowerCase();
      list = list.filter(
        o =>
          (o.owner_name || '').toLowerCase().includes(t) ||
          (o.truck_type || '').toLowerCase().includes(t) ||
          (o.driver_name || '').toLowerCase().includes(t),
      );
    }

    if (sortBy === 'price') list.sort((a, b) => (a.price || 0) - (b.price || 0));
    else if (sortBy === 'rating') list.sort((a, b) => (b.owner_rating || 0) - (a.owner_rating || 0));
    else list.sort((a, b) => (b.owner_total_trips || 0) - (a.owner_total_trips || 0));

    return list;
  }, [offers, filterStatus, searchQuery, sortBy]);

  const totalOffers = offers.length;
  const pendingCount = offers.filter(o => o.status === 'pending').length;
  const acceptedCount = offers.filter(o => o.status === 'accepted').length;
  const rejectedCount = offers.filter(o => o.status === 'rejected').length;

  const headerFade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  if (loading && offers.length === 0 && !bookingsLoaded) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.centerTitle}>Loading offers...</Text>
        <Text style={styles.centerSub}>Please wait...</Text>
      </View>
    );
  }

  const showSelector = !routeBookingId && allBookings.length > 0;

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
            <Text style={styles.headerTitle}>Offers Received</Text>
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
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Booking selector (only when not opened from a specific booking) */}
          {showSelector && (
            <View style={{ marginBottom: 12 }}>
              <TouchableOpacity
                style={styles.selectorBtn}
                onPress={() => setShowBookingSelector(s => !s)}
                activeOpacity={0.8}
              >
                <Text style={styles.selectorText} numberOfLines={1}>
                  {selectedBookingId && booking
                    ? `${booking.pickup_location} → ${booking.dropoff_location}`
                    : 'All Bookings'}
                </Text>
                <Ionicons
                  name={showBookingSelector ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={C.textSecondary}
                />
              </TouchableOpacity>

              {showBookingSelector && (
                <View style={styles.selectorList}>
                  <TouchableOpacity
                    style={[styles.selectorItem, !selectedBookingId && styles.selectorItemActive]}
                    onPress={() => {
                      setSelectedBookingId(null);
                      setShowBookingSelector(false);
                    }}
                  >
                    <Text style={styles.selectorItemTitle}>All Bookings</Text>
                    <Text style={styles.selectorItemSub}>Offers from every booking</Text>
                  </TouchableOpacity>
                  {allBookings.map(b => (
                    <TouchableOpacity
                      key={b.id}
                      style={[styles.selectorItem, selectedBookingId === b.id && styles.selectorItemActive]}
                      onPress={() => {
                        setSelectedBookingId(b.id);
                        setShowBookingSelector(false);
                      }}
                    >
                      <Text style={styles.selectorItemTitle} numberOfLines={1}>
                        {b.pickup_location} → {b.dropoff_location}
                      </Text>
                      <Text style={styles.selectorItemSub}>{b.goods_type} • {b.weight} tons</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Back to booking (only when opened from a booking) */}
          {!!routeBookingId && (
            <TouchableOpacity style={styles.backToBooking} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={16} color={C.accent} />
              <Text style={styles.backToBookingText}>Back to Booking Details</Text>
            </TouchableOpacity>
          )}

          {/* Booking summary */}
          {!!booking && (
            <LinearGradient colors={[`${C.accent}55`, `${C.neonGreen}22`]} style={styles.summaryCard}>
              <View style={styles.routeRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.routeLabel}>From</Text>
                  <Text style={styles.routeCity} numberOfLines={2}>{booking.pickup_location}</Text>
                </View>
                <Ionicons name="arrow-forward" size={20} color={C.neonGreen} style={{ marginHorizontal: 8 }} />
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={styles.routeLabel}>To</Text>
                  <Text style={[styles.routeCity, { textAlign: 'right' }]} numberOfLines={2}>
                    {booking.dropoff_location}
                  </Text>
                </View>
              </View>
              <Text style={styles.summaryText}>{booking.goods_type} • {booking.weight} tons</Text>
              <Text style={styles.summaryText}>Status: {booking.status.toUpperCase()}</Text>
            </LinearGradient>
          )}

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.orange }]}>{totalOffers}</Text>
              <Text style={styles.statLabel}>Total Offers</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.star }]}>{pendingCount}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.green }]}>{acceptedCount}</Text>
              <Text style={styles.statLabel}>Accepted</Text>
            </View>
          </View>

          {/* Search */}
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color={C.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by owner, truck, driver..."
              placeholderTextColor={C.textMuted}
              selectionColor={C.neonGreen}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={C.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Filters + sort */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            <Chip label={`All (${totalOffers})`} active={filterStatus === 'all'} onPress={() => setFilterStatus('all')} />
            <Chip label={`Pending (${pendingCount})`} active={filterStatus === 'pending'} color={C.star} onPress={() => setFilterStatus('pending')} />
            <Chip label={`Accepted (${acceptedCount})`} active={filterStatus === 'accepted'} color={C.green} onPress={() => setFilterStatus('accepted')} />
            <Chip label={`Rejected (${rejectedCount})`} active={filterStatus === 'rejected'} color={C.red} onPress={() => setFilterStatus('rejected')} />
            <Chip label="Lowest Price" icon="trending-down-outline" active={sortBy === 'price'} color={C.accent} onPress={() => setSortBy('price')} />
            <Chip label="Top Rated" icon="star-outline" active={sortBy === 'rating'} color={C.accent} onPress={() => setSortBy('rating')} />
            <Chip label="Most Trips" icon="car-outline" active={sortBy === 'trips'} color={C.accent} onPress={() => setSortBy('trips')} />
          </ScrollView>

          {/* List */}
          {loading ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={C.neonGreen} />
            </View>
          ) : filteredOffers.length === 0 ? (
            <View style={styles.emptyBlock}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons name="truck-outline" size={34} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>
                {searchQuery
                  ? 'No offers match your search'
                  : filterStatus !== 'all'
                    ? `No ${filterStatus} offers found`
                    : 'No offers received yet'}
              </Text>
              {totalOffers === 0 && (
                <Text style={styles.emptySub}>Truck owners will send offers for your booking soon.</Text>
              )}
            </View>
          ) : (
            filteredOffers.map((offer, index) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                index={index}
                onPress={() => navigation.navigate('OfferDetails', { offerId: offer.id })}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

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

  // Selector
  selectorBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 13,
  },
  selectorText: { color: C.textPrimary, fontSize: 14, fontWeight: '700', flex: 1, marginRight: 8 },
  selectorList: {
    marginTop: 8, backgroundColor: C.surface, borderRadius: 14, borderWidth: 1, borderColor: C.border, padding: 6,
  },
  selectorItem: { padding: 10, borderRadius: 10 },
  selectorItemActive: { backgroundColor: `${C.neonGreen}14`, borderLeftWidth: 3, borderLeftColor: C.neonGreen },
  selectorItemTitle: { color: C.textPrimary, fontSize: 13, fontWeight: '700' },
  selectorItemSub: { color: C.textMuted, fontSize: 11, marginTop: 2 },

  backToBooking: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, alignSelf: 'flex-start' },
  backToBookingText: { color: C.accent, fontWeight: '700', fontSize: 13, marginLeft: 6 },

  // Summary
  summaryCard: { borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: C.border },
  routeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  routeLabel: { color: C.textSecondary, fontSize: 11, marginBottom: 2 },
  routeCity: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  summaryText: { color: C.textSecondary, fontSize: 13, marginTop: 3 },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.border,
    paddingVertical: 12, alignItems: 'center',
  },
  statValue: { fontSize: 24, fontWeight: '900' },
  statLabel: { fontSize: 11, color: C.textMuted, marginTop: 2 },

  // Search + chips
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderWidth: 1,
    borderColor: C.border, borderRadius: 14, paddingHorizontal: 12, marginBottom: 12,
  },
  searchInput: { flex: 1, color: C.textPrimary, paddingVertical: 11, paddingHorizontal: 8, fontSize: 14 },
  chip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 16, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, marginRight: 8,
  },
  chipText: { color: C.textSecondary, fontSize: 12, fontWeight: '700' },

  // Offer card
  offerCard: { borderRadius: 18, borderWidth: 1, padding: 14, marginBottom: 12 },
  offerTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: `${C.purple}1A`,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: C.purple },
  ownerName: { fontSize: 16, fontWeight: '800', color: C.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  ratingText: { fontSize: 12, fontWeight: '700', color: C.textPrimary },
  tripText: { fontSize: 11, color: C.textMuted },
  priceCol: { alignItems: 'flex-end' },
  price: { fontSize: 19, fontWeight: '900', color: C.green },
  dateText: { fontSize: 10, color: C.textMuted, marginTop: 2 },

  statusPill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginTop: 10 },
  statusPillText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },

  metaRow: { marginTop: 12, gap: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 12, color: C.textSecondary, flex: 1 },

  commentBox: { backgroundColor: C.surface, borderRadius: 10, padding: 10, marginTop: 10 },
  commentText: { fontSize: 12, color: C.textSecondary, fontStyle: 'italic' },

  offerFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  phoneText: { fontSize: 12, color: C.textMuted },
  viewBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.neonGreen,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, gap: 2,
  },
  viewBtnText: { color: C.bg, fontSize: 12, fontWeight: '800' },

  // Empty
  emptyBlock: {
    alignItems: 'center', paddingVertical: 36, backgroundColor: C.card, borderRadius: 18,
    borderWidth: 1, borderColor: C.border,
  },
  emptyIconWrap: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'center', paddingHorizontal: 20 },
  emptySub: { color: C.textMuted, fontSize: 12, marginTop: 6, textAlign: 'center', paddingHorizontal: 24 },
});
