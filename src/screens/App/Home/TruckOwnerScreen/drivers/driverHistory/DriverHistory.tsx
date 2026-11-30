// DriverHistory/index.tsx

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

import firestore from '@react-native-firebase/firestore';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import styles from './style';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  text: '#E8F4FF',
  secondary: '#6BBEE0',
  muted: '#7190A8',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  red: '#FF6B7A',
  yellow: '#FBBF24',
};

interface TripHistory {
  id: string;
  route: string;
  dates: string;
  amount: number;
  expenses: number;
  profit: number;
  rating: number;
}

interface DriverInfo {
  id: string;
  name: string;
  totalTrips: number;
  totalEarnings: number;
  avgRating: number;
}

const formatDate = (value: any): string => {
  if (!value) return 'Not available';

  try {
    const date =
      typeof value?.toDate === 'function'
        ? value.toDate()
        : new Date(value);

    return Number.isNaN(date.getTime())
      ? 'Not available'
      : date.toLocaleDateString();
  } catch {
    return 'Not available';
  }
};

const money = (value: number) =>
  Math.round(value).toLocaleString();

const numberValue = (value: any): number => {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
};

const DriverHistory: React.FC = () => {
  const navigation = useNavigation<any>();
  const routeParams = useRoute<any>().params;
  const insets = useSafeAreaInsets();

  const driverId: string | undefined = routeParams?.id;

  const [driverInfo, setDriverInfo] =
    useState<DriverInfo | null>(null);

  const [trips, setTrips] = useState<TripHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchHistory = async () => {
      if (!driverId) {
        setError('Driver ID is missing.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        // Driver document
        let driverDoc = await firestore()
          .collection('drivers')
          .doc(driverId)
          .get();

        if (!driverDoc.exists()) {
          driverDoc = await firestore()
            .collection('drivers')
            .doc(driverId)
            .get();
        }

        if (!driverDoc.exists()) {
          if (mounted) {
            setDriverInfo(null);
            setTrips([]);
            setError('Driver not found in Firebase.');
          }
          return;
        }

        const driverData = driverDoc.data() || {};
        const driverUid = String(
          driverData.uid || driverDoc.id,
        );

        // Find trips by Firestore document ID and auth UID
        const identifiers = Array.from(
          new Set([driverId, driverUid]),
        );

        const results = await Promise.all(
          identifiers.map(identifier =>
            firestore()
              .collection('trips')
              .where('driver_id', '==', identifier)
              .get(),
          ),
        );

        const uniqueTrips = new Map<string, any>();

        results.forEach(snapshot => {
          snapshot.docs.forEach(tripDoc => {
            uniqueTrips.set(tripDoc.id, tripDoc);
          });
        });

        const tripDocs = Array.from(uniqueTrips.values())
          .sort((a, b) => {
            const getTime = (item: any) =>
              item.data().created_at?.toMillis?.() ??
              item.data().started_at?.toMillis?.() ??
              0;

            return getTime(b) - getTime(a);
          });

        const tripList = await Promise.all(
          tripDocs.map(async tripDoc => {
            const data = tripDoc.data();

            const expenseSnapshot = await firestore()
              .collection('expenses')
              .where('trip_id', '==', tripDoc.id)
              .get();

            const expenses = expenseSnapshot.docs.reduce(
              (sum, expenseDoc) =>
                sum + numberValue(expenseDoc.data().amount),
              0,
            );

            const amount = numberValue(
              data.price ?? data.amount,
            );

            const startDate =
              data.started_at ?? data.start_date;

            const endDate =
              data.completed_at ?? data.end_date;

            const pickup =
              data.pickup_location ??
              data.pickupLocation ??
              'Unknown pickup';

            const dropoff =
              data.dropoff_location ??
              data.dropoffLocation ??
              'Unknown destination';

            return {
              id: tripDoc.id,
              route: `${pickup} → ${dropoff}`,
              dates: `${formatDate(startDate)} - ${
                endDate ? formatDate(endDate) : 'Ongoing'
              }`,
              amount,
              expenses,
              profit: amount - expenses,
              rating: numberValue(data.owner_rating),
            };
          }),
        );

        const totalEarnings = tripList.reduce(
          (sum, trip) => sum + trip.profit,
          0,
        );

        const ratedTrips = tripList.filter(
          trip => trip.rating > 0,
        );

        const ratingSum = ratedTrips.reduce(
          (sum, trip) => sum + trip.rating,
          0,
        );

        if (mounted) {
          setDriverInfo({
            id: driverId,
            name: driverData.name || 'Unknown Driver',
            totalTrips: tripList.length,
            totalEarnings,
            avgRating:
              ratedTrips.length > 0
                ? ratingSum / ratedTrips.length
                : 0,
          });

          setTrips(tripList);
        }
      } catch (err: any) {
        console.error('Driver history error:', err);

        if (mounted) {
          setError(
            err?.message || 'Failed to load driver history.',
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchHistory();

    return () => {
      mounted = false;
    };
  }, [driverId]);

  const goBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  // Header sits below the status bar / notch
  const renderHeader = () => (
    <View style={{ paddingTop: insets.top + 8, backgroundColor: C.bg }}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={goBack}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={21}
            color={C.text}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Driver History
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.headerLine} />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={C.bg}
        />

        {renderHeader()}

        <View style={styles.center}>
          <ActivityIndicator size="large" color={C.cyan} />
          <Text style={styles.loadingText}>
            Loading driver history...
          </Text>
        </View>
      </View>
    );
  }

  if (error || !driverInfo) {
    return (
      <View style={styles.container}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={C.bg}
        />

        {renderHeader()}

        <View style={styles.center}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={46}
            color={C.red}
          />

          <Text style={styles.errorText}>
            {error || 'Driver not found.'}
          </Text>

          <TouchableOpacity
            style={styles.backAction}
            onPress={goBack}
          >
            <Text style={styles.backActionText}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={C.bg}
      />

      {renderHeader()}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Driver details */}
        <View style={styles.driverCard}>
          <View style={styles.driverAvatar}>
            <Text style={styles.avatarText}>
              {driverInfo.name.charAt(0).toUpperCase()}
            </Text>
          </View>

          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>
              {driverInfo.name}
            </Text>
            <Text style={styles.driverSubtitle}>
              Driver trip performance
            </Text>
          </View>

          <MaterialCommunityIcons
            name="steering"
            size={28}
            color={C.cyan}
          />
        </View>

        {/* Statistics */}
        <Text style={styles.sectionTitle}>
          Performance Overview
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.tripStatIcon}>
              <MaterialCommunityIcons
                name="truck-fast-outline"
                size={21}
                color={C.cyan}
              />
            </View>

            <Text style={styles.statNumber}>
              {driverInfo.totalTrips}
            </Text>

            <Text style={styles.statLabel}>
              Total Trips
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.profitStatIcon}>
              <Feather
                name="trending-up"
                size={21}
                color={C.green}
              />
            </View>

            <Text
              style={[styles.statNumber, { color: C.green }]}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {money(driverInfo.totalEarnings)}
            </Text>

            <Text style={styles.statLabel}>
              Total Profit
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.ratingStatIcon}>
              <Ionicons
                name="star"
                size={21}
                color={C.yellow}
              />
            </View>

            <Text style={styles.statNumber}>
              {driverInfo.avgRating.toFixed(1)}
            </Text>

            <Text style={styles.statLabel}>
              Avg Rating
            </Text>
          </View>
        </View>

        {/* Trip history */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Trip History
            </Text>

            <Text style={styles.sectionSubtitle}>
              {trips.length} trip
              {trips.length === 1 ? '' : 's'} found
            </Text>
          </View>

          <MaterialCommunityIcons
            name="history"
            size={25}
            color={C.cyan}
          />
        </View>

        {trips.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons
              name="truck-outline"
              size={43}
              color={C.muted}
            />

            <Text style={styles.emptyTitle}>
              No trips found
            </Text>

            <Text style={styles.emptySubtitle}>
              Trips linked to this driver will appear here.
            </Text>
          </View>
        ) : (
          trips.map((trip, index) => (
            <TouchableOpacity
              key={trip.id}
              activeOpacity={0.85}
              style={styles.tripCard}
              onPress={() =>
                navigation.navigate('TripDetails', {
                  id: trip.id,
                })
              }
            >
              <View style={styles.tripTopRow}>
                <View style={styles.tripIcon}>
                  <MaterialCommunityIcons
                    name="truck-outline"
                    size={22}
                    color={C.cyan}
                  />
                </View>

                <View style={styles.tripTitleContainer}>
                  <Text style={styles.tripNumber}>
                    TRIP #{index + 1}
                  </Text>

                  <Text style={styles.tripRoute}>
                    {trip.route}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={19}
                  color={C.muted}
                />
              </View>

              <View style={styles.dateRow}>
                <Feather
                  name="calendar"
                  size={15}
                  color={C.secondary}
                />

                <Text style={styles.dateText}>
                  {trip.dates}
                </Text>
              </View>

              <View style={styles.financialGrid}>
                <View style={styles.financialItem}>
                  <Text style={styles.financialLabel}>
                    Amount
                  </Text>
                  <Text
                    style={[
                      styles.financialValue,
                      { color: C.cyan },
                    ]}
                  >
                    {money(trip.amount)}
                  </Text>
                </View>

                <View style={styles.financialItem}>
                  <Text style={styles.financialLabel}>
                    Expenses
                  </Text>
                  <Text
                    style={[
                      styles.financialValue,
                      { color: C.red },
                    ]}
                  >
                    {money(trip.expenses)}
                  </Text>
                </View>

                <View style={styles.financialItem}>
                  <Text style={styles.financialLabel}>
                    Profit
                  </Text>
                  <Text
                    style={[
                      styles.financialValue,
                      {
                        color:
                          trip.profit >= 0
                            ? C.green
                            : C.red,
                      },
                    ]}
                  >
                    {money(trip.profit)}
                  </Text>
                </View>
              </View>

              {trip.rating > 0 && (
                <View style={styles.ratingRow}>
                  <Ionicons
                    name="star"
                    size={16}
                    color={C.yellow}
                  />

                  <Text style={styles.ratingText}>
                    Rating: {trip.rating.toFixed(1)}
                  </Text>
                </View>
              )}

              <View style={styles.viewDetailsRow}>
                <Text style={styles.viewDetailsText}>
                  View Trip Details
                </Text>

                <Feather
                  name="arrow-up-right"
                  size={15}
                  color={C.cyan}
                />
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default DriverHistory;
