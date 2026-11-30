// SendOfferToDriver/index.tsx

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

// true  = show EVERY driver registered in Firebase (drivers + users with role 'driver').
// false = only drivers linked to this owner (owner_id / accepted request / trip).
const SHOW_ALL_REGISTERED_DRIVERS = true;

interface TruckItem {
  id: string;
  truck_number: string;
  truck_type: string;
  capacity: number;
  body_type: string;
  current_city?: string;
  last_known_location?: string;
}

interface DriverItem {
  id: string;
  col: string; // which collection this driver doc lives in
  name: string;
  experience: string;
  status: string;
  current_city?: string;
  phone?: string;
  owner?: string; // owner id already stored on the driver doc (empty = not linked yet)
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
  pickup_instructions?: string;
  dropoff_instructions?: string;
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

const cityMatches = (city: string, required: string) => {
  if (!required) return true;
  const c = norm(city);
  const r = norm(required);
  return !!c && (c === r || c.includes(r) || r.includes(c));
};

const SendOfferToDriver: React.FC = () => {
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
  const [allDrivers, setAllDrivers] = useState<DriverItem[]>([]);
  const [availableTrucks, setAvailableTrucks] = useState<TruckItem[]>([]);
  const [availableDrivers, setAvailableDrivers] = useState<DriverItem[]>([]);

  const [driverPayment, setDriverPayment] = useState('');
  const [truckId, setTruckId] = useState('');
  const [driverId, setDriverId] = useState<string>(route.params?.driverId || '');
  const [comments, setComments] = useState('');
  const [fetchDebug, setFetchDebug] = useState<string[]>([]);
  const [reasonDebug, setReasonDebug] = useState<string[]>([]);

  // ── Load booking, trucks, drivers ──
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
          pickup_date: b.pickup_date || b.pickupDate || null,
          dropoff_date: b.dropoff_date || b.dropoffDate || null,
          goods_type: b.goods_type || b.goodsType || '',
          weight: b.weight || 0,
          truck_type_needed: b.truck_type_needed || b.truckTypeNeeded || '',
          body_type: b.body_type || b.bodyType || '',
          budget: b.budget || b.budgetMin || null,
          company_id: companyId,
          company_name: companyName,
          contact_person: b.contact_person || '',
          contact_phone: b.contact_phone || '',
          pickup_instructions: b.pickup_instructions || '',
          dropoff_instructions: b.dropoff_instructions || '',
        });

        // Trucks
        const trucksSnap = await firestore().collection('trucks').where('owner_id', '==', ownerId).get();
        console.log('[SendOfferToDriver] trucks for owner:', trucksSnap.size);
        setAllTrucks(
          trucksSnap.docs.map(d => {
            const t: any = d.data();
            return {
              id: d.id,
              truck_number: t.truck_number || 'N/A',
              truck_type: t.truck_type || '',
              capacity: t.capacity || 0,
              body_type: t.body_type || '',
              current_city: t.current_city,
              last_known_location: t.last_known_location,
            };
          }),
        );

        // Drivers: `drivers` collection first, plus any in `users` (deduped)
        // Drivers can be linked to this owner in 3 ways (the driver doc itself may have no owner field):
        //  1) owner_id / ownerId on the driver doc
        //  2) an ACCEPTED hiring request  (driver_hiring_requests.ownerId == me)
        //  3) a trip assigned by me       (trips.owner_id == me -> driver_id)
        const linkedIds = new Set<string>();
        try {
          const reqSnap = await firestore()
            .collection('driver_hiring_requests')
            .where('ownerId', '==', ownerId)
            .where('status', '==', 'accepted')
            .get();
          reqSnap.forEach(r => {
            const id = (r.data() as any).driverId;
            if (id) linkedIds.add(String(id));
          });
        } catch (e) { console.warn('hiring requests lookup failed:', e); }
        try {
          const tripSnap = await firestore().collection('trips').where('owner_id', '==', ownerId).get();
          tripSnap.forEach(t => {
            const id = (t.data() as any).driver_id;
            if (id) linkedIds.add(String(id));
          });
        } catch (e) { console.warn('trips lookup failed:', e); }

        const driverMap = new Map<string, DriverItem>();
        const addDriver = (id: string, col: string, data: any) => {
          const owner = data.owner_id || data.ownerId;
          const linked = owner === ownerId || linkedIds.has(id) || (!!data.uid && linkedIds.has(String(data.uid)));
          if (driverMap.has(id)) return;
          if (!linked && !SHOW_ALL_REGISTERED_DRIVERS) return;
          driverMap.set(id, {
            id,
            col,
            name: data.name || data.driver_name || 'Unknown Driver',
            experience: String(data.experience ?? ''),
            status: data.status || 'available',
            current_city: data.current_city || data.currentCity || data.city || '',
            phone: data.phone || data.phoneNumber || '',
            owner: owner ? String(owner) : '',
          });
        };

        const driversSnap = await firestore().collection('drivers').get();
        driversSnap.forEach(d => addDriver(d.id, 'drivers', d.data()));

        try {
          const usersSnap = await firestore().collection('drivers').where('role', '==', 'driver').get();
          usersSnap.forEach(d => addDriver(d.id, 'users', d.data()));
        } catch {}

        const ownerFieldsSeen = Array.from(
          new Set(
            driversSnap.docs.map(x => {
              const d: any = x.data();
              return d.owner_id || d.ownerId || 'NONE';
            }),
          ),
        );
        setFetchDebug([
          `Your UID: ${ownerId}`,
          `Trucks linked to you: ${trucksSnap.size}`,
          `Driver docs in DB: ${driversSnap.size} | linked to you: ${driverMap.size} (via requests/trips: ${linkedIds.size})`,
          `owner_id values on drivers: ${ownerFieldsSeen.join(', ')}`,
        ]);
        setAllDrivers(
          Array.from(driverMap.values()).sort(
            (a, b) => Number(b.owner === ownerId) - Number(a.owner === ownerId),
          ),
        );
      } catch (error) {
        console.error('Error fetching data:', error);
        Alert.alert('Error', 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [bookingId, ownerId]);

  // ── Availability ──
  // Returns null when free, or a short reason when busy
  const busyReason = async (
    field: 'truck_id' | 'driver_id',
    value: string,
    pickup: Date,
    dropoff: Date,
  ): Promise<string | null> => {
    try {
      const snap = await firestore().collection('trips').where(field, '==', value).get();
      const BUSY = ['confirmed', 'in-progress', 'picked-up'];

      for (const t of snap.docs) {
        const trip: any = t.data();
        if (!BUSY.includes(trip.status)) continue;
        const start = toDate(trip.pickup_date);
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
          if (overlap) {
            return `busy on trip ${t.id.slice(0, 6)} (${trip.status}) ${start.toDateString()} → ${end.toDateString()}`;
          }
        }
      }
      return null;
    } catch (error: any) {
      console.warn(`Availability check failed for ${field}=${value}:`, error);
      return null; // don't hide the resource on a failed check
    }
  };

  useEffect(() => {
    // Trucks and drivers are checked independently (no drivers must not hide the trucks)
    if (!booking) {
      setAvailableTrucks([]);
      setAvailableDrivers([]);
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

        const reasons: string[] = [];

        const trucks: TruckItem[] = [];
        for (const truck of allTrucks) {
          if (!cityMatches(truck.current_city || truck.last_known_location || '', driverCurrentLocation)) {
            reasons.push(`Truck ${truck.truck_number}: not in ${driverCurrentLocation}`);
            continue;
          }
          const why = await busyReason('truck_id', truck.id, pickup, dropoff);
          if (why) reasons.push(`Truck ${truck.truck_number}: ${why}`);
          else trucks.push(truck);
        }

        const drivers: DriverItem[] = [];
        for (const driver of allDrivers) {
          if (!cityMatches(driver.current_city || '', driverCurrentLocation)) {
            reasons.push(`Driver ${driver.name}: not in ${driverCurrentLocation}`);
            continue;
          }
          const why = await busyReason('driver_id', driver.id, pickup, dropoff);
          if (why) reasons.push(`Driver ${driver.name}: ${why}`);
          else drivers.push(driver);
        }

        if (alive) {
          setAvailableTrucks(trucks);
          setAvailableDrivers(drivers);
          setReasonDebug(reasons);
        }
      } catch (error) {
        console.error('Error filtering resources:', error);
        Alert.alert('Error', 'Failed to check availability');
      } finally {
        if (alive) setCheckingAvailability(false);
      }
    };

    run();
    return () => { alive = false; };
  }, [booking, allTrucks, allDrivers, driverCurrentLocation]);

  // ── Submit ──
  const handleSubmit = async () => {
    if (!ownerId || !booking || !truckId || !driverId || !driverPayment) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    const payment = parseFloat(driverPayment);
    if (isNaN(payment) || payment <= 0) {
      Alert.alert('Error', 'Please enter valid driver payment');
      return;
    }

    setSubmitting(true);
    try {
      const truck = availableTrucks.find(t => t.id === truckId);
      const driver = availableDrivers.find(d => d.id === driverId);
      if (!truck || !driver) {
        Alert.alert('Error', 'Selected truck or driver is no longer available');
        return;
      }

      let ownerName = auth().currentUser?.displayName || 'Truck Owner';
      try {
        const o: any = await firestore().collection(OWNERS_COL).doc(ownerId).get();
        const od = o.data() || {};
        ownerName = od.companyName || od.name || od.owner_name || ownerName;
      } catch {}

      const ts = firestore.FieldValue.serverTimestamp();
      const offerRef = firestore().collection('offers').doc();
      const tripRef = firestore().collection('trips').doc();
      const notifRef = firestore().collection('notifications').doc();

      const tripData: any = {
        booking_id: booking.id,
        offer_id: offerRef.id,
        owner_id: ownerId,
        driver_id: driverId,
        driverId,
        truck_id: truckId,
        truck_number: truck.truck_number,

        pickup_location: booking.pickup_location,
        dropoff_location: booking.dropoff_location,
        pickupLocation: booking.pickup_location,
        dropoffLocation: booking.dropoff_location,

        goods_type: booking.goods_type,
        goodsType: booking.goods_type,
        weight: booking.weight || 0,

        agreed_price: payment,
        agreedPrice: payment,
        price: payment,

        company_id: booking.company_id,
        companyId: booking.company_id,
        company_name: booking.company_name,

        contact_person: booking.contact_person,
        contact_phone: booking.contact_phone,

        pickup_instructions: booking.pickup_instructions || '',
        dropoff_instructions: booking.dropoff_instructions || '',
        pickupInstructions: booking.pickup_instructions || '',
        dropoffInstructions: booking.dropoff_instructions || '',

        status: 'confirmed',
        created_at: ts,
        createdAt: ts,
        assigned_at: ts,

        trip_type: 'owner-assigned',
        driver_name: driver.name,
        truck_type: truck.truck_type,
        body_type: truck.body_type,
        capacity: truck.capacity || 0,
      };

      // Firestore rejects undefined — add dates only when present
      if (booking.pickup_date) {
        tripData.pickup_date = booking.pickup_date;
        tripData.pickupDate = booking.pickup_date;
      }
      if (booking.dropoff_date) {
        tripData.dropoff_date = booking.dropoff_date;
        tripData.deliveryDate = booking.dropoff_date;
      }

      // All writes succeed or fail together
      const batch = firestore().batch();

      batch.set(offerRef, {
        booking_id: booking.id,
        owner_id: ownerId,
        owner_name: ownerName,
        driver_payment: payment,
        truck_id: truckId,
        truck_number: truck.truck_number,
        truck_type: truck.truck_type,
        body_type: truck.body_type,
        capacity: truck.capacity || 0,
        driver_id: driverId,
        driver_name: driver.name,
        driver_experience: driver.experience,
        driver_current_city: driverCurrentLocation || '',
        comments: comments.trim(),
        status: 'accepted',
        driverStatus: 'accepted',
        type: 'driver-offer',
        created_at: ts,
      });

      batch.set(tripRef, tripData);

      batch.update(firestore().collection('bookings').doc(booking.id), {
        status: 'in-progress',
        assigned_driver_id: driverId,
        assigned_driver_name: driver.name,
        assigned_truck_id: truckId,
        assigned_truck_number: truck.truck_number,
        assigned_at: ts,
        trip_id: tripRef.id,
      });

      batch.set(notifRef, {
        user_id: driverId,
        userId: driverId,
        type: 'trip-assigned',
        title: 'New Trip Assigned',
        message: `You have been assigned a trip from ${booking.pickup_location || 'Unknown'} → ${booking.dropoff_location || 'Unknown'} with payment PKR ${payment.toLocaleString()}`,
        related_id: tripRef.id,
        relatedId: tripRef.id,
        read: false,
        created_at: ts,
        createdAt: ts,
      });

      batch.update(firestore().collection(driver.col).doc(driverId), {
        status: 'on-trip',
        current_trip_id: tripRef.id,
        last_assigned_at: ts,
        // driver had no owner yet → link it to me (an existing owner is never overwritten)
        ...(driver.owner ? {} : { owner_id: ownerId, ownerId }),
      });

      await batch.commit();

      Alert.alert('Success', 'Trip assigned to driver successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('MyDrivers') },
      ]);
    } catch (error: any) {
      console.error('Error assigning trip:', error);
      Alert.alert('Error', `Failed to assign trip: ${error?.message || ''}`);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTruck = availableTrucks.find(t => t.id === truckId);
  const selectedDriver = availableDrivers.find(d => d.id === driverId);
  const canSubmit = !submitting && availableTrucks.length > 0 && availableDrivers.length > 0;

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
          <Text style={styles.headerTitle}>Assign Trip to Driver</Text>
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
          {loading ? 'Loading booking details...' : 'Checking availability...'}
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
                <Text style={styles.routeCity} numberOfLines={2}>
                  {booking.pickup_location || 'Not specified'}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color={C.neonGreen} style={styles.routeArrow} />
              <View style={styles.routeColRight}>
                <Text style={styles.routeLabel}>To</Text>
                <Text style={[styles.routeCity, { textAlign: 'right' }]} numberOfLines={2}>
                  {booking.dropoff_location || 'Not specified'}
                </Text>
              </View>
            </View>
            <Text style={styles.summaryText}>
              {booking.goods_type || 'General'}, {booking.weight || 0} tons
            </Text>
            <View style={styles.summaryRow}>
              <Ionicons name="calendar-outline" size={14} color={C.textSecondary} />
              <Text style={styles.summaryRowText}>Pickup: {formatDate(booking.pickup_date)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Ionicons name="business-outline" size={14} color={C.textSecondary} />
              <Text style={styles.summaryRowText}>Company: {booking.company_name || 'Unknown'}</Text>
            </View>
          </LinearGradient>

          {/* Return trip location */}
          {!!driverCurrentLocation && (
            <View style={[styles.infoCard, styles.infoGreen]}>
              <Ionicons name="navigate" size={20} color={C.neonGreen} />
              <View style={styles.infoBody}>
                <Text style={[styles.infoTitle, { color: C.neonGreen }]}>Return Trip Location</Text>
                <Text style={styles.infoText}>
                  Driver is currently in: <Text style={styles.infoBold}>{driverCurrentLocation}</Text>
                </Text>
              </View>
            </View>
          )}

          {/* Availability */}
          <View style={[styles.infoCard, styles.infoYellow]}>
            <Ionicons name="alert-circle-outline" size={20} color={C.star} />
            <View style={styles.infoBody}>
              <Text style={[styles.infoTitle, { color: C.star }]}>Available Resources</Text>
              <Text style={styles.infoSmall}>
                ✅ Available Trucks: {availableTrucks.length}/{allTrucks.length}
              </Text>
              <Text style={styles.infoSmall}>
                ✅ Available Drivers: {availableDrivers.length}/{allDrivers.length}
              </Text>
            </View>
          </View>

          {/* Debug info (only in development builds) */}
          {__DEV__ && (fetchDebug.length > 0 || reasonDebug.length > 0) && (
            <View style={[styles.infoCard, styles.infoYellow]}>
              <Ionicons name="bug-outline" size={18} color={C.star} />
              <View style={styles.infoBody}>
                <Text style={[styles.infoTitle, { color: C.star }]}>Debug</Text>
                {fetchDebug.map((l, i) => (
                  <Text key={`f${i}`} style={styles.infoText}>{l}</Text>
                ))}
                {reasonDebug.map((l, i) => (
                  <Text key={`r${i}`} style={styles.infoText}>• {l}</Text>
                ))}
              </View>
            </View>
          )}

          {/* Driver payment */}
          <View style={styles.payCard}>
            <Text style={styles.label}>Driver Payment (PKR) *</Text>
            <View style={[styles.inputWrap, styles.inputWrapOrange]}>
              <Ionicons name="cash-outline" size={20} color={C.orange} />
              <TextInput
                style={styles.input}
                value={driverPayment}
                onChangeText={t => setDriverPayment(t.replace(/[^0-9.]/g, ''))}
                placeholder="Enter driver's payment amount"
                placeholderTextColor={C.textMuted}
                keyboardType="numeric"
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Truck */}
          <View style={styles.card}>
            <Text style={styles.label}>Select Available Truck *</Text>
            {availableTrucks.map(truck => {
              const active = truckId === truck.id;
              return (
                <TouchableOpacity
                  key={truck.id}
                  activeOpacity={0.8}
                  onPress={() => setTruckId(active ? '' : truck.id)}
                  style={[styles.item, active && styles.itemActive]}
                >
                  <View style={styles.itemIcon}>
                    <MaterialCommunityIcons name="truck" size={22} color={active ? C.neonGreen : C.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{truck.truck_number}</Text>
                    <Text style={styles.itemMeta}>{truck.truck_type}, {truck.capacity} tons</Text>
                  </View>
                  <Ionicons
                    name={active ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={active ? C.neonGreen : C.textMuted}
                  />
                </TouchableOpacity>
              );
            })}
            {availableTrucks.length === 0 && (
              <Text style={styles.emptyText}>
                {allTrucks.length === 0
                  ? 'No trucks added. Please add trucks first.'
                  : driverCurrentLocation
                    ? `❌ No trucks available in ${driverCurrentLocation} for these dates.`
                    : '❌ All your trucks are already booked for these dates.'}
              </Text>
            )}
          </View>

          {/* Driver */}
          <View style={styles.card}>
            <Text style={styles.label}>Select Available Driver *</Text>
            {availableDrivers.map(driver => {
              const active = driverId === driver.id;
              return (
                <TouchableOpacity
                  key={driver.id}
                  activeOpacity={0.8}
                  onPress={() => setDriverId(active ? '' : driver.id)}
                  style={[styles.item, active && styles.itemActive]}
                >
                  <View style={[styles.itemIcon, styles.itemIconDriver]}>
                    <Ionicons name="person" size={20} color={active ? C.neonGreen : C.neonBlue} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{driver.name}</Text>
                    <Text style={styles.itemMeta}>
                      {driver.experience ? `${driver.experience} experience` : 'Experience not set'}
                      {driver.current_city ? ` • ${driver.current_city}` : ''}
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
            {availableDrivers.length === 0 && (
              <Text style={styles.emptyText}>
                {allDrivers.length === 0
                  ? 'No drivers found. Please add drivers first.'
                  : driverCurrentLocation
                    ? `❌ No drivers available in ${driverCurrentLocation} for these dates.`
                    : '❌ All your drivers are already busy for these dates.'}
              </Text>
            )}
          </View>

          {/* Comments */}
          <View style={styles.card}>
            <Text style={styles.label}>Comments to Driver (Optional)</Text>
            <View style={[styles.inputWrap, styles.inputWrapTop]}>
              <Ionicons name="document-text-outline" size={20} color={C.textMuted} />
              <TextInput
                style={[styles.input, styles.textArea]}
                value={comments}
                onChangeText={setComments}
                placeholder="Add any additional information for the driver..."
                placeholderTextColor={C.textMuted}
                multiline
                numberOfLines={3}
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Assignment summary */}
          {!!selectedTruck && !!selectedDriver && !!driverPayment && !isNaN(parseFloat(driverPayment)) && (
            <View style={styles.summaryBox}>
              <Text style={styles.summaryTitle}>Assignment Summary</Text>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Driver Payment:</Text>
                <Text style={styles.sumPay}>PKR {parseFloat(driverPayment).toLocaleString()}</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Truck:</Text>
                <Text style={styles.sumValue}>{selectedTruck.truck_number}</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Driver:</Text>
                <Text style={styles.sumValue}>{selectedDriver.name}</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Route:</Text>
                <Text style={styles.sumValue}>
                  {booking.pickup_location || 'N/A'} → {booking.dropoff_location || 'N/A'}
                </Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Goods:</Text>
                <Text style={styles.sumValue}>
                  {booking.goods_type || 'General'}, {booking.weight || 0} tons
                </Text>
              </View>
              <Text style={styles.sumNote}>
                ✅ Driver will see ALL booking details automatically on their dashboard
              </Text>
            </View>
          )}

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} disabled={submitting}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, !canSubmit && styles.disabled]}
              onPress={handleSubmit}
              disabled={!canSubmit}
            >
              <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.submitGrad}>
                {submitting ? (
                  <ActivityIndicator size="small" color={C.bg} />
                ) : (
                  <Text style={styles.submitText}>ASSIGN TRIP TO DRIVER</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default SendOfferToDriver;
