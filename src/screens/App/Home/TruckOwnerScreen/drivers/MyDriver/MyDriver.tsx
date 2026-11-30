

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';

import styles from './style';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  accent: '#4DD9FF',
  neonBlue: '#4DD9FF',
  neonGreen: '#00E5A0',
  yellow: '#FBBF24',
  textPrimary: '#E8F4FF',
  textMuted: '#4A6B84',
};

type DriverStatus =
  | 'available'
  | 'on_trip'
  | 'off_duty'
  | 'pending_activation';

interface Driver {
  id: string;
  uid: string;
  name: string;
  email: string;
  phone: string;
  license_number: string;
  experience: string;
  address: string;
  city: string;
  status: DriverStatus;
  current_trip_id?: string;
  current_trip_route?: string;
}

const getDriverStatus = (value: unknown): DriverStatus => {
  if (
    value === 'available' ||
    value === 'on_trip' ||
    value === 'off_duty' ||
    value === 'pending_activation'
  ) {
    return value;
  }

  return 'available';
};

const StatusBadge: React.FC<{ status: DriverStatus }> = ({
  status,
}) => {
  const config = {
    available: {
      label: 'AVAILABLE',
      color: C.neonGreen,
    },
    on_trip: {
      label: 'ON TRIP',
      color: C.accent,
    },
    off_duty: {
      label: 'OFF DUTY',
      color: C.textMuted,
    },
    pending_activation: {
      label: 'PENDING',
      color: C.yellow,
    },
  }[status];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${config.color}18`,
          borderColor: `${config.color}40`,
        },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          { color: config.color },
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
};

const MyDrivers: React.FC = () => {
  const navigation = useNavigation();

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    // Listen to ALL documents in the top-level drivers collection.
    // No owner_id or ownerId filter is applied.
    const unsubscribe = firestore()
      .collection('drivers')
      .onSnapshot(
        async snapshot => {
          try {
            const list: Driver[] = await Promise.all(
              snapshot.docs.map(async docSnap => {
                const data = docSnap.data();

                let currentTripRoute = '';

                const tripId =
                  data.current_trip_id ||
                  data.currentTripId ||
                  '';

                if (
                  getDriverStatus(data.status) === 'on_trip' &&
                  tripId
                ) {
                  try {
                    const tripDoc = await firestore()
                      .collection('trips')
                      .doc(String(tripId))
                      .get();

                    if (tripDoc.exists()) {
                      const trip = tripDoc.data();

                      const pickup =
                        trip?.pickup_location ||
                        trip?.pickupLocation ||
                        '';

                      const dropoff =
                        trip?.dropoff_location ||
                        trip?.dropoffLocation ||
                        '';

                      currentTripRoute = [pickup, dropoff]
                        .filter(Boolean)
                        .join(' → ');
                    }
                  } catch (tripError) {
                    console.warn(
                      'Could not load driver trip:',
                      tripError,
                    );
                  }
                }

                return {
                  id: docSnap.id,

                  uid: String(
                    data.uid || docSnap.id,
                  ),

                  name: String(
                    data.name || 'Unknown Driver',
                  ),

                  email: String(
                    data.email || '',
                  ),

                  phone: String(
                    data.phoneNumber ||
                    data.phone ||
                    'N/A',
                  ),

                  license_number: String(
                    data.licenseNumber ||
                    data.license_number ||
                    'N/A',
                  ),

                  experience: String(
                    data.experience || 'N/A',
                  ),

                  address: String(
                    data.address || '',
                  ),

                  city: String(
                    data.city || '',
                  ),

                  status: getDriverStatus(data.status),

                  current_trip_id: tripId
                    ? String(tripId)
                    : undefined,

                  current_trip_route: currentTripRoute,
                };
              }),
            );

            if (mounted) {
              setDrivers(list);
              setError('');
              setLoading(false);
            }
          } catch (fetchError) {
            console.error(
              'Error processing drivers:',
              fetchError,
            );

            if (mounted) {
              setError(
                'Could not load driver information.',
              );
              setLoading(false);
            }
          }
        },
        firestoreError => {
          console.error(
            'Firestore drivers listener error:',
            firestoreError,
          );

          if (mounted) {
            setError(
              'Unable to load drivers. Check your Firebase connection and Firestore rules.',
            );
            setLoading(false);
          }
        },
      );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const availableCount = drivers.filter(
    driver => driver.status === 'available',
  ).length;

  const onTripCount = drivers.filter(
    driver => driver.status === 'on_trip',
  ).length;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={C.bg}
        />

        <ActivityIndicator
          size="large"
          color={C.neonGreen}
        />

        <Text style={styles.loadingTitle}>
          Loading drivers...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.bg}
      />

      {/* Header */}
      <View style={styles.headerWrapper}>
        <LinearGradient
          colors={[C.bg, C.surface]}
          style={styles.header}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <View style={styles.backBtnInner}>
              <Ionicons
                name="arrow-back"
                size={20}
                color={C.textPrimary}
              />
            </View>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              My Drivers
            </Text>
          </View>

          <View style={{ width: 40 }} />
        </LinearGradient>

        <LinearGradient
          colors={[
            C.neonGreen,
            C.accent,
            'transparent',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.headerLine}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Total + Add Driver */}
        <View style={styles.topRow}>
          <View>
            <Text style={styles.totalText}>
              Total:{' '}
              <Text style={styles.totalCount}>
                {drivers.length}
              </Text>
            </Text>

            <Text style={styles.subCounts}>
              Available: {availableCount} | On Trip:{' '}
              {onTripCount}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate('AddDriver' as never)
            }
          >
            <LinearGradient
              colors={[C.accent, C.neonBlue]}
              style={styles.addBtn}
            >
              <Ionicons
                name="add"
                size={16}
                color={C.bg}
              />

              <Text style={styles.addBtnText}>
                ADD DRIVER
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Firebase error */}
        {!!error && (
          <View style={styles.infoCard}>
            <Text style={styles.infoCardText}>
              {error}
            </Text>
          </View>
        )}

        {/* Driver List */}
        {drivers.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="account-off-outline"
              size={40}
              color={C.textMuted}
            />

            <Text style={styles.emptyStateText}>
              No drivers registered yet
            </Text>

            <TouchableOpacity
              style={styles.emptyStateBtn}
              onPress={() =>
                navigation.navigate('AddDriver' as never)
              }
            >
              <Text style={styles.emptyStateBtnText}>
                Add Your First Driver
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {drivers.map(driver => (
              <View
                key={driver.id}
                style={styles.driverCard}
              >
                <View style={styles.driverTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {driver.name
                        .charAt(0)
                        .toUpperCase()}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      <Text
                        style={styles.driverName}
                        numberOfLines={1}
                      >
                        {driver.name}
                      </Text>

                      <StatusBadge
                        status={driver.status}
                      />
                    </View>

                    {!!driver.email && (
                      <View style={styles.infoRow}>
                        <Feather
                          name="mail"
                          size={12}
                          color={C.textMuted}
                        />

                        <Text style={styles.infoText}>
                          {driver.email}
                        </Text>
                      </View>
                    )}

                    <View style={styles.infoRow}>
                      <Feather
                        name="phone"
                        size={12}
                        color={C.textMuted}
                      />

                      <Text style={styles.infoText}>
                        {driver.phone}
                      </Text>
                    </View>

                    {!!driver.city && (
                      <Text style={styles.metaText}>
                        City: {driver.city}
                      </Text>
                    )}

                    <Text style={styles.metaText}>
                      License: {driver.license_number}
                    </Text>

                    <Text style={styles.metaText}>
                      Experience: {driver.experience}
                    </Text>

                    {!!driver.current_trip_route && (
                      <Text style={styles.currentTrip}>
                        Current: {driver.current_trip_route}
                      </Text>
                    )}
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.historyBtn}
                  onPress={() =>
                    navigation.navigate(
                      'DriverHistory' as never,
                      { id: driver.id } as never,
                    )
                  }
                >
                  <Text style={styles.historyBtnText}>
                    View History →
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Information Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>
            Driver Registration
          </Text>

          <Text style={styles.infoCardText}>
            All registered drivers from the Firebase
            drivers collection are displayed here.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default MyDrivers;

