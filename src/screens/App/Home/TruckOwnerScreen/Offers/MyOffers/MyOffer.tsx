// screens/owner/MyOffers.tsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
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

interface Offer {
  id: string;
  booking_id: string;
  price: number;
  status: TabId | string;
  company_name: string;
  route: string;
  pickup_location: string;
  dropoff_location: string;
  goods: string;
  created_at: any;
  isDriverOffer: boolean;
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
  return new Date(ms).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
};

const statusConfig = (status: string) => {
  switch (status) {
    case 'accepted':
      return { color: C.green, label: 'CONFIRMED', icon: 'checkmark-circle' };
    case 'rejected':
      return { color: C.red, label: 'REJECTED', icon: 'close-circle' };
    default:
      return { color: C.star, label: 'AWAITING RESPONSE', icon: 'time' };
  }
};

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

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        style={[styles.offerCard, { borderLeftColor: sc.color }]}
      >
        <LinearGradient colors={[`${sc.color}14`, 'transparent']} style={styles.cardGlow} />

        <Text style={styles.route} numberOfLines={2}>{offer.route}</Text>

        <Text style={styles.price}>
          PKR {offer.price.toLocaleString()}
          {offer.isDriverOffer && <Text style={styles.priceSub}>  driver payment</Text>}
        </Text>

        <View style={styles.infoRow}>
          <Ionicons name="business-outline" size={14} color={C.textMuted} />
          <Text style={styles.infoText} numberOfLines={1}>Company: {offer.company_name}</Text>
        </View>
        {!!offer.goods && (
          <View style={styles.infoRow}>
            <Ionicons name="cube-outline" size={14} color={C.textMuted} />
            <Text style={styles.infoText} numberOfLines={1}>{offer.goods}</Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={14} color={C.textMuted} />
          <Text style={styles.infoText}>Sent on: {formatDate(offer.created_at)}</Text>
        </View>

        <View style={styles.footerRow}>
          <View style={[styles.statusPill, { backgroundColor: `${sc.color}1A`, borderColor: `${sc.color}55` }]}>
            <Ionicons name={sc.icon} size={13} color={sc.color} />
            <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
          </View>
          {offer.isDriverOffer && (
            <View style={styles.typePill}>
              <MaterialCommunityIcons name="steering" size={12} color={C.accent} />
              <Text style={styles.typeText}>Assigned to driver</Text>
            </View>
          )}
          <Ionicons name="chevron-forward" size={18} color={C.textMuted} style={{ marginLeft: 'auto' }} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function MyOffers() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const ownerId = auth().currentUser?.uid;

  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('pending');

  // Booking + company lookups are cached so each snapshot only fetches what's new
  const bookingCache = useRef<Map<string, { pickup: string; dropoff: string; goods: string; company: string }>>(new Map());
  const companyCache = useRef<Map<string, string>>(new Map());
  const seq = useRef(0);

  const headerFade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const getBookingInfo = async (bookingId: string) => {
    const cached = bookingCache.current.get(bookingId);
    if (cached) return cached;

    let info = { pickup: 'N/A', dropoff: 'N/A', goods: '', company: 'Unknown' };
    const b = await getFirstDoc(['bookings'], bookingId);
    if (b) {
      const companyId = b.company_id || b.companyId;
      let company = 'Unknown';
      if (companyId) {
        const cc = companyCache.current.get(companyId);
        if (cc) {
          company = cc;
        } else {
          const c = await getFirstDoc(['companyOwners', 'users'], companyId);
          company = c?.companyName || c?.name || 'Company';
          companyCache.current.set(companyId, company);
        }
      }
      info = {
        pickup: b.pickup_location || b.pickupLocation || 'N/A',
        dropoff: b.dropoff_location || b.dropoffLocation || 'N/A',
        goods: [b.goods_type || b.goodsType, b.weight ? `${b.weight} tons` : ''].filter(Boolean).join(', '),
        company,
      };
    }
    bookingCache.current.set(bookingId, info);
    return info;
  };

  // ── Realtime offers sent by this truck owner ──
  useEffect(() => {
    if (!ownerId) {
      setLoading(false);
      return;
    }

    // No orderBy → no composite index needed; sorted below
    const unsub = firestore()
      .collection('offers')
      .where('owner_id', '==', ownerId)
      .onSnapshot(
        async snapshot => {
          const mySeq = ++seq.current;

          const list = await Promise.all(
            snapshot.docs.map(async d => {
              const data: any = d.data() || {};
              const info = data.booking_id
                ? await getBookingInfo(data.booking_id)
                : { pickup: 'N/A', dropoff: 'N/A', goods: '', company: 'Unknown' };

              const isDriverOffer = data.type === 'driver-offer';
              return {
                id: d.id,
                booking_id: data.booking_id,
                price: Number(data.price ?? data.driver_payment) || 0,
                status: data.status || 'pending',
                company_name: info.company,
                route: `${info.pickup} → ${info.dropoff}`,
                pickup_location: info.pickup,
                dropoff_location: info.dropoff,
                goods: info.goods,
                created_at: data.created_at || data.createdAt || null,
                isDriverOffer,
              } as Offer;
            }),
          );

          if (mySeq !== seq.current) return; // a newer snapshot already replaced this one

          list.sort((a, b) => toMillis(b.created_at) - toMillis(a.created_at));
          setOffers(list);
          setLoading(false);
          setRefreshing(false);
        },
        error => {
          console.error('Error fetching offers:', error);
          setLoading(false);
          setRefreshing(false);
        },
      );

    return () => unsub();
  }, [ownerId]);

  const counts = useMemo(
    () => ({
      total: offers.length,
      pending: offers.filter(o => o.status === 'pending').length,
      accepted: offers.filter(o => o.status === 'accepted').length,
      rejected: offers.filter(o => o.status === 'rejected').length,
    }),
    [offers],
  );

  const filteredOffers = useMemo(() => offers.filter(o => o.status === activeTab), [offers, activeTab]);

  const tabs: { id: TabId; label: string; count: number; color: string }[] = [
    { id: 'pending', label: 'Pending', count: counts.pending, color: C.star },
    { id: 'accepted', label: 'Accepted', count: counts.accepted, color: C.green },
    { id: 'rejected', label: 'Rejected', count: counts.rejected, color: C.red },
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
          {/* Summary */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.orange }]}>{counts.total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.star }]}>{counts.pending}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: C.green }]}>{counts.accepted}</Text>
              <Text style={styles.statLabel}>Accepted</Text>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabsRow}>
            {tabs.map(tab => {
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.8}
                  onPress={() => setActiveTab(tab.id)}
                  style={[
                    styles.tab,
                    active && { backgroundColor: `${tab.color}26`, borderColor: tab.color },
                  ]}
                >
                  <Text style={[styles.tabLabel, active && { color: tab.color }]}>{tab.label}</Text>
                  {tab.count > 0 && (
                    <View style={[styles.tabCount, active && { backgroundColor: tab.color }]}>
                      <Text style={[styles.tabCountText, active && { color: C.bg }]}>{tab.count}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* List */}
          {filteredOffers.length === 0 ? (
            <View style={styles.emptyBlock}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons name="clipboard-text-outline" size={34} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>
                {activeTab === 'pending' && 'No pending offers'}
                {activeTab === 'accepted' && 'No accepted offers'}
                {activeTab === 'rejected' && 'No rejected offers'}
              </Text>
              {activeTab === 'pending' && (
                <TouchableOpacity onPress={() => navigation.navigate('AvailableBookings')} style={styles.emptyLinkBtn}>
                  <Text style={styles.emptyLink}>Browse Available Bookings →</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            filteredOffers.map((offer, index) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                index={index}
                onPress={() => navigation.navigate('OfferDetail', { offerId: offer.id })}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
