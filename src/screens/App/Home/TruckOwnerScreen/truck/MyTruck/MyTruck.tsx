// MyTrucks/index.tsx

import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StatusBar,
  ActivityIndicator, Platform, Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles from './style';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  text: '#E8F4FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  neonBlue: '#4DD9FF',
  neonGreen: '#00E5A0',
  green: '#00E5A0',
  red: '#EF4444',
  yellow: '#FBBF24',
};

type TruckStatus = 'available' | 'booked' | 'on_trip';

interface Truck {
  id: string;
  truck_number: string;
  truck_type: string;
  capacity: number;
  body_type: string;
  status: TruckStatus;
  driver_name?: string;
  driver_id?: string;
  model?: string;
  year?: string;
  current_trip_id?: string;
}

const FILTERS = ['All', 'Available', 'Booked', 'On Trip'];

const StatusBadge: React.FC<{ status: TruckStatus }> = ({ status }) => {
  const config = {
    available: { label: 'AVAILABLE', color: C.neonGreen },
    booked:    { label: 'BOOKED',    color: C.yellow },
    on_trip:   { label: 'ON TRIP',   color: C.accent },
  }[status];

  return (
    <View style={[styles.badge, { backgroundColor: `${config.color}18`, borderColor: `${config.color}40` }]}>
      <Text style={[styles.badgeText, { color: config.color }]}>{config.label}</Text>
    </View>
  );
};

const TruckCard: React.FC<{ truck: Truck; onEdit: () => void; onViewDetails: () => void }> = ({
  truck, onEdit, onViewDetails
}) => {
  const actionLabel =
    truck.status === 'on_trip' ? 'Track Trip' :
    truck.status === 'booked'  ? 'View Booking' :
    'View Details';

  return (
    <View style={styles.truckCard}>
      <View style={styles.truckCardTop}>
        <View style={{ flex: 1 }}>
          <View style={styles.truckNumRow}>
            <Text style={styles.truckNumber}>{truck.truck_number}</Text>
            <StatusBadge status={truck.status} />
          </View>
          <View style={styles.truckInfoRow}>
            <MaterialCommunityIcons name="truck-outline" size={13} color={C.textMuted} />
            <Text style={styles.truckInfoText}>{truck.truck_type} Â· {truck.capacity} tons</Text>
          </View>
          <View style={styles.truckInfoRow}>
            <Ionicons name="cube-outline" size={13} color={C.textMuted} />
            <Text style={styles.truckInfoText}>{truck.body_type}</Text>
          </View>
          {!!truck.driver_name && (
            <View style={styles.truckInfoRow}>
              <Ionicons name="person-outline" size={13} color={C.textMuted} />
              <Text style={styles.truckInfoText}>Driver: {truck.driver_name}</Text>
            </View>
          )}
          {!!truck.model && (
            <Text style={styles.truckModel}>{truck.model} {truck.year}</Text>
          )}
        </View>
      </View>

      <View style={styles.truckBtnRow}>
        <TouchableOpacity style={styles.truckBtn} onPress={onEdit}>
          <Text style={styles.truckBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.truckBtn} onPress={onViewDetails}>
          <Text style={styles.truckBtnText}>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const MyTrucks: React.FC = () => {
  const navigation = useNavigation();
  const ownerId = auth().currentUser?.uid || '';

  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!ownerId) return;

    const unsubscribe = firestore()
      .collection('trucks')
      .where('owner_id', '==', ownerId)
      .onSnapshot(async snapshot => {
        const trucksList: Truck[] = [];

        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();

          let driverName = '';
          if (data.current_driver_id) {
            try {
              const driverDoc = await firestore().collection('drivers').doc(data.current_driver_id).get();
              if ((typeof driverDoc?.exists === 'function' ? (driverDoc.exists as any)() : !!driverDoc?.exists)) driverName = driverDoc.data()?.name || '';
            } catch (err) {
              console.error('Error fetching driver:', err);
            }
          }

          let currentTripId = '';
          if (data.status === 'on_trip') {
            try {
              const tripsSnap = await firestore()
                .collection('trips')
                .where('truck_id', '==', docSnap.id)
                .where('status', 'in', ['confirmed', 'in-progress', 'picked-up'])
                .get();
              if (!tripsSnap.empty) currentTripId = tripsSnap.docs[0].id;
            } catch (err) {
              console.error('Error fetching active trip:', err);
            }
          }

          trucksList.push({
            id: docSnap.id,
            truck_number: data.truck_number,
            truck_type: data.truck_type,
            capacity: data.capacity,
            body_type: data.body_type,
            status: data.status || 'available',
            driver_name: driverName,
            driver_id: data.current_driver_id,
            model: data.model,
            year: data.year,
            current_trip_id: currentTripId,
          });
        }

        setTrucks(trucksList);
        setLoading(false);
      }, error => {
        console.error('Error fetching trucks:', error);
        setLoading(false);
      });

    return () => unsubscribe();
  }, [ownerId]);

  const handleViewDetails = (truck: Truck) => {
    if (truck.status === 'on_trip' && truck.current_trip_id) {
      navigation.navigate('TripDetails' as never, { tripId: truck.current_trip_id } as never);
    } else if (truck.status === 'booked') {
      Alert.alert('Booked', 'Truck is booked for an upcoming trip');
    } else {
      navigation.navigate('AddTruck' as never, { id: truck.id } as never);
    }
  };

  const filteredTrucks = trucks.filter(truck => {
    if (filter === 'all') return true;
    if (filter === 'available') return truck.status === 'available';
    if (filter === 'booked') return truck.status === 'booked';
    if (filter === 'on trip') return truck.status === 'on_trip';
    return true;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading your trucks...</Text>
      </View>
    );
  }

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
            <Text style={styles.headerTitle}>My Fleet</Text>
          </View>
          <View style={{ width: 40 }} />
        </LinearGradient>
        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Total + Add */}
        <View style={styles.topRow}>
          <Text style={styles.totalText}>
            Total Trucks: <Text style={styles.totalCount}>{trucks.length}</Text>
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('AddTruck' as never)}>
            <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.addBtn}>
              <Ionicons name="add" size={16} color="#0D1B35" />
              <Text style={styles.addBtnText}>ADD TRUCK</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {FILTERS.map(f => {
            const key = f.toLowerCase();
            const active = filter === key;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Truck list */}
        {filteredTrucks.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="truck-off-road" size={40} color={C.textMuted} />
            <Text style={styles.emptyStateText}>No trucks found</Text>
            <TouchableOpacity style={styles.emptyStateBtn} onPress={() => navigation.navigate('AddTruck' as never)}>
              <Text style={styles.emptyStateBtnText}>Add Your First Truck</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {filteredTrucks.map(truck => (
              <TruckCard
                key={truck.id}
                truck={truck}
                onEdit={() => navigation.navigate('AddTruck' as never, { id: truck.id } as never)}
                onViewDetails={() => handleViewDetails(truck)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default MyTrucks;

