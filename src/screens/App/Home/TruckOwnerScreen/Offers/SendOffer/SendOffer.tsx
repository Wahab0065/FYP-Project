// SendOfferToCompany/index.tsx

import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator,
  StatusBar, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

const OWNERS_COL = 'truckowners';

interface TruckItem {
  id: string;
  truck_number: string;
  truck_type: string;
  capacity: number;
  body_type: string;
  status?: string;
  current_city?: string;
  last_known_location?: string;
}

interface Booking {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: any;
  dropoff_date?: any;
  goods_type: string;
  weight: number;
  truck_type_needed: string;
  body_type: string;
  budget: number | null;
  company_id: string;
  company_name: string;
  contact_person: string;
  contact_phone: string;
}

const norm = (s: string) => (s || '').toLowerCase().trim();

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const formatDate = (v: any) => {
  const d = toDate(v);
  if (!d) return 'Date not set';
  return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const SendOfferToCompany: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const bookingId: string | undefined = route.params?.bookingId || route.params?.id;
  const driverCurrentLocation: string = route.params?.driverLocation || '';
  const ownerId = auth().currentUser?.uid || '';

  const [loading, setLoading] = useState(true);
  const [checkingAvailability, setCheckingAvailability] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [allTrucks, setAllTrucks] = useState<TruckItem[]>([]);
  const [availableTrucks, setAvailableTrucks] = useState<TruckItem[]>([]);
  const [price, setPrice] = useState('');
  const [truckId, setTruckId] = useState('');
  const [comments, setComments] = useState('');

  // ── Load booking + owner's trucks ──
  useEffect(() => {
    if (!bookingId || !ownerId) {
      setLoading(false);
      return;
    }

    const run = async () => {
      try {
        setLoading(true);

        const bookingDoc: any = await firestore().collection('bookings').doc(bookingId).get();
        if (!docExists(bookingDoc)) {
          Alert.alert('Error', 'Booking not found');
          navigation.goBack();
          return;
        }
        const b: any = bookingDoc.data() || {};
        const companyId = b.company_id || b.companyId || '';

        let companyName = 'Unknown';
        if (companyId) {
          for (const col of ['companyOwners', 'users']) {
            try {
              const c: any = await firestore().collection(col).doc(companyId).get();
              if (docExists(c)) {
                const cd = c.data() || {};
                companyName = cd.companyName || cd.name || 'Company';
                break;
              }
            } catch {}
          }
        }

        setBooking({
          id: bookingDoc.id,
          pickup_location: b.pickup_location || b.pickupLocation || '',
          dropoff_location: b.dropoff_location || b.dropoffLocation || '',
          pickup_date: b.pickup_date || b.pickupDate,
          dropoff_date: b.dropoff_date || b.dropoffDate,
          goods_type: b.goods_type || b.goodsType || '',
          weight: b.weight || 0,
          truck_type_needed: b.truck_type_needed || b.truckTypeNeeded || '',
          body_type: b.body_type || b.bodyType || '',
          budget: b.budget || b.budgetMin || null,
          company_id: companyId,
          company_name: companyName,
          contact_person: b.contact_person || '',
          contact_phone: b.contact_phone || '',
        });

        const trucksSnap = await firestore().collection('trucks').where('owner_id', '==', ownerId).get();
        const list: TruckItem[] = trucksSnap.docs.map(d => {
          const t: any = d.data();
          return {
            id: d.id,
            truck_number: t.truck_number || 'N/A',
            truck_type: t.truck_type || '',
            capacity: t.capacity || 0,
            body_type: t.body_type || '',
            status: t.status,
            current_city: t.current_city,
            last_known_location: t.last_known_location,
          };
        });
        setAllTrucks(list);
      } catch (error) {
        console.error('Error fetching data:', error);
        Alert.alert('Error', 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [bookingId, ownerId]);

  // ── Availability checks ──
  const isTruckInLocation = (truck: TruckItem, requiredCity: string) => {
    if (!requiredCity) return true;
    const city = norm(truck.current_city || truck.last_known_location || '');
    const need = norm(requiredCity);
    return !!city && (city === need || city.includes(need) || need.includes(city));
  };

  const isTruckFree = async (truckIdToCheck: string, pickup: Date, dropoff: Date): Promise<boolean> => {
    try {
      const snap = await firestore()
        .collection('trips')
        .where('truck_id', '==', truckIdToCheck)
        .where('status', 'in', ['confirmed', 'in-progress', 'picked-up'])
        .get();

      for (const t of snap.docs) {
        const trip: any = t.data();
        const start = toDate(trip.pickup_date) || toDate(trip.created_at);
        let end = toDate(trip.dropoff_date);
        if (!end && start) {
          end = new Date(start);
          end.setDate(end.getDate() + 5);
        }

        if (start && end) {
          const overlap =
            (pickup >= start && pickup <= end) ||
            (dropoff >= start && dropoff <= end) ||
            (pickup <= start && dropoff >= end);
          if (overlap) return false;
        }
      }
      return true;
    } catch (error) {
      console.error('Error checking truck availability:', error);
      return false;
    }
  };

  useEffect(() => {
    if (!booking || allTrucks.length === 0) {
      setCheckingAvailability(false);
      return;
    }

    let alive = true;

    const run = async () => {
      setCheckingAvailability(true);
      try {
        const pickup = toDate(booking.pickup_date) || new Date();
        let dropoff = toDate(booking.dropoff_date);
        if (!dropoff) {
          dropoff = new Date(pickup);
          dropoff.setDate(dropoff.getDate() + 5);
        }

        const result: TruckItem[] = [];
        for (const truck of allTrucks) {
          if (!isTruckInLocation(truck, driverCurrentLocation)) continue;
          if (await isTruckFree(truck.id, pickup, dropoff)) result.push(truck);
        }
        if (alive) setAvailableTrucks(result);
      } catch (error) {
        console.error('Error filtering resources:', error);
        Alert.alert('Error', 'Failed to check availability');
      } finally {
        if (alive) setCheckingAvailability(false);
      }
    };

    run();
    return () => { alive = false; };
  }, [booking, allTrucks, driverCurrentLocation]);

  // ── Submit ──
  const handleSubmit = async () => {
    if (!ownerId || !booking || !truckId || !price) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    const amount = parseFloat(price);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    setSubmitting(true);
    try {
      // Only one live offer per booking per owner
      const existing = await firestore()
        .collection('offers')
        .where('owner_id', '==', ownerId)
        .where('booking_id', '==', booking.id)
        .get();
      const hasLiveOffer = existing.docs.some(d => {
        const st = (d.data() as any).status;
        return st === 'pending' || st === 'accepted';
      });
      if (hasLiveOffer) {
        Alert.alert('Already offered', 'You have already sent an offer for this booking.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
        return;
      }

      const truck = availableTrucks.find(t => t.id === truckId);

      let ownerName = auth().currentUser?.displayName || 'Truck Owner';
      try {
        const o: any = await firestore().collection(OWNERS_COL).doc(ownerId).get();
        const od = o.data() || {};
        ownerName = od.companyName || od.name || od.owner_name || ownerName;
      } catch {}

      const offerRef = await firestore().collection('offers').add({
        booking_id: booking.id,
        owner_id: ownerId,
        owner_name: ownerName,
        price: amount,
        truck_id: truckId,
        truck_number: truck?.truck_number || '',
        truck_type: truck?.truck_type || '',
        body_type: truck?.body_type || '',
        capacity: truck?.capacity || 0,
        comments: comments.trim(),
        status: 'pending',
        type: 'company-offer',
        created_at: firestore.FieldValue.serverTimestamp(),
      });

      // Both field conventions so the company's notifications screen finds it either way
      await firestore().collection('notifications').add({
        user_id: booking.company_id,
        userId: booking.company_id,
        type: 'offer-received',
        title: 'New Offer Received',
        message: `${ownerName} sent an offer for ${booking.pickup_location} → ${booking.dropoff_location} at PKR ${amount.toLocaleString()}`,
        related_id: offerRef.id,
        relatedId: offerRef.id,
        read: false,
        created_at: firestore.FieldValue.serverTimestamp(),
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      Alert.alert('Success', 'Offer sent to company successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('MyOffers') },
      ]);
    } catch (error: any) {
      console.error('Error sending offer:', error);
      Alert.alert('Error', `Failed to send offer: ${error?.message || ''}`);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTruck = availableTrucks.find(t => t.id === truckId);

  // ── Header ──
  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <LinearGradient
        colors={[C.bg, C.surface]}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <View style={styles.backBtnInner}>
            <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
          </View>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Send Offer to Company</Text>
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
  );

  if (loading || checkingAvailability) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>
          {loading ? 'Loading booking details...' : 'Checking truck availability...'}
        </Text>
        <Text style={styles.loadingSubtitle}>Please wait...</Text>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <Ionicons name="alert-circle-outline" size={42} color={C.red} />
        <Text style={styles.errorTitle}>Booking not found</Text>
        <TouchableOpacity style={styles.backHomeBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backHomeText}>Back to Bookings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      {renderHeader()}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Booking summary */}
          <LinearGradient colors={[`${C.accent}55`, `${C.neonGreen}22`]} style={styles.summaryCard}>
            <View style={styles.routeRow}>
              <View style={styles.routeCol}>
                <Text style={styles.routeLabel}>From</Text>
                <Text style={styles.routeCity} numberOfLines={2}>{booking.pickup_location}</Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color={C.neonGreen} style={styles.routeArrow} />
              <View style={styles.routeColRight}>
                <Text style={styles.routeLabel}>To</Text>
                <Text style={[styles.routeCity, { textAlign: 'right' }]} numberOfLines={2}>
                  {booking.dropoff_location}
                </Text>
              </View>
            </View>
            <Text style={styles.summaryText}>{booking.goods_type}, {booking.weight} tons</Text>
            <View style={styles.summaryRow}>
              <Ionicons name="calendar-outline" size={14} color={C.textSecondary} />
              <Text style={styles.summaryRowText}>Pickup: {formatDate(booking.pickup_date)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Ionicons name="business-outline" size={14} color={C.textSecondary} />
              <Text style={styles.summaryRowText}>{booking.company_name}</Text>
            </View>
            {!!booking.budget && (
              <Text style={styles.budgetText}>Budget: PKR {booking.budget.toLocaleString()}</Text>
            )}
          </LinearGradient>

          {/* Return trip location */}
          {!!driverCurrentLocation && (
            <View style={[styles.infoCard, styles.infoGreen]}>
              <Ionicons name="navigate" size={20} color={C.neonGreen} />
              <View style={styles.infoBody}>
                <Text style={[styles.infoTitle, { color: C.neonGreen }]}>Return Trip Location</Text>
                <Text style={styles.infoText}>
                  Truck should be in: <Text style={styles.infoBold}>{driverCurrentLocation}</Text>
                </Text>
                <Text style={styles.infoSmall}>Showing only trucks available in {driverCurrentLocation}</Text>
              </View>
            </View>
          )}

          {/* Availability */}
          <View style={[styles.infoCard, styles.infoYellow]}>
            <Ionicons name="alert-circle-outline" size={20} color={C.star} />
            <View style={styles.infoBody}>
              <Text style={[styles.infoTitle, { color: C.star }]}>
                {driverCurrentLocation ? 'Location-Based Availability' : 'Date-Based Availability'}
              </Text>
              <Text style={styles.infoText}>
                {driverCurrentLocation
                  ? `Showing trucks that are currently in ${driverCurrentLocation} AND free during the trip dates.`
                  : 'Showing trucks that are FREE during the trip dates.'}
              </Text>
              <Text style={styles.infoSmall}>
                ✅ Available Trucks: {availableTrucks.length}/{allTrucks.length}
              </Text>
            </View>
          </View>

          {/* Price */}
          <View style={styles.card}>
            <Text style={styles.label}>Your Price (PKR) *</Text>
            <Text style={styles.hint}>This amount will be shown to the company</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="cash-outline" size={20} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={t => setPrice(t.replace(/[^0-9.]/g, ''))}
                placeholder="Enter amount to charge company"
                placeholderTextColor={C.textMuted}
                keyboardType="numeric"
                selectionColor={C.neonGreen}
              />
            </View>
            {!!booking.budget && (
              <Text style={styles.budgetHint}>Company's budget: PKR {booking.budget.toLocaleString()}</Text>
            )}
          </View>

          {/* Truck selection */}
          <View style={styles.card}>
            <Text style={styles.label}>
              Select Available Truck {driverCurrentLocation ? `in ${driverCurrentLocation}` : '*'}
            </Text>
            <Text style={styles.hint}>
              {driverCurrentLocation
                ? `Available in ${driverCurrentLocation}`
                : 'Available during trip dates'}
            </Text>

            {availableTrucks.map(truck => {
              const active = truckId === truck.id;
              return (
                <TouchableOpacity
                  key={truck.id}
                  activeOpacity={0.8}
                  onPress={() => setTruckId(active ? '' : truck.id)}
                  style={[styles.truckItem, active && styles.truckItemActive]}
                >
                  <View style={styles.truckIcon}>
                    <MaterialCommunityIcons name="truck" size={22} color={active ? C.neonGreen : C.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.truckNumber}>{truck.truck_number}</Text>
                    <Text style={styles.truckMeta}>
                      {truck.truck_type}, {truck.capacity} tons
                    </Text>
                  </View>
                  <Ionicons
                    name={active ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={active ? C.neonGreen : C.textMuted}
                  />
                </TouchableOpacity>
              );
            })}

            {availableTrucks.length === 0 && allTrucks.length > 0 && (
              <Text style={styles.errorText}>
                {driverCurrentLocation
                  ? `❌ No trucks available in ${driverCurrentLocation}! All your ${allTrucks.length} trucks are in other cities or busy.`
                  : `❌ All your ${allTrucks.length} trucks are already booked for these dates!`}
              </Text>
            )}
            {allTrucks.length === 0 && (
              <Text style={styles.errorText}>No trucks added. Please add trucks first.</Text>
            )}

            {!!selectedTruck && (
              <View style={styles.selectedBox}>
                <Text style={styles.selectedTitle}>✅ Selected Truck: {selectedTruck.truck_number}</Text>
                <Text style={styles.selectedMeta}>
                  {selectedTruck.truck_type} • {selectedTruck.body_type} • {selectedTruck.capacity} tons
                </Text>
                <Text style={styles.selectedNote}>
                  {driverCurrentLocation
                    ? `✓ Currently in ${driverCurrentLocation} • Available for your trip dates`
                    : '✓ Available for your trip dates'}
                </Text>
              </View>
            )}
          </View>

          {/* Comments */}
          <View style={styles.card}>
            <Text style={styles.label}>Comments to Company (Optional)</Text>
            <View style={[styles.inputWrap, styles.inputWrapTop]}>
              <Ionicons name="document-text-outline" size={20} color={C.textMuted} />
              <TextInput
                style={[styles.input, styles.textArea]}
                value={comments}
                onChangeText={setComments}
                placeholder="Add any additional information..."
                placeholderTextColor={C.textMuted}
                multiline
                numberOfLines={4}
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Offer summary */}
          {!!truckId && !!price && !isNaN(parseFloat(price)) && (
            <View style={styles.offerCard}>
              <Text style={styles.offerTitle}>Offer Summary</Text>
              <View style={styles.offerRow}>
                <Text style={styles.offerLabel}>Price to Company:</Text>
                <Text style={styles.offerPrice}>PKR {parseFloat(price).toLocaleString()}</Text>
              </View>
              <View style={styles.offerRow}>
                <Text style={styles.offerLabel}>Truck:</Text>
                <Text style={styles.offerValue}>{selectedTruck?.truck_number}</Text>
              </View>
              <Text style={styles.offerNote}>
                {driverCurrentLocation
                  ? `✓ Truck is currently in ${driverCurrentLocation} and available for the trip dates`
                  : '✓ Truck is available for the trip dates'}
              </Text>
            </View>
          )}

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} disabled={submitting}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, (submitting || availableTrucks.length === 0) && styles.disabled]}
              onPress={handleSubmit}
              disabled={submitting || availableTrucks.length === 0}
            >
              <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.submitGrad}>
                {submitting ? (
                  <ActivityIndicator size="small" color={C.bg} />
                ) : (
                  <Text style={styles.submitText}>SEND OFFER TO COMPANY</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default SendOfferToCompany;
