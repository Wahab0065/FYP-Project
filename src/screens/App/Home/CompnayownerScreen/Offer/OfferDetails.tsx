// screens/company/OfferDetails.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Animated,
  Platform,
  StyleSheet,
  Easing,
  Linking,
  Alert,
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

interface Offer {
  id: string;
  booking_id: string;
  owner_id: string;
  owner_name: string;
  owner_rating: number;
  owner_phone: string;
  owner_total_trips: number;
  price: number;
  truck_id: string;
  truck_number: string;
  truck_type: string;
  body_type: string;
  capacity: number;
  driver_id: string;
  driver_name: string;
  driver_phone: string;
  driver_experience: string;
  driver_license: string;
  comments: string;
  status: string;
}

interface Booking {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: any;
  goods_type: string;
  weight: number;
  status: string;
}

interface Blocked {
  title: string;
  message: string;
  icon: string;
  color: string;
  buttonText: string;
  action: () => void;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const getFirstDoc = async (cols: string[], id: string): Promise<any | null> => {
  for (const col of cols) {
    try {
      const d: any = await firestore().collection(col).doc(id).get();
      if (docExists(d)) return d.data() || null;
    } catch {}
  }
  return null;
};

// ─── Section Card ─────────────────────────────────────────────────────────────
const SectionCard: React.FC<{ children: React.ReactNode; delay?: number; style?: any }> = ({ children, delay = 0, style }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(24)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 450, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 450, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[styles.sectionCard, style, { opacity: anim, transform: [{ translateY: slide }] }]}>
      {children}
    </Animated.View>
  );
};

const DetailLine: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.detailLine}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

export default function OfferDetails() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const offerId: string | undefined = route.params?.offerId || route.params?.id;
  const userId = auth().currentUser?.uid;

  const [offer, setOffer] = useState<Offer | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [blocked, setBlocked] = useState<Blocked | null>(null);
  const [accepting, setAccepting] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  const seq = useRef(0);
  const doneRef = useRef(false); // set after accept/reject so the listener doesn't flash an error screen

  const headerFade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  // ── Realtime offer + related data ──
  useEffect(() => {
    if (!offerId) {
      setBlocked({
        title: 'Offer Not Available',
        message: 'No offer ID provided',
        icon: 'alert-circle-outline',
        color: C.star,
        buttonText: 'Go Back',
        action: () => navigation.goBack(),
      });
      setLoading(false);
      return;
    }

    const unsub = firestore()
      .collection('offers')
      .doc(offerId)
      .onSnapshot(
        async (snap: any) => {
          if (doneRef.current) return;
          const mySeq = ++seq.current;

          if (!docExists(snap)) {
            setBlocked({
              title: 'Offer Not Available',
              message: 'Offer not found or has been removed',
              icon: 'alert-circle-outline',
              color: C.star,
              buttonText: 'Go Back',
              action: () => navigation.goBack(),
            });
            setLoading(false);
            return;
          }

          const o: any = snap.data() || {};

          if (o.status === 'accepted') {
            setBlocked({
              title: 'Offer Already Accepted',
              message: 'This offer has already been accepted or has been processed.',
              icon: 'checkmark-circle-outline',
              color: C.green,
              buttonText: 'Go Back',
              action: () => navigation.goBack(),
            });
            setLoading(false);
            return;
          }
          if (o.status === 'rejected') {
            setBlocked({
              title: 'Offer Rejected',
              message: 'This offer has been rejected and is no longer available.',
              icon: 'alert-circle-outline',
              color: C.orange,
              buttonText: 'Go Back',
              action: () => navigation.goBack(),
            });
            setLoading(false);
            return;
          }

          try {
            const [ownerData, truckData, driverData, bookingData] = await Promise.all([
              o.owner_id ? getFirstDoc([OWNERS_COL, 'users'], o.owner_id) : null,
              o.truck_id ? getFirstDoc(['trucks'], o.truck_id) : null,
              o.driver_id ? getFirstDoc(['drivers', 'users'], o.driver_id) : null,
              o.booking_id ? getFirstDoc(['bookings'], o.booking_id) : null,
            ]);

            if (mySeq !== seq.current) return;

            const bStatus = String(bookingData?.status || 'active').toLowerCase();
            if (bStatus === 'confirmed') {
              setBlocked({
                title: 'Booking Already Confirmed',
                message: 'This booking has already been confirmed with another offer.',
                icon: 'checkmark-circle-outline',
                color: C.accent,
                buttonText: 'Go Back',
                action: () => navigation.goBack(),
              });
              setLoading(false);
              return;
            }
            if (bStatus === 'cancelled' || bStatus === 'canceled') {
              setBlocked({
                title: 'Booking Cancelled',
                message: 'This booking has been cancelled and is no longer available.',
                icon: 'close-circle-outline',
                color: C.red,
                buttonText: 'Go Back',
                action: () => navigation.goBack(),
              });
              setLoading(false);
              return;
            }

            // Owner name: saved on the offer first, then truck owner account
            const ownerName =
              o.owner_name ||
              ownerData?.companyName ||
              ownerData?.name ||
              ownerData?.owner_name ||
              'Unknown';

            let totalTrips = Number(ownerData?.totalTrips) || 0;
            if (!totalTrips && o.owner_id) {
              try {
                const s = await firestore()
                  .collection('trips')
                  .where('owner_id', '==', o.owner_id)
                  .where('status', '==', 'completed')
                  .get();
                totalTrips = s.size;
              } catch {}
            }

            setBlocked(null);
            setOffer({
              id: snap.id,
              booking_id: o.booking_id,
              owner_id: o.owner_id,
              owner_name: ownerName,
              owner_rating: Number(ownerData?.averageRating) || 0,
              owner_phone: ownerData?.phoneNumber || ownerData?.phone || 'N/A',
              owner_total_trips: totalTrips,
              price: Number(o.price) || 0,
              truck_id: o.truck_id || '',
              truck_number: truckData?.truck_number || o.truck_number || 'N/A',
              truck_type: truckData?.truck_type || o.truck_type || 'N/A',
              body_type: truckData?.body_type || o.body_type || 'N/A',
              capacity: truckData?.capacity || o.capacity || 0,
              driver_id: o.driver_id || '',
              driver_name: driverData?.name || o.driver_name || 'N/A',
              driver_phone: driverData?.phoneNumber || driverData?.phone || 'N/A',
              driver_experience: driverData?.experience
                ? String(driverData.experience)
                : o.driver_experience
                  ? String(o.driver_experience)
                  : 'N/A',
              driver_license: driverData?.license_number || driverData?.licenseNumber || 'N/A',
              comments: o.comments || '',
              status: o.status,
            });
            setBooking({
              id: o.booking_id,
              pickup_location: bookingData?.pickup_location || bookingData?.pickupLocation || '',
              dropoff_location: bookingData?.dropoff_location || bookingData?.dropoffLocation || '',
              pickup_date: bookingData?.pickup_date || bookingData?.pickupDate || null,
              goods_type: bookingData?.goods_type || bookingData?.goodsType || '',
              weight: bookingData?.weight || 0,
              status: bStatus,
            });
            setLoading(false);
          } catch (error) {
            console.error('Error fetching offer details:', error);
            setBlocked({
              title: 'Offer Not Available',
              message: 'Failed to load offer details',
              icon: 'alert-circle-outline',
              color: C.star,
              buttonText: 'Go Back',
              action: () => navigation.goBack(),
            });
            setLoading(false);
          }
        },
        (error: any) => {
          console.error('Error in offer listener:', error);
          setBlocked({
            title: 'Offer Not Available',
            message: 'Failed to load offer',
            icon: 'alert-circle-outline',
            color: C.star,
            buttonText: 'Go Back',
            action: () => navigation.goBack(),
          });
          setLoading(false);
        },
      );

    return () => unsub();
  }, [offerId]);

  // Notification written with both field conventions
  const notifyOwner = (batch: any, type: string, title: string, message: string, relatedId: string) => {
    if (!offer) return;
    const ts = firestore.FieldValue.serverTimestamp();
    batch.set(firestore().collection('notifications').doc(), {
      user_id: offer.owner_id,
      userId: offer.owner_id,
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

  // ── Accept ──
  const doAccept = async () => {
    if (!offer || !userId) return;
    setAccepting(true);
    try {
      const ts = firestore.FieldValue.serverTimestamp();
      const tripRef = firestore().collection('trips').doc();

      // other pending offers for this booking
      const otherSnap = await firestore()
        .collection('offers')
        .where('booking_id', '==', offer.booking_id)
        .where('status', '==', 'pending')
        .get();

      const batch = firestore().batch();

      batch.update(firestore().collection('offers').doc(offer.id), {
        status: 'accepted',
        updated_at: ts,
      });

      batch.update(firestore().collection('bookings').doc(offer.booking_id), {
        status: 'confirmed',
        confirmed_offer_id: offer.id,
        confirmed_price: offer.price,
        confirmed_at: ts,
        trip_id: tripRef.id,
      });

      batch.set(tripRef, {
        booking_id: offer.booking_id,
        offer_id: offer.id,
        company_id: userId,
        owner_id: offer.owner_id,
        truck_id: offer.truck_id,
        truck_number: offer.truck_number,
        driver_id: offer.driver_id,
        price: offer.price,
        status: 'confirmed',
        created_at: ts,
        pickup_location: booking?.pickup_location || '',
        dropoff_location: booking?.dropoff_location || '',
        goods_type: booking?.goods_type || '',
        weight: booking?.weight || 0,
        pickup_date: booking?.pickup_date || null,
      });

      otherSnap.forEach(d => {
        if (d.id !== offer.id) {
          batch.update(d.ref, { status: 'rejected', updated_at: ts });
        }
      });

      notifyOwner(
        batch,
        'offer-accepted',
        'Offer Accepted! 🎉',
        `${booking?.pickup_location} → ${booking?.dropoff_location} - Your offer of PKR ${offer.price.toLocaleString()} has been accepted.`,
        offer.booking_id,
      );

      await batch.commit();

      doneRef.current = true;
      Alert.alert('Success', 'Offer accepted! Trip confirmed.');
      navigation.navigate('TripDetails', { tripId: tripRef.id });
    } catch (error: any) {
      console.error('Error accepting offer:', error);
      Alert.alert('Error', 'Failed to accept offer: ' + (error?.message || ''));
    } finally {
      setAccepting(false);
    }
  };

  const handleAccept = () => {
    if (!offer || !userId) return;
    if (offer.status !== 'pending') {
      Alert.alert('Unavailable', 'This offer is no longer available');
      navigation.goBack();
      return;
    }
    if (booking?.status !== 'active') {
      Alert.alert('Unavailable', 'This booking is no longer available');
      navigation.goBack();
      return;
    }
    Alert.alert('Accept Offer', `Accept this offer for PKR ${offer.price.toLocaleString()}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Accept', onPress: doAccept },
    ]);
  };

  // ── Reject ──
  const doReject = async () => {
    if (!offer) return;
    setRejecting(true);
    try {
      const batch = firestore().batch();
      batch.update(firestore().collection('offers').doc(offer.id), {
        status: 'rejected',
        updated_at: firestore.FieldValue.serverTimestamp(),
      });
      notifyOwner(
        batch,
        'offer-rejected',
        'Offer Not Accepted',
        `Your offer of PKR ${offer.price.toLocaleString()} for ${booking?.pickup_location || 'your booking'} → ${booking?.dropoff_location || ''} was not accepted by the company.`,
        offer.booking_id,
      );
      await batch.commit();

      doneRef.current = true;
      Alert.alert('Done', 'Offer rejected');
      navigation.goBack();
    } catch (error: any) {
      console.error('Error rejecting offer:', error);
      Alert.alert('Error', 'Failed to reject offer: ' + (error?.message || ''));
    } finally {
      setRejecting(false);
    }
  };

  const handleReject = () => {
    if (!offer) return;
    if (offer.status !== 'pending') {
      Alert.alert('Unavailable', 'This offer is no longer available');
      navigation.goBack();
      return;
    }
    Alert.alert('Reject Offer', 'Reject this offer?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: doReject },
    ]);
  };

  const callPhone = (phone: string) => {
    if (!phone || phone === 'N/A') {
      Alert.alert('Not available', 'Phone number not available');
      return;
    }
    Linking.openURL(`tel:${phone}`);
  };

  const handleViewOwnerProfile = () => {
    if (offer?.owner_id) navigation.navigate('OwnerProfile', { ownerId: offer.owner_id });
  };

  // ── Header ──
  const renderHeader = () => (
    <Animated.View style={[styles.headerWrapper, { paddingTop: insets.top, opacity: headerFade }]}>
      <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <View style={styles.backBtnInner}>
            <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Offer Details</Text>
        <View style={styles.headerRightPlaceholder} />
      </LinearGradient>
      <LinearGradient
        colors={[C.neonGreen, C.accent, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerLine}
      />
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.centerTitle}>Loading offer details...</Text>
        <Text style={styles.centerSub}>Please wait...</Text>
      </View>
    );
  }

  if (blocked || !offer) {
    const b: Blocked = blocked || {
      title: 'No Offer Available',
      message: 'This offer is not available or has been removed.',
      icon: 'alert-circle-outline',
      color: C.star,
      buttonText: 'Go Back',
      action: () => navigation.goBack(),
    };
    return (
      <View style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {renderHeader()}
        <View style={styles.centerContainer}>
          <View style={[styles.blockedIcon, { backgroundColor: `${b.color}1A` }]}>
            <Ionicons name={b.icon} size={44} color={b.color} />
          </View>
          <Text style={styles.centerTitle}>{b.title}</Text>
          <Text style={[styles.centerSub, { textAlign: 'center', paddingHorizontal: 30, marginTop: 6 }]}>
            {b.message}
          </Text>
          <TouchableOpacity onPress={b.action} style={styles.primaryBtn}>
            <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.primaryBtnGrad}>
              <Text style={styles.primaryBtnText}>{b.buttonText}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const isOfferActive = offer.status === 'pending';
  const isBookingActive = booking?.status === 'active';
  const hasDriver = !!offer.driver_id && offer.driver_name !== 'N/A';
  const busy = accepting || rejecting;

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <SafeAreaView style={styles.safeArea}>
        {renderHeader()}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Status banners */}
          {!isOfferActive && (
            <SectionCard style={styles.warnCard}>
              <View style={styles.bannerRow}>
                <Ionicons name="time-outline" size={20} color={C.star} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.bannerTitle, { color: C.star }]}>
                    Offer Status: {offer.status.toUpperCase()}
                  </Text>
                  <Text style={styles.bannerText}>This offer is no longer available.</Text>
                </View>
              </View>
            </SectionCard>
          )}

          {!isBookingActive && !!booking && (
            <SectionCard style={styles.dangerCard}>
              <View style={styles.bannerRow}>
                <Ionicons name="alert-circle-outline" size={20} color={C.red} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.bannerTitle, { color: C.red }]}>
                    Booking Status: {booking.status.toUpperCase()}
                  </Text>
                  <Text style={styles.bannerText}>This booking is no longer active. Cannot accept offers.</Text>
                </View>
              </View>
            </SectionCard>
          )}

          {/* Truck owner */}
          <SectionCard delay={100}>
            <View style={styles.ownerRow}>
              <View style={styles.ownerAvatar}>
                <Text style={styles.ownerAvatarText}>{offer.owner_name.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.ownerName}>{offer.owner_name}</Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color={C.star} />
                  <Text style={styles.ratingText}>{offer.owner_rating.toFixed(1)}</Text>
                  <Text style={styles.tripCountText}>({offer.owner_total_trips} trips)</Text>
                </View>
              </View>
              {offer.owner_phone !== 'N/A' && (
                <TouchableOpacity onPress={() => callPhone(offer.owner_phone)} style={styles.callBtn}>
                  <Ionicons name="call" size={20} color={C.neonGreen} />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity onPress={handleViewOwnerProfile} style={styles.linkBtn}>
              <Text style={styles.linkText}>View Owner Profile →</Text>
            </TouchableOpacity>
          </SectionCard>

          {/* Offer summary */}
          <SectionCard delay={200}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="pricetag-outline" size={16} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>Offer Summary</Text>
            </View>

            <View style={styles.priceBox}>
              <Text style={styles.priceLabel}>Quoted Price</Text>
              <Text style={styles.priceValue}>PKR {offer.price.toLocaleString()}</Text>
            </View>

            <View style={styles.subHeader}>
              <MaterialCommunityIcons name="truck-outline" size={18} color={C.textSecondary} />
              <Text style={styles.subHeaderText}>Truck Details</Text>
            </View>
            <View style={styles.innerBox}>
              <DetailLine label="Type" value={offer.truck_type} />
              <DetailLine label="Body" value={offer.body_type} />
              <DetailLine label="Capacity" value={`${offer.capacity} tons`} />
              <DetailLine label="Number" value={offer.truck_number} />
            </View>

            <View style={styles.subHeader}>
              <Ionicons name="person-outline" size={18} color={C.textSecondary} />
              <Text style={styles.subHeaderText}>Driver Details</Text>
            </View>
            {hasDriver ? (
              <View style={styles.innerBox}>
                <DetailLine label="Name" value={offer.driver_name} />
                <DetailLine label="Phone" value={offer.driver_phone} />
                <DetailLine
                  label="Experience"
                  value={offer.driver_experience === 'N/A' ? 'N/A' : `${offer.driver_experience} years`}
                />
                <DetailLine label="License" value={offer.driver_license} />
              </View>
            ) : (
              <View style={styles.innerBox}>
                <Text style={styles.mutedText}>The truck owner will assign a driver for this trip.</Text>
              </View>
            )}

            {!!offer.comments && (
              <>
                <View style={styles.subHeader}>
                  <Ionicons name="chatbubble-ellipses-outline" size={18} color={C.textSecondary} />
                  <Text style={styles.subHeaderText}>Owner's Comments</Text>
                </View>
                <View style={styles.commentsBox}>
                  <Text style={styles.commentsText}>"{offer.comments}"</Text>
                </View>
              </>
            )}
          </SectionCard>

          {/* Trip details */}
          <SectionCard delay={300}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="navigate-outline" size={16} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>Trip Details</Text>
            </View>
            <DetailLine
              label="Route"
              value={`${booking?.pickup_location || 'Not specified'} → ${booking?.dropoff_location || 'Not specified'}`}
            />
            <DetailLine
              label="Goods"
              value={`${booking?.goods_type || 'Not specified'}, ${booking?.weight || 0} tons`}
            />
          </SectionCard>

          {/* Actions */}
          {isOfferActive && isBookingActive && (
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.rejectBtn, busy && styles.disabled]}
                onPress={handleReject}
                disabled={busy}
              >
                {rejecting ? (
                  <ActivityIndicator size="small" color={C.red} />
                ) : (
                  <Text style={styles.rejectText}>REJECT</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.acceptBtn, busy && styles.disabled]}
                onPress={handleAccept}
                disabled={busy}
              >
                <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.acceptGrad}>
                  {accepting ? (
                    <ActivityIndicator size="small" color={C.bg} />
                  ) : (
                    <Text style={styles.acceptText}>ACCEPT OFFER</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {!isOfferActive && (
            <SectionCard>
              <Text style={[styles.mutedText, { textAlign: 'center' }]}>
                This offer is no longer available for action.
              </Text>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.outlineBtn}>
                <Text style={styles.outlineBtnText}>Go Back</Text>
              </TouchableOpacity>
            </SectionCard>
          )}

          {isOfferActive && !isBookingActive && (
            <SectionCard style={styles.warnCard}>
              <Text style={[styles.mutedText, { textAlign: 'center', color: C.star }]}>
                ⚠️ This booking is no longer active. You cannot accept this offer.
              </Text>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.outlineBtn}>
                <Text style={styles.outlineBtnText}>Go Back</Text>
              </TouchableOpacity>
            </SectionCard>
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
  blockedIcon: { width: 84, height: 84, borderRadius: 42, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  primaryBtn: { borderRadius: 12, overflow: 'hidden', marginTop: 22 },
  primaryBtnGrad: { paddingHorizontal: 28, paddingVertical: 12 },
  primaryBtnText: { fontSize: 14, fontWeight: '800', color: C.bg },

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

  sectionCard: {
    backgroundColor: C.card, borderRadius: 18, marginBottom: 12, padding: 16,
    borderWidth: 1, borderColor: C.border,
  },
  warnCard: { backgroundColor: `${C.star}12`, borderColor: `${C.star}55` },
  dangerCard: { backgroundColor: `${C.red}12`, borderColor: `${C.red}55` },
  bannerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bannerTitle: { fontSize: 14, fontWeight: '800' },
  bannerText: { fontSize: 12, color: C.textSecondary, marginTop: 2 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: `${C.neonGreen}1A`,
    justifyContent: 'center', alignItems: 'center',
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.textSecondary, letterSpacing: 0.3 },

  // Owner
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ownerAvatar: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: `${C.purple}1A`,
    justifyContent: 'center', alignItems: 'center',
  },
  ownerAvatarText: { fontSize: 24, fontWeight: '800', color: C.purple },
  ownerName: { fontSize: 18, fontWeight: '800', color: C.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  ratingText: { fontSize: 13, fontWeight: '700', color: C.textPrimary },
  tripCountText: { fontSize: 11, color: C.textMuted },
  callBtn: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: `${C.green}1A`,
    justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: `${C.green}55`,
  },
  linkBtn: { marginTop: 14, alignSelf: 'flex-start' },
  linkText: { color: C.accent, fontWeight: '700', fontSize: 13 },

  // Offer summary
  priceBox: {
    backgroundColor: `${C.green}14`, borderRadius: 14, padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: `${C.green}40`,
  },
  priceLabel: { fontSize: 11, color: C.textSecondary, marginBottom: 4 },
  priceValue: { fontSize: 28, fontWeight: '900', color: C.green },

  subHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8, marginTop: 4 },
  subHeaderText: { fontSize: 14, fontWeight: '700', color: C.textPrimary },
  innerBox: { backgroundColor: C.surface, borderRadius: 12, padding: 12, marginBottom: 14 },

  detailLine: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  detailLabel: { fontSize: 12, color: C.textMuted, fontWeight: '600' },
  detailValue: { fontSize: 13, color: C.textPrimary, fontWeight: '600', flex: 1, textAlign: 'right', marginLeft: 12 },
  mutedText: { fontSize: 13, color: C.textMuted },

  commentsBox: { backgroundColor: `${C.accent}1A`, borderRadius: 10, padding: 12 },
  commentsText: { fontSize: 13, color: C.accent, fontStyle: 'italic' },

  // Actions
  actionsRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  rejectBtn: {
    flex: 1, borderRadius: 14, paddingVertical: 15, alignItems: 'center', justifyContent: 'center',
    backgroundColor: `${C.red}1A`, borderWidth: 1, borderColor: C.red,
  },
  rejectText: { fontSize: 14, fontWeight: '800', color: C.red },
  acceptBtn: { flex: 1.4, borderRadius: 14, overflow: 'hidden' },
  acceptGrad: { paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  acceptText: { fontSize: 14, fontWeight: '900', color: C.bg },
  disabled: { opacity: 0.5 },

  outlineBtn: {
    marginTop: 12, alignSelf: 'center', paddingHorizontal: 22, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1, borderColor: C.border,
  },
  outlineBtnText: { color: C.textSecondary, fontWeight: '700', fontSize: 13 },
});
