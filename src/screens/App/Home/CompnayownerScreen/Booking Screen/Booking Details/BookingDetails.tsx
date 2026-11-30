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
  Dimensions,
  Easing,
  Modal,
  Linking,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const { width: SW } = Dimensions.get('window');

const OWNERS_COL = 'truckowners';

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
  textSub: '#6BBEE0',
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',
  accent: '#4DD9FF',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  neonPurple: '#6BBEE0',
  purple: '#6BBEE0',
  orange: '#F97316',
  red: '#EF4444',
  yellow: '#FBBF24',
  star: '#FBBF24',
  muted: '#2E4D66',
};

type RootStackParamList = {
  BookingDetails: { id: string };
  TripDetails: { tripId: string };
  OfferDetails: { offerId: string };
  RateTrip: { tripId: string };
};

type BookingDetailsRouteProp = RouteProp<RootStackParamList, 'BookingDetails'>;

interface Booking {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: any;
  goods_type: string;
  weight: number;
  truck_type_needed: string;
  body_type: string;
  contact_person: string;
  contact_phone: string;
  budget: number | null;
  instructions: string;
  status: string;
  trip_id?: string;
  confirmed_offer_id?: string;
  confirmed_price?: number;
}

interface Offer {
  id: string;
  owner_id: string;
  owner_name: string;
  owner_phone: string;
  owner_rating: number;
  owner_total_trips: number;
  price: number;
  truck_id: string;
  truck_number: string;
  truck_type: string;
  body_type: string;
  capacity: number;
  driver_id: string;
  driver_name: string;
  driver_experience: string;
  driver_license: string;
  comments: string;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

// Read the first existing doc from a list of collections
const getFirstDoc = async (cols: string[], id: string): Promise<any | null> => {
  for (const col of cols) {
    try {
      const d: any = await firestore().collection(col).doc(id).get();
      if (docExists(d)) return d.data() || null;
    } catch {}
  }
  return null;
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

// ─── Section Card Component ───────────────────────────────────────────────────
const SectionCard: React.FC<{ children: React.ReactNode; delay?: number; style?: any }> = ({ children, delay = 0, style }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(24)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 500, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 500, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[styles.sectionCard, style, { opacity: anim, transform: [{ translateY: slide }] }]}>
      {children}
    </Animated.View>
  );
};

// ─── Info Row Component ───────────────────────────────────────────────────────
const InfoRow: React.FC<{
  icon: string;
  label: string;
  value: string;
  iconColor?: string;
}> = ({ icon, label, value, iconColor = C.neonGreen }) => (
  <View style={styles.infoRow}>
    <View style={[styles.infoIconWrap, { backgroundColor: `${iconColor}1A` }]}>
      <Ionicons name={icon} size={16} color={iconColor} />
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not provided'}</Text>
    </View>
  </View>
);

// ─── Offer Card Component ─────────────────────────────────────────────────────
const OfferCard: React.FC<{
  offer: Offer;
  onAccept: () => void;
  onViewDetails: () => void;
  onCall: () => void;
  accepting: boolean;
  index: number;
}> = ({ offer, onAccept, onViewDetails, onCall, accepting, index }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 400, delay: index * 100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 400, delay: index * 100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const hasDriver = !!offer.driver_id && offer.driver_name !== 'N/A';
  const hasTruck = offer.truck_number !== 'N/A';

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <View style={styles.offerCard}>
        <View style={styles.offerHeader}>
          <View style={styles.ownerAvatar}>
            <Text style={styles.ownerAvatarText}>
              {offer.owner_name ? offer.owner_name.charAt(0).toUpperCase() : '?'}
            </Text>
          </View>
          <View style={styles.ownerInfo}>
            <View style={styles.ownerNameRow}>
              <Text style={styles.ownerName}>{offer.owner_name || 'Unknown Owner'}</Text>
              <TouchableOpacity onPress={onViewDetails} style={styles.viewProfileBtn}>
                <Ionicons name="eye-outline" size={12} color={C.textSecondary} />
                <Text style={styles.viewProfileText}>Profile</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color={C.star} />
              <Text style={styles.ratingText}>{offer.owner_rating.toFixed(1)}</Text>
              <Text style={styles.tripCountText}>({offer.owner_total_trips} trips)</Text>
            </View>
          </View>
          {offer.owner_phone !== 'N/A' && (
            <TouchableOpacity onPress={onCall} style={styles.callBtn}>
              <Ionicons name="call-outline" size={20} color={C.green} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Quoted Price</Text>
          <Text style={styles.priceValue}>PKR {offer.price.toLocaleString()}</Text>
        </View>

        <View style={styles.truckDriverRow}>
          <View style={styles.truckInfo}>
            <Text style={styles.truckDriverLabel}>Truck</Text>
            <Text style={styles.truckDriverValue}>
              {hasTruck ? `${offer.truck_type} • ${offer.body_type}` : 'Not specified'}
            </Text>
            {hasTruck && <Text style={styles.truckDriverSub}>{offer.truck_number}</Text>}
          </View>
          <View style={styles.driverInfo}>
            <Text style={styles.truckDriverLabel}>Driver</Text>
            <Text style={styles.truckDriverValue}>{hasDriver ? offer.driver_name : 'Owner will assign'}</Text>
            {hasDriver && offer.driver_experience !== 'N/A' && (
              <Text style={styles.truckDriverSub}>{offer.driver_experience} years exp</Text>
            )}
          </View>
        </View>

        {!!offer.comments && (
          <View style={styles.commentsContainer}>
            <Text style={styles.commentsText}>"{offer.comments}"</Text>
          </View>
        )}

        <View style={styles.offerActions}>
          <TouchableOpacity onPress={onViewDetails} style={styles.viewDetailsBtn}>
            <Text style={styles.viewDetailsText}>VIEW DETAILS</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onAccept}
            style={styles.acceptBtn}
            disabled={accepting}
          >
            <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.acceptBtnGradient}>
              {accepting ? (
                <ActivityIndicator size="small" color={C.bg} />
              ) : (
                <Text style={styles.acceptBtnText}>ACCEPT</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

export default function BookingDetails() {
  const navigation = useNavigation();
  const route = useRoute<BookingDetailsRouteProp>();
  const insets = useSafeAreaInsets();

  const bookingId = route.params?.id;

  const userId = auth().currentUser?.uid;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingOffer, setAcceptingOffer] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Refs for subscriptions
  const unsubscribeBookingRef = useRef<any>(null);
  const unsubscribeOffersRef = useRef<any>(null);
  const isMountedRef = useRef(true);
  const offersSeq = useRef(0);

  // Entrance animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const contentFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(headerSlide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(contentFade, { toValue: 1, duration: 600, delay: 150, useNativeDriver: true }),
      Animated.spring(contentSlide, { toValue: 0, delay: 150, tension: 50, friction: 7, useNativeDriver: true }),
    ]).start();
  }, []);

  // Cleanup function
  const cleanup = () => {
    if (unsubscribeBookingRef.current) unsubscribeBookingRef.current();
    if (unsubscribeOffersRef.current) unsubscribeOffersRef.current();
  };

  // Build one offer card's data: truck owner account, truck and driver details
  const buildOffer = async (offerDoc: any): Promise<Offer> => {
    const offerData = offerDoc.data() || {};

    // ── Truck owner (the account that sent the offer) ──
    let ownerName = offerData.owner_name || '';
    let ownerPhone = 'N/A';
    let ownerRating = 0;
    let ownerTotalTrips = 0;

    if (offerData.owner_id) {
      const ownerData = await getFirstDoc([OWNERS_COL, 'users'], offerData.owner_id);
      if (ownerData) {
        ownerName =
          ownerName ||
          ownerData.companyName ||
          ownerData.name ||
          ownerData.owner_name ||
          '';
        ownerPhone = ownerData.phoneNumber || ownerData.phone || 'N/A';
        ownerRating = Number(ownerData.averageRating) || 0;
        ownerTotalTrips = Number(ownerData.totalTrips) || 0;
      }

      // Completed trips count (same rule as the owner's profile screen)
      if (!ownerTotalTrips) {
        try {
          const s = await firestore()
            .collection('trips')
            .where('owner_id', '==', offerData.owner_id)
            .where('status', '==', 'completed')
            .get();
          ownerTotalTrips = s.size;
        } catch {}
      }
    }

    // ── Truck ──
    let truckNumber = offerData.truck_number || 'N/A';
    let truckType = offerData.truck_type || 'N/A';
    let bodyType = offerData.body_type || 'N/A';
    let capacity = offerData.capacity || 0;

    if (offerData.truck_id) {
      const t = await getFirstDoc(['trucks'], offerData.truck_id);
      if (t) {
        truckNumber = t.truck_number || truckNumber;
        truckType = t.truck_type || truckType;
        bodyType = t.body_type || bodyType;
        capacity = t.capacity || capacity;
      }
    }

    // ── Driver (optional on company offers) ──
    let driverName = offerData.driver_name || 'N/A';
    let driverExperience = offerData.driver_experience ? String(offerData.driver_experience) : 'N/A';
    let driverLicense = 'N/A';

    if (offerData.driver_id) {
      const d = await getFirstDoc(['drivers', 'users'], offerData.driver_id);
      if (d) {
        driverName = d.name || driverName;
        driverExperience = d.experience ? String(d.experience) : driverExperience;
        driverLicense = d.license_number || d.licenseNumber || 'N/A';
      }
    }

    return {
      id: offerDoc.id,
      owner_id: offerData.owner_id || '',
      owner_name: ownerName || 'Unknown Owner',
      owner_phone: ownerPhone,
      owner_rating: ownerRating,
      owner_total_trips: ownerTotalTrips,
      price: Number(offerData.price) || 0,
      truck_id: offerData.truck_id || '',
      truck_number: truckNumber,
      truck_type: truckType,
      body_type: bodyType,
      capacity,
      driver_id: offerData.driver_id || '',
      driver_name: driverName,
      driver_experience: driverExperience,
      driver_license: driverLicense,
      comments: offerData.comments || '',
    };
  };

  useEffect(() => {
    if (!bookingId) {
      Alert.alert('Error', 'No booking ID provided');
      navigation.goBack();
      setLoading(false);
      return;
    }

    if (!userId) {
      Alert.alert('Error', 'Please login first');
      navigation.goBack();
      setLoading(false);
      return;
    }

    isMountedRef.current = true;

    // Booking listener
    unsubscribeBookingRef.current = firestore()
      .collection('bookings')
      .doc(bookingId)
      .onSnapshot((docSnap: any) => {
        if (!isMountedRef.current) return;

        if (docExists(docSnap)) {
          const data = docSnap.data() || {};

          const updatedBooking = {
            id: docSnap.id,
            pickup_location: data.pickup_location || data.pickupLocation || '',
            dropoff_location: data.dropoff_location || data.dropoffLocation || '',
            pickup_date: data.pickup_date || data.pickupDate,
            goods_type: data.goods_type || data.goodsType || '',
            weight: data.weight || 0,
            truck_type_needed: data.truck_type_needed || data.truckTypeNeeded || '',
            body_type: data.body_type || data.bodyType || '',
            contact_person: data.contact_person || '',
            contact_phone: data.contact_phone || '',
            budget: data.budget || null,
            instructions: data.instructions || '',
            status: data.status || 'active',
            trip_id: data.trip_id || null,
            confirmed_offer_id: data.confirmed_offer_id || null,
            confirmed_price: data.confirmed_price || null,
          } as Booking;

          setBooking(updatedBooking);
          setLoading(false);
        } else {
          Alert.alert('Error', 'Booking not found');
          navigation.goBack();
          setLoading(false);
        }
      }, (error: any) => {
        console.error('Error fetching booking:', error);
        if (isMountedRef.current) {
          Alert.alert('Error', 'Failed to load booking: ' + error.message);
          setLoading(false);
        }
      });

    // Offers listener
    unsubscribeOffersRef.current = firestore()
      .collection('offers')
      .where('booking_id', '==', bookingId)
      .where('status', '==', 'pending')
      .onSnapshot(async (snapshot: any) => {
        if (!isMountedRef.current) return;

        const seq = ++offersSeq.current;

        const results = await Promise.all(
          snapshot.docs.map(async (offerDoc: any) => {
            try {
              return await buildOffer(offerDoc);
            } catch (err) {
              console.error('Error processing offer:', offerDoc.id, err);
              return null;
            }
          }),
        );

        if (!isMountedRef.current || seq !== offersSeq.current) return;

        const offersList = results.filter(Boolean) as Offer[];
        offersList.sort((a, b) => (a.price || 0) - (b.price || 0));
        setOffers(offersList);
      }, (error: any) => {
        console.error('Error fetching offers:', error);
      });

    return () => {
      isMountedRef.current = false;
      cleanup();
    };
  }, [bookingId, userId, navigation]);

  const handleAcceptOffer = async (offer: Offer) => {
    if (!userId || !bookingId || !booking) return;

    setAcceptingOffer(offer.id);

    try {
      await firestore().collection('offers').doc(offer.id).update({
        status: 'accepted',
        updated_at: firestore.FieldValue.serverTimestamp(),
      });

      const tripData = {
        booking_id: bookingId,
        offer_id: offer.id,
        company_id: userId,
        owner_id: offer.owner_id,
        truck_id: offer.truck_id,
        driver_id: offer.driver_id,
        price: offer.price,
        status: 'confirmed',
        created_at: firestore.FieldValue.serverTimestamp(),
        pickup_location: booking.pickup_location,
        dropoff_location: booking.dropoff_location,
        goods_type: booking.goods_type,
        weight: booking.weight,
        pickup_date: booking.pickup_date || null,
      };

      const tripRef = await firestore().collection('trips').add(tripData);
      const tripId = tripRef.id;

      await firestore().collection('bookings').doc(bookingId).update({
        status: 'confirmed',
        confirmed_offer_id: offer.id,
        confirmed_price: offer.price,
        confirmed_at: firestore.FieldValue.serverTimestamp(),
        trip_id: tripId,
      });

      for (const otherOffer of offers) {
        if (otherOffer.id !== offer.id) {
          await firestore().collection('offers').doc(otherOffer.id).update({
            status: 'rejected',
            updated_at: firestore.FieldValue.serverTimestamp(),
          });
        }
      }

      Alert.alert('Success', `Offer accepted! Trip confirmed with ${offer.owner_name}`);
      navigation.navigate('TripDetails' as never, { tripId } as never);

    } catch (error: any) {
      console.error('Error accepting offer:', error);
      Alert.alert('Error', 'Failed to accept offer: ' + error.message);
    } finally {
      setAcceptingOffer(null);
    }
  };

  const handleCancelBooking = async () => {
    if (!bookingId) return;

    setCancelling(true);

    try {
      await firestore().collection('bookings').doc(bookingId).update({
        status: 'cancelled',
        cancelled_at: firestore.FieldValue.serverTimestamp(),
      });

      Alert.alert('Success', 'Booking cancelled successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Error cancelling booking:', error);
      Alert.alert('Error', 'Failed to cancel booking');
    } finally {
      setCancelling(false);
      setShowCancelModal(false);
    }
  };

  const formatDate = (date: any) => {
    if (!date) return 'Date not set';
    if (date.toDate) {
      return date.toDate().toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
    return new Date(date).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const makePhoneCall = (phoneNumber: string) => {
    if (!phoneNumber || phoneNumber === 'N/A') {
      Alert.alert('Not available', 'Phone number not available');
      return;
    }
    Linking.openURL(`tel:${phoneNumber}`);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Booking Details</Text>
        <Text style={styles.loadingSubtitle}>Please wait...</Text>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <Ionicons name="alert-circle-outline" size={48} color={C.red} />
        <Text style={styles.loadingTitle}>Booking Not Found</Text>
        <Text style={styles.loadingSubtitle}>Booking ID: {bookingId || 'Not provided'}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.emptyButton}>
          <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.emptyButtonGradient}>
            <Text style={styles.emptyButtonText}>Go Back</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <SafeAreaView style={styles.safeArea}>
        {/* Animated Header */}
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
            <Text style={styles.headerTitle}>Booking Details</Text>
            <View style={styles.headerRightPlaceholder} />
          </LinearGradient>
          <LinearGradient
            colors={[C.neonGreen, C.accent, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.headerLine}
          />
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Animated.View style={{ opacity: contentFade, transform: [{ translateY: contentSlide }] }}>
            {/* Route Header */}
            <SectionCard delay={100}>
              <LinearGradient colors={[C.accent, C.cyan]} style={styles.routeCard}>
                <View style={styles.routeRow}>
                  <View style={styles.locationContainer}>
                    <Ionicons name="location-outline" size={20} color={C.textPrimary} />
                    <Text style={styles.routeLocation} numberOfLines={1}>{booking.pickup_location}</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={20} color={C.textPrimary} />
                  <View style={styles.locationContainer}>
                    <Ionicons name="flag-outline" size={20} color={C.textPrimary} />
                    <Text style={styles.routeLocation} numberOfLines={1}>{booking.dropoff_location}</Text>
                  </View>
                </View>
                <View style={styles.dateRow}>
                  <Ionicons name="calendar-outline" size={16} color={C.textSecondary} />
                  <Text style={styles.dateText}>Pickup: {formatDate(booking.pickup_date)}</Text>
                </View>
              </LinearGradient>
            </SectionCard>

            {/* Trip Requirements */}
            <SectionCard delay={200}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconWrap}>
                  <Ionicons name="cube-outline" size={16} color={C.neonGreen} />
                </View>
                <Text style={styles.sectionTitle}>Trip Requirements</Text>
              </View>
              <InfoRow icon="cube-outline" label="Goods Type" value={booking.goods_type} iconColor={C.neonPurple} />
              <InfoRow icon="fitness-outline" label="Weight" value={`${booking.weight} tons`} iconColor={C.accent} />
              <InfoRow icon="car-outline" label="Truck Required" value={`${booking.truck_type_needed} • ${booking.body_type}`} iconColor={C.neonGreen} />
              {!!booking.budget && (
                <InfoRow icon="cash-outline" label="Your Budget" value={`PKR ${booking.budget.toLocaleString()}`} iconColor={C.star} />
              )}
            </SectionCard>

            {/* Contact Information */}
            <SectionCard delay={300}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconWrap}>
                  <Ionicons name="call-outline" size={16} color={C.neonGreen} />
                </View>
                <Text style={styles.sectionTitle}>Contact Information</Text>
              </View>
              <InfoRow icon="person-outline" label="Contact Person" value={booking.contact_person} iconColor={C.accent} />
              <TouchableOpacity onPress={() => makePhoneCall(booking.contact_phone)}>
                <InfoRow icon="call-outline" label="Phone" value={booking.contact_phone} iconColor={C.green} />
              </TouchableOpacity>
              {!!booking.instructions && (
                <View style={styles.instructionsContainer}>
                  <Text style={styles.instructionsLabel}>Instructions</Text>
                  <Text style={styles.instructionsText}>{booking.instructions}</Text>
                </View>
              )}
            </SectionCard>

            {/* Offers Section */}
            {offers.length > 0 && (
              <SectionCard delay={400}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIconWrap}>
                    <Ionicons name="pricetag-outline" size={16} color={C.neonGreen} />
                  </View>
                  <Text style={styles.sectionTitle}>Received Offers ({offers.length})</Text>
                </View>
                {offers.map((offer, index) => (
                  <OfferCard
                    key={offer.id}
                    offer={offer}
                    index={index}
                    onAccept={() => handleAcceptOffer(offer)}
                    onViewDetails={() => navigation.navigate('OfferDetails' as never, { offerId: offer.id } as never)}
                    onCall={() => makePhoneCall(offer.owner_phone)}
                    accepting={acceptingOffer === offer.id}
                  />
                ))}
              </SectionCard>
            )}

            {/* No Offers Message */}
            {booking.status === 'active' && offers.length === 0 && (
              <SectionCard delay={400}>
                <View style={styles.noOffersContainer}>
                  <Ionicons name="time-outline" size={40} color={C.textMuted} />
                  <Text style={styles.noOffersTitle}>No offers yet</Text>
                  <Text style={styles.noOffersText}>
                    Truck owners will send you offers soon. You'll be notified when offers arrive.
                  </Text>
                </View>
              </SectionCard>
            )}

            {/* Cancel Button */}
            {booking.status === 'active' && (
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowCancelModal(true)}
                disabled={cancelling}
              >
                <Text style={styles.cancelBtnText}>
                  {cancelling ? 'CANCELLING...' : 'CANCEL BOOKING'}
                </Text>
              </TouchableOpacity>
            )}

            {/* Footer */}
            <View style={styles.footer}>
              <PulseDot />
              <Text style={styles.footerText}>Live updates • Real-time tracking</Text>
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>

      {/* Cancel Confirmation Modal */}
      <Modal visible={showCancelModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHandle} />
            <Ionicons name="warning-outline" size={48} color={C.red} />
            <Text style={styles.modalTitle}>Cancel Booking?</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowCancelModal(false)}>
                <Text style={styles.modalCancelText}>GO BACK</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleCancelBooking}>
                <LinearGradient colors={[C.red, '#DC2626']} style={styles.modalConfirmGradient}>
                  <Text style={styles.modalConfirmText}>CANCEL BOOKING</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },

  loadingContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingTitle: { fontSize: 18, fontWeight: '700', color: C.textPrimary, marginTop: 8 },
  loadingSubtitle: { fontSize: 13, color: C.textMuted },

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
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: C.textPrimary, flex: 1, textAlign: 'center' },
  headerRightPlaceholder: { width: 42 },
  headerLine: { height: 2, width: '100%' },

  scrollContent: { paddingBottom: 40, paddingHorizontal: 16 },

  sectionCard: {
    backgroundColor: C.card,
    borderRadius: 18,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  sectionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: `${C.neonGreen}1A`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.textSecondary, letterSpacing: 0.3 },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)' },
  infoIconWrap: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: C.textMuted, marginBottom: 2 },
  infoValue: { fontSize: 14, color: C.textPrimary, fontWeight: '500' },

  routeCard: { borderRadius: 16, padding: 16 },
  routeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 8 },
  locationContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  routeLocation: { fontSize: 14, fontWeight: '600', color: C.textPrimary, flex: 1 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dateText: { fontSize: 12, color: C.textSecondary },

  instructionsContainer: { marginTop: 12, padding: 12, backgroundColor: C.surface, borderRadius: 12 },
  instructionsLabel: { fontSize: 11, color: C.textMuted, marginBottom: 4 },
  instructionsText: { fontSize: 13, color: C.textPrimary },

  cancelBtn: { backgroundColor: `${C.red}1A`, borderWidth: 1, borderColor: C.red, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8, marginBottom: 20 },
  cancelBtnText: { fontSize: 14, fontWeight: '700', color: C.red },

  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 20 },
  footerText: { fontSize: 11, color: C.textMuted, letterSpacing: 0.3 },

  pulseDotContainer: { width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  pulseDotOuter: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: C.neonGreen, opacity: 0.3 },
  pulseDotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.neonGreen },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { backgroundColor: C.surface, borderRadius: 24, padding: 24, width: SW - 48, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  modalHandle: { width: 40, height: 4, backgroundColor: C.border, borderRadius: 2, marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: C.textPrimary, marginTop: 12, marginBottom: 8 },
  modalMessage: { fontSize: 14, color: C.textSecondary, textAlign: 'center', marginBottom: 20 },
  modalButtons: { flexDirection: 'row', gap: 12, width: '100%' },
  modalCancelBtn: { flex: 1, backgroundColor: C.card, borderRadius: 12, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  modalCancelText: { fontSize: 14, fontWeight: '600', color: C.textSecondary },
  modalConfirmBtn: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  modalConfirmGradient: { paddingVertical: 12, alignItems: 'center' },
  modalConfirmText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  emptyButton: { borderRadius: 12, overflow: 'hidden', marginTop: 16 },
  emptyButtonGradient: { paddingHorizontal: 24, paddingVertical: 12 },
  emptyButtonText: { fontSize: 14, fontWeight: '700', color: C.bg },

  // Offer Card Styles
  offerCard: { backgroundColor: C.card, borderRadius: 16, marginBottom: 12, padding: 16, borderWidth: 1, borderColor: C.border },
  offerHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  ownerAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: `${C.purple}1A`, justifyContent: 'center', alignItems: 'center' },
  ownerAvatarText: { fontSize: 20, fontWeight: '700', color: C.purple },
  ownerInfo: { flex: 1 },
  ownerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' },
  ownerName: { fontSize: 16, fontWeight: '700', color: C.textPrimary },
  viewProfileBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: C.surface, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  viewProfileText: { fontSize: 10, color: C.textSecondary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 13, fontWeight: '600', color: C.textPrimary },
  tripCountText: { fontSize: 11, color: C.textMuted },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: `${C.green}1A`, justifyContent: 'center', alignItems: 'center' },
  priceContainer: { backgroundColor: C.surface, borderRadius: 12, padding: 12, marginBottom: 12 },
  priceLabel: { fontSize: 11, color: C.textMuted, marginBottom: 4 },
  priceValue: { fontSize: 20, fontWeight: '800', color: C.green },
  truckDriverRow: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  truckInfo: { flex: 1 },
  driverInfo: { flex: 1 },
  truckDriverLabel: { fontSize: 11, color: C.textMuted, marginBottom: 4 },
  truckDriverValue: { fontSize: 13, fontWeight: '600', color: C.textPrimary },
  truckDriverSub: { fontSize: 10, color: C.textMuted, marginTop: 2 },
  commentsContainer: { backgroundColor: `${C.accent}1A`, borderRadius: 8, padding: 10, marginBottom: 12 },
  commentsText: { fontSize: 12, color: C.accent, fontStyle: 'italic' },
  offerActions: { flexDirection: 'row', gap: 10 },
  viewDetailsBtn: { flex: 1, backgroundColor: C.surface, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  viewDetailsText: { fontSize: 12, fontWeight: '600', color: C.textSecondary },
  acceptBtn: { flex: 1, borderRadius: 10, overflow: 'hidden' },
  acceptBtnGradient: { paddingVertical: 12, alignItems: 'center' },
  acceptBtnText: { fontSize: 12, fontWeight: '800', color: C.bg },

  // No Offers
  noOffersContainer: { alignItems: 'center', paddingVertical: 24, gap: 12 },
  noOffersTitle: { fontSize: 16, fontWeight: '700', color: C.textSecondary },
  noOffersText: { fontSize: 13, color: C.textMuted, textAlign: 'center' },
});
