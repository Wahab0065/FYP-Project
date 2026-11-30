// ReturnLoads/index.tsx

import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  ActivityIndicator, StatusBar, Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

const NO_LOCATION = 'Location not available';

// true = show EVERY driver registered in Firebase; false = only drivers linked to this owner.
const SHOW_ALL_REGISTERED_DRIVERS = true;

interface DriverInfo {
  id: string;
  name: string;
  currentLocation: string;
  lastTripDestination: string;
  completedTripsCount: number;
  status: string;
}

interface ReturnLoad {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: any;
  goods_type: string;
  weight: number;
  truck_type_needed: string;
  budget: number | null;
  company_name: string;
  status: string;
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

const statusColor = (s: string) => {
  const v = norm(s);
  if (v === 'available') return C.green;
  if (v === 'on-trip' || v === 'busy' || v === 'in-progress') return C.orange;
  return C.textSecondary;
};

const ReturnLoads: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const ownerId = auth().currentUser?.uid || '';

  const [drivers, setDrivers] = useState<DriverInfo[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<DriverInfo | null>(null);
  const [returnLoads, setReturnLoads] = useState<ReturnLoad[]>([]);
  const [loadingDrivers, setLoadingDrivers] = useState(true);
  const [loadingLoads, setLoadingLoads] = useState(false);
  const [searchDestination, setSearchDestination] = useState('');

  // ── Fetch drivers with their real locations ──
  useEffect(() => {
    if (!ownerId) {
      setLoadingDrivers(false);
      return;
    }

    let alive = true;

    const run = async () => {
      try {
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

        const snap = await firestore().collection('drivers').get();
        const ownerDrivers = snap.docs.filter(d => {
          const dd: any = d.data();
          if (SHOW_ALL_REGISTERED_DRIVERS) return true;
          return (
            (dd.owner_id || dd.ownerId) === ownerId ||
            linkedIds.has(d.id) ||
            (!!dd.uid && linkedIds.has(String(dd.uid)))
          );
        });
        console.log('DRIVERS total:', snap.size, '| for this owner:', ownerDrivers.length, '| ownerId:', ownerId);

        const list: DriverInfo[] = await Promise.all(
          ownerDrivers.map(async d => {
            const dd: any = d.data();
            const driverId = d.id;
            let currentLocation = '';
            let lastTripDestination = '';
            let completedTripsCount = 0;

            // Completed trips → last drop-off = current location (sorted on client, no index needed)
            try {
              const tripsSnap = await firestore()
                .collection('trips')
                .where('driver_id', '==', driverId)
                .where('status', '==', 'completed')
                .get();
              completedTripsCount = tripsSnap.size;

              if (!tripsSnap.empty) {
                const sorted = tripsSnap.docs
                  .map(t => t.data() as any)
                  .sort(
                    (a, b) =>
                      (toDate(b.completed_at)?.getTime() || 0) - (toDate(a.completed_at)?.getTime() || 0),
                  );
                const last = sorted[0];
                currentLocation = last.dropoff_location || last.current_city || '';
                lastTripDestination = last.dropoff_location || '';
              }
            } catch (e) {
              console.error('driver trips failed:', e);
            }

            if (!currentLocation) {
              currentLocation = dd.currentCity || dd.city || '';
            }

            // Real-time location (needs composite index: driver_id + timestamp)
            try {
              const locSnap = await firestore()
                .collection('driver_locations')
                .where('driver_id', '==', driverId)
                .orderBy('timestamp', 'desc')
                .limit(1)
                .get();
              if (!locSnap.empty) {
                const latest: any = locSnap.docs[0].data();
                if (latest.city) currentLocation = latest.city;
              }
            } catch (e) {
              console.warn('driver_locations query skipped:', e);
            }

            return {
              id: driverId,
              name: dd.name || dd.driver_name || 'Unknown Driver',
              currentLocation: currentLocation || NO_LOCATION,
              lastTripDestination,
              completedTripsCount,
              status: dd.status || 'available',
            };
          }),
        );

        if (!alive) return;
        setDrivers(list);
        if (list.length > 0) setSelectedDriver(list[0]);
      } catch (error: any) {
        console.error('Error fetching drivers:', error);
        Alert.alert('Error', 'Failed to load drivers data');
      } finally {
        if (alive) setLoadingDrivers(false);
      }
    };

    run();
    return () => { alive = false; };
  }, [ownerId]);

  // ── Load return loads for selected driver ──
  useEffect(() => {
    if (!selectedDriver || selectedDriver.currentLocation === NO_LOCATION) {
      setReturnLoads([]);
      return;
    }

    let alive = true;

    const run = async () => {
      setLoadingLoads(true);
      try {
        // Only status filter on server (no composite index); location match on client
        const snap = await firestore().collection('bookings').where('status', '==', 'active').get();
        const from = norm(selectedDriver.currentLocation);

        const matching = snap.docs.filter(b => {
          const p = norm((b.data() as any).pickup_location);
          return !!p && (p === from || p.includes(from) || from.includes(p));
        });

        const loads = await Promise.all(
          matching.map(async b => {
            const data: any = b.data();
            let companyName = 'Unknown';
            if (data.company_id) {
              for (const col of ['companyOwners', 'users']) {
                try {
                  const c: any = await firestore().collection(col).doc(data.company_id).get();
                  if (typeof c.exists === 'function' ? c.exists() : c.exists) {
                    const cd: any = c.data();
                    companyName = cd?.companyName || cd?.name || 'Company';
                    break;
                  }
                } catch {}
              }
            }
            return {
              id: b.id,
              pickup_location: data.pickup_location || '',
              dropoff_location: data.dropoff_location || '',
              pickup_date: data.pickup_date,
              goods_type: data.goods_type || '',
              weight: data.weight || 0,
              truck_type_needed: data.truck_type_needed || 'Any',
              budget: data.budget ?? null,
              company_name: companyName,
              status: data.status,
              _ts: toDate(data.created_at)?.getTime() || 0,
            };
          }),
        );

        loads.sort((a, b) => b._ts - a._ts);
        if (alive) setReturnLoads(loads);
      } catch (error: any) {
        console.error('Error loading return loads:', error);
        Alert.alert('Error', 'Failed to load return loads');
      } finally {
        if (alive) setLoadingLoads(false);
      }
    };

    run();
    return () => { alive = false; };
  }, [selectedDriver?.id, selectedDriver?.currentLocation]);

  const filteredLoads = useMemo(() => {
    const term = norm(searchDestination);
    if (!term) return returnLoads;
    return returnLoads.filter(l => norm(l.dropoff_location).includes(term));
  }, [searchDestination, returnLoads]);

  const hasLocation = !!selectedDriver && selectedDriver.currentLocation !== NO_LOCATION;

  const sendOffer = (load: ReturnLoad) => {
    if (!selectedDriver) return;
    navigation.navigate('SendOfferDriver', {
      bookingId: load.id,
      driverLocation: selectedDriver.currentLocation,
      driverId: selectedDriver.id,
    });
  };

  // ── Loading screen ──
  if (loadingDrivers) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Drivers</Text>
        <Text style={styles.loadingSubtitle}>Please wait...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
      <View style={styles.headerWrapper}>
        <LinearGradient colors={[C.bg, C.surface]} style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <View style={styles.backBtnInner}>
              <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
            </View>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Return Loads</Text>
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Driver selection */}
        {drivers.length > 0 ? (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="people-outline" size={15} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>Select Driver</Text>
            </View>

            {drivers.map(driver => {
              const active = selectedDriver?.id === driver.id;
              return (
                <TouchableOpacity
                  key={driver.id}
                  activeOpacity={0.8}
                  onPress={() => setSelectedDriver(driver)}
                  style={[styles.driverItem, active && styles.driverItemActive]}
                >
                  <View style={styles.driverRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.driverName}>{driver.name}</Text>
                      <View style={styles.driverLocRow}>
                        <Ionicons name="navigate-outline" size={13} color={active ? C.neonGreen : C.textSecondary} />
                        <Text style={styles.driverLocText}>{driver.currentLocation}</Text>
                      </View>
                    </View>
                    <View style={styles.driverRight}>
                      <Text style={styles.driverTrips}>{driver.completedTripsCount} trips completed</Text>
                      <Text style={[styles.driverStatus, { color: statusColor(driver.status) }]}>
                        {driver.status}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={styles.sectionCard}>
            <View style={styles.emptyBlock}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="people-outline" size={26} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No Drivers Found</Text>
              <Text style={styles.emptySub}>Please add drivers first to see return loads.</Text>
              <TouchableOpacity
                style={[styles.emptyBtn, styles.emptyBtnFill]}
                onPress={() => navigation.navigate('MyDrivers')}
              >
                <Text style={[styles.emptyBtnText, styles.emptyBtnTextFill]}>Add Drivers</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Selected driver info */}
        {hasLocation && selectedDriver && (
          <LinearGradient colors={[`${C.neonGreen}30`, `${C.accent}20`]} style={styles.gradCard}>
            <View style={styles.selRow}>
              <View style={styles.selIcon}>
                <Ionicons name="navigate" size={22} color={C.neonGreen} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.selLabel}>Selected Driver</Text>
                <Text style={styles.selName}>{selectedDriver.name}</Text>
                <Text style={styles.selLoc}>Current Location: {selectedDriver.currentLocation}</Text>
              </View>
            </View>
            <Text style={styles.selNote}>
              Showing return loads from <Text style={styles.selNoteBold}>{selectedDriver.currentLocation}</Text> to any destination.
              {selectedDriver.completedTripsCount === 0 && (
                <Text style={styles.selNoteSmall}>
                  {'\n'}Note: This driver has no completed trips yet. Location is from profile.
                </Text>
              )}
            </Text>
          </LinearGradient>
        )}

        {/* Search */}
        {hasLocation && selectedDriver && (
          <>
            <View style={styles.searchWrap}>
              <Ionicons name="search" size={20} color={C.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={searchDestination}
                onChangeText={setSearchDestination}
                placeholder={`Search destination (from ${selectedDriver.currentLocation} to ...)`}
                placeholderTextColor={C.textMuted}
                selectionColor={C.neonGreen}
                returnKeyType="search"
              />
              {!!searchDestination && (
                <TouchableOpacity onPress={() => setSearchDestination('')}>
                  <Ionicons name="close-circle" size={18} color={C.textMuted} />
                </TouchableOpacity>
              )}
            </View>
            {!!searchDestination && (
              <Text style={styles.searchHint}>
                Showing loads from <Text style={styles.bold}>{selectedDriver.currentLocation}</Text> to{' '}
                <Text style={styles.bold}>{searchDestination}</Text>
              </Text>
            )}

            <Text style={styles.countText}>
              <Text style={styles.countNum}>{filteredLoads.length}</Text> return loads available
              {!!searchDestination && ` from ${selectedDriver.currentLocation} to ${searchDestination}`}
            </Text>
          </>
        )}

        {/* Loads list */}
        {!selectedDriver ? (
          drivers.length > 0 && (
            <View style={styles.sectionCard}>
              <View style={styles.emptyBlock}>
                <View style={styles.emptyIconWrap}>
                  <Ionicons name="location-outline" size={26} color={C.textMuted} />
                </View>
                <Text style={styles.emptyTitle}>Select a Driver</Text>
                <Text style={styles.emptySub}>Please select a driver from above to see available return loads.</Text>
              </View>
            </View>
          )
        ) : !hasLocation ? (
          <View style={styles.sectionCard}>
            <View style={styles.emptyBlock}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="location-outline" size={26} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>Driver Location Not Available</Text>
              <Text style={styles.emptySub}>
                {selectedDriver.completedTripsCount === 0
                  ? 'This driver has no completed trips yet. Complete a trip to get real location.'
                  : 'Driver location could not be determined.'}
              </Text>
              <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('DriverTrips')}>
                <Text style={styles.emptyBtnText}>View Trips</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : loadingLoads ? (
          <View style={styles.loadsLoader}>
            <ActivityIndicator size="large" color={C.neonGreen} />
          </View>
        ) : filteredLoads.length === 0 ? (
          <View style={styles.sectionCard}>
            <View style={styles.emptyBlock}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons name="package-variant" size={26} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No Return Loads Available</Text>
              <Text style={styles.emptySub}>
                {searchDestination
                  ? `No active bookings found from ${selectedDriver.currentLocation} to ${searchDestination}`
                  : `No active bookings starting from ${selectedDriver.currentLocation} at the moment`}
                {'\n\n'}Try searching for a different destination or check back later.
              </Text>
            </View>
          </View>
        ) : (
          filteredLoads.map(load => (
            <View key={load.id} style={styles.sectionCard}>
              <View style={styles.loadTop}>
                <View style={styles.loadRoute}>
                  <Ionicons name="location" size={18} color={C.orange} />
                  <Text style={styles.loadRouteText}>
                    {load.pickup_location} → {load.dropoff_location}
                  </Text>
                </View>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>Return Load</Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <Ionicons name="calendar-outline" size={16} color={C.textMuted} />
                <Text style={styles.metaText}>Pickup: {formatDate(load.pickup_date)}</Text>
              </View>
              <View style={styles.metaRow}>
                <Ionicons name="cube-outline" size={16} color={C.textMuted} />
                <Text style={styles.metaText}>{load.goods_type}, {load.weight} tons</Text>
              </View>
              <View style={styles.metaRow}>
                <MaterialCommunityIcons name="truck-outline" size={16} color={C.textMuted} />
                <Text style={styles.metaText}>Truck needed: {load.truck_type_needed}</Text>
              </View>
              {!!load.budget && (
                <View style={styles.metaRow}>
                  <Ionicons name="cash-outline" size={16} color={C.neonGreen} />
                  <Text style={styles.budgetText}>Budget: PKR {load.budget.toLocaleString()}</Text>
                </View>
              )}

              <View style={styles.loadFooter}>
                <Text style={styles.postedBy} numberOfLines={1}>Posted by: {load.company_name}</Text>
                <TouchableOpacity style={styles.offerBtn} onPress={() => sendOffer(load)}>
                  <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.offerBtnGrad}>
                    <Text style={styles.offerBtnText}>SEND OFFER</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default ReturnLoads;
