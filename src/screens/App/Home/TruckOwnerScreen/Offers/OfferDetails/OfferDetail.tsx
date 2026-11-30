// screens/owner/OwnerOfferDetails.tsx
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
import styles, { C } from './style';

interface OfferDetails {
  id: string;
  booking_id: string;
  price: number;
  status: string;
  isDriverOffer: boolean;
  cancelledByOwner: boolean;
  message?: string;
  created_at: any;
  responded_at?: any;
  // Booking
  pickup_location: string;
  dropoff_location: string;
  pickup_date: any;
  goods_type: string;
  weight: number;
  truck_type: string;
  budget_min: number;
  budget_max?: number;
  description?: string;
  // Company
  company_id: string;
  company_name: string;
  company_phone?: string;
  // Resources
  truck_number?: string;
  driver_name?: string;
  // Trip
  trip_id?: string;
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

const formatDate = (v: any) => {
  const d = toDate(v);
  if (!d) return 'Not specified';
  return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatDateTime = (v: any) => {
  const d = toDate(v);
  if (!d) return 'Not specified';
  return d.toLocaleString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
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

// ─── Section Card ─────────────────────────────────────────────────────────────
const SectionCard: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: any;
  title?: string;
  icon?: string;
}> = ({ children, delay = 0, style, title, icon }) => {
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
      {!!title && (
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconWrap}>
            <Ionicons name={icon || 'information-circle-outline'} size={16} color={C.neonGreen} />
          </View>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
      )}
      {children}
    </Animated.View>
  );
};

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.fieldBlock}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <Text style={styles.fieldValue}>{value}</Text>
  </View>
);

export default function OwnerOfferDetails() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const offerId: string | undefined = route.params?.offerId || route.params?.id;
  const ownerId = auth().currentUser?.uid;

  const [offer, setOffer] = useState<OfferDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const seq = useRef(0);
  const doneRef = useRef(false); // set after cancel so the listener doesn't re-render a stale screen

  const headerFade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  // ── Realtime offer (status changes when the company accepts/rejects) ──
  useEffect(() => {
    if (!offerId || !ownerId) {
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
            Alert.alert('Error', 'Offer not found');
            navigation.goBack();
            return;
          }

          const o: any = snap.data() || {};

          // Only the owner who sent this offer can see it
          if (o.owner_id !== ownerId) {
            Alert.alert('Error', 'Unauthorized access');
            navigation.goBack();
            return;
          }

          try {
            const bookingData = o.booking_id ? await getFirstDoc(['bookings'], o.booking_id) : null;
            const companyId = bookingData?.company_id || bookingData?.companyId || '';

            const [companyData, truckData, driverData] = await Promise.all([
              companyId ? getFirstDoc(['companyOwners', 'users'], companyId) : null,
              o.truck_id ? getFirstDoc(['trucks'], o.truck_id) : null,
              o.driver_id ? getFirstDoc(['drivers', 'users'], o.driver_id) : null,
            ]);

            // Trip created from this offer (when accepted)
            let tripId = '';
            if (o.status === 'accepted') {
              try {
                const t = await firestore().collection('trips').where('offer_id', '==', snap.id).get();
                if (!t.empty) tripId = t.docs[0].id;
              } catch {}
              if (!tripId && bookingData?.trip_id) tripId = bookingData.trip_id;
            }

            if (mySeq !== seq.current) return;

            setOffer({
              id: snap.id,
              booking_id: o.booking_id,
              price: Number(o.price ?? o.driver_payment) || 0,
              status: o.status || 'pending',
              isDriverOffer: o.type === 'driver-offer',
              cancelledByOwner: !!o.cancelled_by_owner,
              message: o.comments || o.message || '',
              created_at: o.created_at || o.createdAt,
              responded_at: o.respondedAt || o.responded_at || o.updated_at,
              pickup_location: bookingData?.pickup_location || bookingData?.pickupLocation || 'Not specified',
              dropoff_location: bookingData?.dropoff_location || bookingData?.dropoffLocation || 'Not specified',
              pickup_date: bookingData?.pickup_date || bookingData?.pickupDate,
              goods_type: bookingData?.goods_type || bookingData?.goodsType || 'Not specified',
              weight: bookingData?.weight || 0,
              truck_type:
                [bookingData?.truck_type_needed || bookingData?.truck_type, bookingData?.body_type]
                  .filter(Boolean)
                  .join(' • ') || 'Not specified',
              budget_min: Number(bookingData?.budget_min ?? bookingData?.budget) || 0,
              budget_max: bookingData?.budget_max,
              description: bookingData?.description || bookingData?.instructions,
              company_id: companyId,
              company_name: companyData?.companyName || companyData?.name || 'Unknown Company',
              company_phone: companyData?.phoneNumber || companyData?.phone || bookingData?.contact_phone || '',
              truck_number: truckData?.truck_number || truckData?.truckNumber || o.truck_number || '',
              driver_name: driverData?.name || driverData?.driverName || o.driver_name || '',
              trip_id: tripId,
            });
            setLoading(false);
          } catch (error) {
            console.error('Error fetching offer details:', error);
            Alert.alert('Error', 'Failed to load offer details');
            setLoading(false);
          }
        },
        (error: any) => {
          console.error('Offer listener error:', error);
          setLoading(false);
        },
      );

    return () => unsub();
  }, [offerId, ownerId]);

  // ── Cancel a pending offer ──
  const doCancel = async () => {
    if (!offer) return;
    setCancelling(true);
    try {
      await firestore().collection('offers').doc(offer.id).update({
        status: 'rejected',
        cancelled_by_owner: true,
        respondedAt: firestore.FieldValue.serverTimestamp(),
      });
      doneRef.current = true;
      Alert.alert('Done', 'Offer cancelled successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Error cancelling offer:', error);
      Alert.alert('Error', 'Failed to cancel offer');
    } finally {
      setCancelling(false);
    }
  };

  const handleCancelOffer = () => {
    if (!offer || offer.status !== 'pending') return;
    Alert.alert('Cancel Offer', 'Are you sure you want to cancel this offer?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, Cancel', style: 'destructive', onPress: doCancel },
    ]);
  };

  const handleViewTrip = () => {
    if (!offer?.trip_id) {
      Alert.alert('Not ready', 'Trip not found for this offer');
      return;
    }
    navigation.navigate('OwnerTripDetails', { tripId: offer.trip_id });
  };

  const callCompany = () => {
    if (!offer?.company_phone) {
      Alert.alert('Not available', 'Company phone number not available');
      return;
    }
    Linking.openURL(`tel:${offer.company_phone}`);
  };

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

  if (!offer) {
    return (
      <View style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {renderHeader()}
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={C.star} />
          <Text style={styles.centerTitle}>Offer not found</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.primaryBtn}>
            <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.primaryBtnGrad}>
              <Text style={styles.primaryBtnText}>Back to My Offers</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const sc = statusConfig(offer.status);
  const hasResources = !!offer.truck_number || !!offer.driver_name;

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <SafeAreaView style={styles.safeArea}>
        {renderHeader()}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Status + price */}
          <SectionCard delay={50} style={[styles.statusCard, { borderLeftColor: sc.color }]}>
            <View style={styles.statusRow}>
              <View>
                <Text style={styles.smallLabel}>Offer Status</Text>
                <View style={[styles.statusPill, { backgroundColor: `${sc.color}1A`, borderColor: `${sc.color}55` }]}>
                  <Ionicons name={sc.icon} size={14} color={sc.color} />
                  <Text style={[styles.statusText, { color: sc.color }]}>{sc.label}</Text>
                </View>
              </View>
              <View>
                <Text style={styles.bigPrice}>PKR {offer.price.toLocaleString()}</Text>
                {offer.isDriverOffer && <Text style={styles.priceNote}>driver payment</Text>}
              </View>
            </View>
          </SectionCard>

          {/* Route */}
          <SectionCard delay={100} title="Route Details" icon="location-outline">
            <View style={styles.routeItem}>
              <View style={[styles.routeDot, { backgroundColor: `${C.green}1A` }]}>
                <Ionicons name="location" size={14} color={C.green} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Pickup Location</Text>
                <Text style={styles.fieldValue}>{offer.pickup_location}</Text>
              </View>
            </View>
            <View style={styles.routeConnector} />
            <View style={[styles.routeItem, { marginBottom: 0 }]}>
              <View style={[styles.routeDot, { backgroundColor: `${C.red}1A` }]}>
                <Ionicons name="flag" size={14} color={C.red} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Dropoff Location</Text>
                <Text style={styles.fieldValue}>{offer.dropoff_location}</Text>
              </View>
            </View>
          </SectionCard>

          {/* Company */}
          <SectionCard delay={150} title="Company Details" icon="business-outline">
            <View style={styles.rowBetween}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Field label="Company Name" value={offer.company_name} />
                {!!offer.company_phone && <Field label="Contact Number" value={offer.company_phone} />}
              </View>
              {!!offer.company_phone && (
                <TouchableOpacity style={styles.callBtn} onPress={callCompany}>
                  <Ionicons name="call" size={15} color={C.green} />
                  <Text style={styles.callBtnText}>Call</Text>
                </TouchableOpacity>
              )}
            </View>
          </SectionCard>

          {/* Load */}
          <SectionCard delay={200} title="Load Details" icon="cube-outline">
            <View style={styles.grid}>
              <View style={styles.gridItem}>
                <Field label="Goods Type" value={offer.goods_type} />
              </View>
              <View style={styles.gridItem}>
                <Field label="Weight" value={`${offer.weight} tons`} />
              </View>
              <View style={styles.gridItem}>
                <Field label="Truck Type Required" value={offer.truck_type} />
              </View>
              <View style={styles.gridItem}>
                <Field
                  label="Budget"
                  value={
                    offer.budget_min
                      ? `PKR ${offer.budget_min.toLocaleString()}${
                          offer.budget_max ? ` - ${Number(offer.budget_max).toLocaleString()}` : ''
                        }`
                      : 'Not specified'
                  }
                />
              </View>
            </View>
          </SectionCard>

          {/* Schedule */}
          <SectionCard delay={250} title="Schedule" icon="calendar-outline">
            <Field label="Pickup Date & Time" value={formatDateTime(offer.pickup_date)} />
          </SectionCard>

          {/* Your offer */}
          <SectionCard delay={300} title="Your Offer Details" icon="pricetag-outline">
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>{offer.isDriverOffer ? 'Driver Payment' : 'Proposed Price'}</Text>
              <Text style={styles.proposedPrice}>PKR {offer.price.toLocaleString()}</Text>
            </View>
            <Field label="Offer Sent" value={formatDateTime(offer.created_at)} />
            {!!offer.message && (
              <View>
                <Text style={styles.fieldLabel}>Your Message</Text>
                <View style={styles.messageBox}>
                  <Text style={styles.messageText}>{offer.message}</Text>
                </View>
              </View>
            )}
          </SectionCard>

          {/* Resources */}
          {hasResources && (
            <SectionCard delay={350} title="Assigned Resources" icon="people-outline">
              {!!offer.truck_number && <Field label="Truck Number" value={offer.truck_number} />}
              {!!offer.driver_name && <Field label="Driver" value={offer.driver_name} />}
            </SectionCard>
          )}

          {/* Description */}
          {!!offer.description && (
            <SectionCard delay={400} title="Additional Details" icon="document-text-outline">
              <Text style={styles.descText}>{offer.description}</Text>
            </SectionCard>
          )}

          {/* Actions */}
          {offer.status === 'pending' && (
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.dangerBtn, cancelling && styles.disabled]}
                onPress={handleCancelOffer}
                disabled={cancelling}
              >
                {cancelling ? (
                  <ActivityIndicator size="small" color={C.red} />
                ) : (
                  <Text style={styles.dangerText}>CANCEL OFFER</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {offer.status === 'accepted' && (
            <View>
              {!offer.driver_name && !offer.isDriverOffer && !!offer.booking_id && (
                <TouchableOpacity
                  style={[styles.primaryAction, { marginBottom: 10 }]}
                  onPress={() => navigation.navigate('SendOfferDriver', { bookingId: offer.booking_id })}
                >
                  <LinearGradient colors={[C.accent, '#3B82F6']} style={styles.primaryActionGrad}>
                    <Text style={styles.primaryActionText}>ASSIGN DRIVER TO TRIP</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.primaryAction, !offer.trip_id && styles.disabled]}
                onPress={handleViewTrip}
                disabled={!offer.trip_id}
              >
                <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.primaryActionGrad}>
                  <Text style={styles.primaryActionText}>VIEW TRIP DETAILS</Text>
                </LinearGradient>
              </TouchableOpacity>

              {!!offer.company_phone && (
                <TouchableOpacity style={styles.outlineAction} onPress={callCompany}>
                  <Text style={styles.outlineActionText}>Call Company</Text>
                </TouchableOpacity>
              )}

              {!offer.trip_id && <Text style={styles.hintText}>Trip details will be available soon</Text>}
            </View>
          )}

          {offer.status === 'rejected' && (
            <View style={styles.rejectedCard}>
              <Text style={styles.rejectedText}>
                {offer.cancelledByOwner
                  ? 'You cancelled this offer.'
                  : 'This offer was rejected by the company.'}
                {offer.responded_at ? ` ${offer.cancelledByOwner ? 'Cancelled' : 'Rejected'} on ${formatDate(offer.responded_at)}` : ''}
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
