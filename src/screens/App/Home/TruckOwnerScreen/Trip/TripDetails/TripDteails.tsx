// OwnerTripDetails/index.tsx

import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Modal,
  Alert, ActivityIndicator, StatusBar, Linking, KeyboardAvoidingView, Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { useNavigation, useRoute } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

const OWNERS_COL = 'truckowners';

interface TripData {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_coords?: { lat: number; lng: number };
  dropoff_coords?: { lat: number; lng: number };
  goods_type: string;
  weight: number;
  booking_price: number;
  driver_payment: number;
  status: string;
  driver_id: string;
  driver_name: string;
  driver_phone: string;
  truck_number: string;
  truck_type: string;
  body_type: string;
  created_at: any;
  started_at: any;
  completed_at: any;
  driver_location?: { lat: number; lng: number; timestamp: any; address?: string };
  company_name: string;
  estimated_arrival?: string;
  distance_remaining?: number;
  paused_at?: any;
  rating?: number;
}

interface Expense {
  id: string;
  type: string;
  amount: number;
  added_by_name: string;
  added_by_role: string;
  date: any;
  description?: string;
}

// Read first matching doc from a list of collections
const getFirstDoc = async (cols: string[], id: string): Promise<any | null> => {
  for (const c of cols) {
    try {
      const d = await firestore().collection(c).doc(id).get();
      if ((typeof d?.exists === 'function' ? (d.exists as any)() : !!d?.exists)) return d.data() || null;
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
  if (!d) return 'Not set';
  return d.toLocaleString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
};

const formatTime = (v: any) => {
  const d = toDate(v);
  if (!d) return 'Not available';
  return d.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
};

const OwnerTripDetails: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const tripId: string | undefined = route.params?.tripId || route.params?.id;
  const ownerId = auth().currentUser?.uid || '';

  const [trip, setTrip] = useState<TripData | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);

  const mapRef = useRef<MapView>(null);

  // â”€â”€ Realtime trip + expenses â”€â”€
  useEffect(() => {
    if (!tripId || !ownerId) {
      setLoading(false);
      return;
    }

    let alive = true;

    const unsubTrip = firestore().collection('trips').doc(tripId).onSnapshot(
      async snap => {
        if (!(typeof snap?.exists === 'function' ? (snap.exists as any)() : !!snap?.exists)) {
          if (alive) {
            Alert.alert('Error', 'Trip not found');
            navigation.goBack();
          }
          return;
        }
        const data: any = snap.data() || {};

        let driverName = 'Unknown';
        let driverPhone = 'N/A';
        if (data.driver_id) {
          const d = await getFirstDoc(['drivers', 'users'], data.driver_id);
          if (d) {
            driverName = d.name || d.driver_name || 'Unknown';
            driverPhone = d.phone || d.phoneNumber || 'N/A';
          }
        }

        let truckNumber = 'N/A';
        let truckType = 'N/A';
        let bodyType = 'N/A';
        if (data.truck_id) {
          const t = await getFirstDoc(['trucks'], data.truck_id);
          if (t) {
            truckNumber = t.truck_number || 'N/A';
            truckType = t.truck_type || 'N/A';
            bodyType = t.body_type || 'N/A';
          }
        }

        let companyName = 'Unknown Company';
        if (data.company_id) {
          const c = await getFirstDoc(['companyOwners', 'users'], data.company_id);
          if (c) companyName = c.companyName || c.name || 'Company';
        }

        if (!alive) return;

        setTrip({
          id: snap.id,
          pickup_location: data.pickup_location || '',
          dropoff_location: data.dropoff_location || '',
          pickup_coords: data.pickup_coords,
          dropoff_coords: data.dropoff_coords,
          goods_type: data.goods_type || '',
          weight: data.weight || 0,
          booking_price: data.booking_price || data.booking_amount || data.price || 0,
          driver_payment: data.driver_payment || data.agreed_price || 0,
          status: data.status || 'confirmed',
          driver_id: data.driver_id,
          driver_name: driverName,
          driver_phone: driverPhone,
          truck_number: truckNumber,
          truck_type: truckType,
          body_type: bodyType,
          created_at: data.created_at,
          started_at: data.started_at || data.startedAt,
          completed_at: data.completed_at,
          driver_location: data.driver_location,
          company_name: companyName,
          estimated_arrival: data.estimated_arrival,
          distance_remaining: data.distance_remaining,
          paused_at: data.paused_at,
          rating: data.rating,
        });
        setLoading(false);
      },
      err => {
        console.error('trip listener:', err);
        setLoading(false);
      },
    );

    // No orderBy here (avoids needing a composite index) â€” sorted below
    const unsubExpenses = firestore()
      .collection('expenses')
      .where('tripId', '==', tripId)
      .onSnapshot(
        async snapshot => {
          const list: (Expense & { _ts: number })[] = await Promise.all(
            snapshot.docs.map(async d => {
              const data: any = d.data();
              let addedByName = 'Unknown';
              if (data.addedBy) {
                const u = await getFirstDoc([OWNERS_COL, 'drivers', 'companyOwners', 'users'], data.addedBy);
                if (u) addedByName = u.name || u.companyName || u.owner_name || 'User';
              }
              return {
                id: d.id,
                type: data.type || 'Other',
                amount: Number(data.amount) || 0,
                added_by_name: addedByName,
                added_by_role: data.addedByRole || 'unknown',
                date: data.createdAt,
                description: data.description,
                _ts: toDate(data.createdAt)?.getTime() || 0,
              };
            }),
          );
          list.sort((a, b) => b._ts - a._ts);
          if (alive) setExpenses(list);
        },
        err => console.error('expenses listener:', err),
      );

    return () => {
      alive = false;
      unsubTrip();
      unsubExpenses();
    };
  }, [tripId, ownerId]);

  // Follow driver on map
  useEffect(() => {
    if (trip?.status === 'in-progress' && trip.driver_location) {
      mapRef.current?.animateToRegion(
        {
          latitude: trip.driver_location.lat,
          longitude: trip.driver_location.lng,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        },
        600,
      );
    }
  }, [trip?.driver_location?.lat, trip?.driver_location?.lng, trip?.status]);

  // â”€â”€ Rating â”€â”€
  const submitRatingAndFeedback = async () => {
    if (!trip || rating === 0) {
      Alert.alert('Error', 'Please provide a rating');
      return;
    }
    setSubmittingRating(true);
    try {
      // status stays "completed" so trip counts on profile don't break
      await firestore().collection('trips').doc(trip.id).update({
        rating,
        feedback,
        rated: true,
        rated_at: firestore.FieldValue.serverTimestamp(),
      });

      await firestore().collection('notifications').add({
        user_id: trip.driver_id,
        type: 'rating-received',
        title: 'New Rating Received',
        message: `You received a ${rating}-star rating for trip from ${trip.pickup_location} to ${trip.dropoff_location}.${feedback ? ` Feedback: ${feedback}` : ''}`,
        related_id: trip.id,
        read: false,
        created_at: firestore.FieldValue.serverTimestamp(),
      });

      setShowRatingModal(false);
      setRating(0);
      setFeedback('');
      Alert.alert('Thank you', 'Thank you for your feedback!');
    } catch (error: any) {
      console.error('Error submitting rating:', error);
      Alert.alert('Error', 'Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  // â”€â”€ Calculations â”€â”€
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const bookingPrice = trip?.booking_price || 0;
  const driverPayment = trip?.driver_payment || 0;
  const ownerRevenue = bookingPrice - driverPayment;
  const netProfit = ownerRevenue - totalExpenses;

  const getTripDuration = () => {
    const start = toDate(trip?.started_at);
    if (!start) return null;
    const end = toDate(trip?.completed_at) || new Date();
    const ms = end.getTime() - start.getTime();
    return {
      hours: Math.floor(ms / 3600000),
      minutes: Math.floor((ms % 3600000) / 60000),
      totalMs: ms,
    };
  };

  const getDelayInfo = () => {
    if (!trip?.started_at || !trip?.completed_at) return null;
    const d = getTripDuration();
    if (!d) return null;
    const expectedMs = 8 * 3600000;
    const diff = d.totalMs - expectedMs;
    if (diff === 0) return null;
    const abs = Math.abs(diff);
    return {
      isDelayed: diff > 0,
      hours: Math.floor(abs / 3600000),
      mins: Math.floor((abs % 3600000) / 60000),
    };
  };

  const getStatusBadge = () => {
    if (!trip) return null;
    switch (trip.status) {
      case 'confirmed':
        return { text: 'Confirmed - Waiting for driver', color: C.neonBlue, icon: 'time-outline' };
      case 'in-progress':
        return { text: 'In Progress - On the way', color: C.orange, icon: 'navigate-outline' };
      case 'paused':
        return { text: 'Paused by driver', color: C.star, icon: 'warning-outline' };
      case 'completed':
        return { text: 'Completed - Delivery done', color: C.green, icon: 'checkmark-circle-outline' };
      case 'rated':
        return { text: 'Completed & Rated', color: C.purple, icon: 'star-outline' };
      default:
        return { text: trip.status, color: C.textSecondary, icon: 'time-outline' };
    }
  };

  const callDriver = () => {
    if (!trip || trip.driver_phone === 'N/A') {
      Alert.alert('Not available', 'Driver phone number not available');
      return;
    }
    Linking.openURL(`tel:${trip.driver_phone}`);
  };

  // â”€â”€ Loading / not found â”€â”€
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Trip</Text>
        <Text style={styles.loadingSubtitle}>Please wait...</Text>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <Ionicons name="alert-circle-outline" size={42} color={C.red} />
        <Text style={styles.loadingTitle}>Trip not found</Text>
        <TouchableOpacity style={styles.backHomeBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backHomeText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const badge = getStatusBadge();
  const duration = getTripDuration();
  const delayInfo = getDelayInfo();
  const showMap = trip.status === 'in-progress' || trip.status === 'confirmed';
  const alreadyRated = !!trip.rating || trip.status === 'rated';
  const canRate = trip.status === 'completed' && !alreadyRated;
  const canAddExpense = trip.status !== 'completed' && trip.status !== 'rated';

  const mapCenter = trip.driver_location && trip.status === 'in-progress'
    ? { latitude: trip.driver_location.lat, longitude: trip.driver_location.lng }
    : trip.pickup_coords
      ? { latitude: trip.pickup_coords.lat, longitude: trip.pickup_coords.lng }
      : { latitude: 30.3753, longitude: 69.3451 };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
      <View style={styles.headerWrapper}>
        <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <View style={styles.backBtnInner}>
              <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
            </View>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Trip Details</Text>
          </View>
          <View style={styles.headerSpacer} />
        </LinearGradient>
        <LinearGradient
          colors={[C.neonGreen, C.accent, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.headerLine}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Map */}
        {showMap && (
          <View style={styles.mapCard}>
            {trip.pickup_coords ? (
              <MapView
                ref={mapRef}
                style={styles.map}
                mapType={Platform.OS === 'android' ? 'none' : 'standard'}
                initialRegion={{ ...mapCenter, latitudeDelta: 0.2, longitudeDelta: 0.2 }}
              >
                {Platform.OS === 'android' && (
                  <UrlTile urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} />
                )}
                <Marker
                  coordinate={{ latitude: trip.pickup_coords.lat, longitude: trip.pickup_coords.lng }}
                  title="Pickup"
                  description={trip.pickup_location}
                  pinColor="green"
                />
                {trip.dropoff_coords && (
                  <Marker
                    coordinate={{ latitude: trip.dropoff_coords.lat, longitude: trip.dropoff_coords.lng }}
                    title="Dropoff"
                    description={trip.dropoff_location}
                    pinColor="red"
                  />
                )}
                {trip.driver_location && trip.status === 'in-progress' && (
                  <Marker
                    coordinate={{ latitude: trip.driver_location.lat, longitude: trip.driver_location.lng }}
                    title={`Driver: ${trip.driver_name}`}
                    description="Current location"
                  >
                    <View style={styles.driverMarker}>
                      <MaterialCommunityIcons name="truck" size={18} color={C.bg} />
                    </View>
                  </Marker>
                )}
              </MapView>
            ) : (
              <View style={styles.mapPlaceholder}>
                <Ionicons name="map-outline" size={28} color={C.textMuted} />
                <Text style={styles.mapPlaceholderText}>Map coordinates not available</Text>
              </View>
            )}
            <View style={styles.mapFooter}>
              {trip.status === 'in-progress' && trip.driver_location ? (
                <Text style={[styles.mapFooterText, { color: C.green }]}>ðŸŸ¢ Live Tracking - Driver moving</Text>
              ) : trip.status === 'in-progress' ? (
                <Text style={[styles.mapFooterText, { color: C.star }]}>â³ Waiting for location update...</Text>
              ) : (
                <Text style={[styles.mapFooterText, { color: C.textMuted }]}>ðŸ“ Route preview - Trip not started yet</Text>
              )}
            </View>
          </View>
        )}

        {/* Route hero */}
        <LinearGradient colors={[`${C.accent}55`, `${C.neonGreen}22`]} style={styles.routeCard}>
          <View style={styles.routeRow}>
            <View style={styles.routeCol}>
              <Text style={styles.routeLabel}>From</Text>
              <Text style={styles.routeCity} numberOfLines={2}>{trip.pickup_location}</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={C.neonGreen} style={styles.routeArrow} />
            <View style={styles.routeColRight}>
              <Text style={styles.routeLabel}>To</Text>
              <Text style={[styles.routeCity, { textAlign: 'right' }]} numberOfLines={2}>{trip.dropoff_location}</Text>
            </View>
          </View>

          {trip.status === 'completed' && delayInfo && (
            <View style={[styles.infoBanner, { backgroundColor: delayInfo.isDelayed ? `${C.red}55` : `${C.green}55` }]}>
              <View style={styles.infoBannerRow}>
                <Text style={styles.infoBannerLabel}>
                  {delayInfo.isDelayed ? 'âš ï¸ Delivery Delayed by:' : 'âœ… Delivered Early by:'}
                </Text>
                <Text style={styles.infoBannerValue}>{delayInfo.hours}h {delayInfo.mins}m</Text>
              </View>
            </View>
          )}

          {trip.status === 'in-progress' && trip.estimated_arrival && (
            <View style={[styles.infoBanner, { backgroundColor: `${C.accent}55` }]}>
              <View style={styles.infoBannerRow}>
                <Text style={styles.infoBannerLabel}>â±ï¸ Estimated Arrival:</Text>
                <Text style={styles.infoBannerValue}>{trip.estimated_arrival}</Text>
              </View>
              {!!trip.distance_remaining && (
                <View style={[styles.infoBannerRow, { marginTop: 4 }]}>
                  <Text style={styles.infoBannerLabel}>ðŸ“ Distance Remaining:</Text>
                  <Text style={styles.infoBannerValue}>{trip.distance_remaining.toFixed(1)} km</Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.routeMetaRow}>
            <View style={styles.routeMetaItem}>
              <Ionicons name="cube-outline" size={16} color={C.textSecondary} />
              <Text style={styles.routeMetaText}>{trip.goods_type}, {trip.weight} tons</Text>
            </View>
            <View style={styles.routeMetaItem}>
              <Ionicons name="cash-outline" size={16} color={C.neonGreen} />
              <Text style={styles.routePrice}>PKR {bookingPrice.toLocaleString()}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Status */}
        <View style={styles.sectionCard}>
          <View style={styles.statusRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.statusLabel}>Trip Status</Text>
              {badge && (
                <View style={[styles.statusPill, { backgroundColor: `${badge.color}20` }]}>
                  <Ionicons name={badge.icon} size={15} color={badge.color} />
                  <Text style={[styles.statusPillText, { color: badge.color }]}>{badge.text}</Text>
                </View>
              )}
            </View>
            <View style={styles.companyWrap}>
              <Text style={styles.statusLabel}>Company</Text>
              <Text style={styles.companyName} numberOfLines={2}>{trip.company_name}</Text>
            </View>
          </View>

          {trip.status === 'in-progress' && trip.driver_location && (
            <View style={styles.statusExtra}>
              <View style={styles.statusExtraRow}>
                <Ionicons name="navigate-outline" size={14} color={C.textSecondary} />
                <Text style={styles.statusExtraText}>
                  Last location update: {formatTime(trip.driver_location.timestamp)}
                </Text>
              </View>
              {!!trip.driver_location.address && (
                <Text style={styles.statusExtraSub}>{trip.driver_location.address}</Text>
              )}
            </View>
          )}

          {trip.status === 'paused' && (
            <View style={styles.statusExtra}>
              <View style={styles.statusExtraRow}>
                <Ionicons name="warning-outline" size={14} color={C.star} />
                <Text style={[styles.statusExtraText, { color: C.star }]}>Driver has paused this trip</Text>
              </View>
              {!!trip.paused_at && (
                <Text style={styles.statusExtraSub}>Paused at: {formatTime(trip.paused_at)}</Text>
              )}
            </View>
          )}
        </View>

        {/* Timeline */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="calendar-outline" size={15} color={C.neonGreen} />
            </View>
            <Text style={styles.sectionTitle}>Trip Timeline</Text>
          </View>

          <View style={styles.timelineItem}>
            <View style={[styles.timelineIcon, { backgroundColor: `${C.green}20` }]}>
              <Ionicons name="time-outline" size={16} color={C.green} />
            </View>
            <View>
              <Text style={styles.timelineTitle}>Booking Created</Text>
              <Text style={styles.timelineSub}>{formatDate(trip.created_at)}</Text>
            </View>
          </View>

          {!!trip.started_at && (
            <View style={styles.timelineItem}>
              <View style={[styles.timelineIcon, { backgroundColor: `${C.orange}20` }]}>
                <Ionicons name="navigate-outline" size={16} color={C.orange} />
              </View>
              <View>
                <Text style={styles.timelineTitle}>Trip Started</Text>
                <Text style={styles.timelineSub}>{formatDate(trip.started_at)}</Text>
              </View>
            </View>
          )}

          {!!trip.completed_at && (
            <View style={[styles.timelineItem, { marginBottom: 0 }]}>
              <View style={[styles.timelineIcon, { backgroundColor: `${C.green}20` }]}>
                <Ionicons name="checkmark-circle-outline" size={16} color={C.green} />
              </View>
              <View>
                <Text style={styles.timelineTitle}>Trip Completed</Text>
                <Text style={styles.timelineSub}>{formatDate(trip.completed_at)}</Text>
                {!!duration && (
                  <Text style={styles.timelineMeta}>Total duration: {duration.hours}h {duration.minutes}m</Text>
                )}
              </View>
            </View>
          )}
        </View>

        {/* Driver & Truck */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconWrap}>
              <MaterialCommunityIcons name="truck-outline" size={16} color={C.accent} />
            </View>
            <Text style={styles.sectionTitle}>Driver & Vehicle Details</Text>
          </View>

          <View style={styles.innerBox}>
            <View style={styles.driverRow}>
              <View style={styles.driverLeft}>
                <View style={styles.driverAvatar}>
                  <Ionicons name="person-outline" size={20} color={C.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.smallLabel}>Driver</Text>
                  <Text style={styles.bigValue} numberOfLines={1}>{trip.driver_name}</Text>
                  <Text style={styles.subValue}>{trip.driver_phone}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.callChip} onPress={callDriver}>
                <Ionicons name="call" size={13} color={C.bg} />
                <Text style={styles.callChipText}>Call</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.innerBox, { marginBottom: 0 }]}>
            <Text style={styles.smallLabel}>Truck Details</Text>
            <Text style={styles.bigValue}>{trip.truck_number}</Text>
            <Text style={styles.subValue}>{trip.truck_type} â€¢ {trip.body_type}</Text>
          </View>
        </View>

        {/* Expenses */}
        <View style={styles.sectionCard}>
          <View style={[styles.sectionHeader, styles.sectionHeaderBetween]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="receipt-outline" size={15} color={C.red} />
              </View>
              <Text style={styles.sectionTitle}>Expenses</Text>
            </View>
            {canAddExpense && (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => navigation.navigate('AddExpense', { tripId: trip.id })}
              >
                <Ionicons name="add" size={14} color={C.neonBlue} />
                <Text style={styles.addBtnText}>ADD</Text>
              </TouchableOpacity>
            )}
          </View>

          {expenses.length === 0 ? (
            <Text style={styles.emptyText}>No expenses added yet</Text>
          ) : (
            expenses.map(exp => (
              <View key={exp.id} style={styles.expenseRow}>
                <View style={styles.expenseLeft}>
                  <Text style={styles.expenseType}>{exp.type}</Text>
                  <Text style={styles.expenseMeta}>
                    {exp.added_by_name} ({exp.added_by_role === 'driver' ? 'Driver' : 'Owner'}) â€¢ {formatDate(exp.date)}
                  </Text>
                  {!!exp.description && <Text style={styles.expenseDesc}>{exp.description}</Text>}
                </View>
                <Text style={styles.expenseAmount}>PKR {exp.amount.toLocaleString()}</Text>
              </View>
            ))
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Expenses:</Text>
            <Text style={styles.totalValue}>PKR {totalExpenses.toLocaleString()}</Text>
          </View>
        </View>

        {/* Financial Summary */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="wallet-outline" size={15} color={C.neonGreen} />
            </View>
            <Text style={styles.sectionTitle}>Financial Summary</Text>
          </View>

          <View style={styles.finRow}>
            <Text style={styles.finLabel}>Booking Amount (From Company):</Text>
            <Text style={[styles.finValue, { color: C.neonBlue }]}>PKR {bookingPrice.toLocaleString()}</Text>
          </View>
          <View style={[styles.finRow, styles.finRowBorder]}>
            <Text style={styles.finLabel}>Driver Fixed Payment:</Text>
            <Text style={[styles.finValue, { color: C.orange }]}>- PKR {driverPayment.toLocaleString()}</Text>
          </View>
          <View style={[styles.finRow, { paddingLeft: 12, marginTop: 8 }]}>
            <Text style={styles.finLabel}>Owner Revenue:</Text>
            <Text style={[styles.finValue, { color: C.textPrimary }]}>PKR {ownerRevenue.toLocaleString()}</Text>
          </View>
          <View style={styles.finRow}>
            <Text style={styles.finLabel}>Total Expenses:</Text>
            <Text style={[styles.finValue, { color: C.red }]}>- PKR {totalExpenses.toLocaleString()}</Text>
          </View>

          <View style={styles.profitBox}>
            <View style={styles.finRow}>
              <Text style={styles.profitLabel}>Owner Net Profit:</Text>
              <Text style={[styles.profitValue, { color: netProfit >= 0 ? C.neonGreen : C.red }]}>
                PKR {netProfit.toLocaleString()}
              </Text>
            </View>
            <Text style={styles.finNote}>Calculation: (Booking Amount - Driver Payment) - Expenses = Profit</Text>
            <Text style={styles.finNote}>
              Driver gets fixed PKR {driverPayment.toLocaleString()} regardless of expenses
            </Text>
          </View>
        </View>

        {/* Rate */}
        {canRate && (
          <TouchableOpacity style={styles.rateBtn} onPress={() => setShowRatingModal(true)}>
            <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.rateBtnGrad}>
              <Ionicons name="star" size={18} color={C.bg} />
              <Text style={styles.rateBtnText}>Rate This Trip</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
        {alreadyRated && (
          <View style={styles.ratedBox}>
            <Ionicons name="star" size={16} color={C.purple} />
            <Text style={styles.ratedText}>You rated this trip{trip.rating ? ` ${trip.rating}/5` : ''}</Text>
          </View>
        )}
      </ScrollView>

      {/* Rating Modal */}
      <Modal
        visible={showRatingModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRatingModal(false)}
      >
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.ratingModal}>
            <Text style={styles.modalTitle}>Rate Your Trip</Text>

            <View style={styles.starsPick}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity key={star} style={styles.starBtn} onPress={() => setRating(star)}>
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={34}
                    color={star <= rating ? C.star : C.textMuted}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.feedbackInput}
              value={feedback}
              onChangeText={setFeedback}
              placeholder="Write your feedback here (optional)..."
              placeholderTextColor={C.textMuted}
              multiline
              numberOfLines={3}
              selectionColor={C.neonGreen}
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowRatingModal(false)}
                disabled={submittingRating}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, rating === 0 && { opacity: 0.5 }]}
                onPress={submitRatingAndFeedback}
                disabled={submittingRating || rating === 0}
              >
                <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.saveBtnGrad}>
                  {submittingRating ? (
                    <ActivityIndicator size="small" color={C.bg} />
                  ) : (
                    <Text style={styles.saveBtnText}>Submit Rating</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default OwnerTripDetails;

