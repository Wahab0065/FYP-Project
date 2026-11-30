// TruckDetails/index.tsx

import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StatusBar,
  ActivityIndicator, Platform, Linking, Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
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

interface TruckDetailsData {
  id: string;
  truck_number: string;
  truck_type: string;
  capacity: number;
  body_type: string;
  status: TruckStatus;
  model?: string;
  year?: string;
  color?: string;
  created_at: any;
  driver_name?: string;
  driver_phone?: string;
  driver_id?: string;
  current_trip_id?: string;
}

const StatusBadge: React.FC<{ status: TruckStatus }> = ({ status }) => {
  const config = {
    available: { label: 'AVAILABLE', color: C.neonGreen },
    booked:    { label: 'BOOKED',    color: C.yellow },
    on_trip:   { label: 'ON TRIP',   color: C.accent },
  }[status];

  return (
    <View style={[styles.badge, { backgroundColor: `${config.color}20`, borderColor: `${config.color}50` }]}>
      <Text style={[styles.badgeText, { color: config.color }]}>{config.label}</Text>
    </View>
  );
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const TruckDetails: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const truckId: string = route.params?.id;
  const ownerId = auth().currentUser?.uid || '';

  const [truck, setTruck] = useState<TruckDetailsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!truckId || !ownerId) return;
    fetchTruckDetails();
  }, [truckId, ownerId]);

  const fetchTruckDetails = async () => {
    try {
      const truckDoc = await firestore().collection('trucks').doc(truckId).get();
      if (!(typeof truckDoc?.exists === 'function' ? (truckDoc.exists as any)() : !!truckDoc?.exists)) {
        Alert.alert('Not found', 'Truck not found');
        navigation.goBack();
        return;
      }

      const data = truckDoc.data()!;

      if (data.owner_id !== ownerId) {
        Alert.alert('Unauthorized', 'You cannot view this truck');
        navigation.goBack();
        return;
      }

      let driverName = '';
      let driverPhone = '';
      if (data.current_driver_id) {
        try {
          const driverDoc = await firestore().collection('drivers').doc(data.current_driver_id).get();
          if ((typeof driverDoc?.exists === 'function' ? (driverDoc.exists as any)() : !!driverDoc?.exists)) {
            driverName = driverDoc.data()?.name || '';
            driverPhone = driverDoc.data()?.phone || '';
          }
        } catch (err) {
          console.error('Error fetching driver:', err);
        }
      }

      let currentTripId = '';
      if (data.status === 'on_trip') {
        try {
          const tripsSnap = await firestore()
            .collection('trips')
            .where('truck_id', '==', truckId)
            .where('status', 'in', ['confirmed', 'in-progress', 'picked-up'])
            .get();
          if (!tripsSnap.empty) currentTripId = tripsSnap.docs[0].id;
        } catch (err) {
          console.error('Error fetching active trip:', err);
        }
      }

      setTruck({
        id: truckDoc.id,
        truck_number: data.truck_number,
        truck_type: data.truck_type,
        capacity: data.capacity,
        body_type: data.body_type,
        status: data.status || 'available',
        model: data.model,
        year: data.year,
        color: data.color,
        created_at: data.created_at,
        driver_name: driverName,
        driver_phone: driverPhone,
        driver_id: data.current_driver_id,
        current_trip_id: currentTripId,
      });
    } catch (error) {
      console.error('Error fetching truck:', error);
      Alert.alert('Error', 'Failed to load truck details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: any) => {
    if (!date) return 'Not set';
    const d = date?.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handleCallDriver = () => {
    if (!truck?.driver_phone) return;
    Linking.openURL(`tel:${truck.driver_phone}`);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading truck details...</Text>
      </View>
    );
  }

  if (!truck) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <View style={styles.headerWrapper}>
          <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <View style={styles.backBtnInner}>
                <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
              </View>
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Truck Details</Text>
            </View>
            <View style={{ width: 40 }} />
          </LinearGradient>
        </View>
        <View style={styles.notFoundBlock}>
          <Ionicons name="alert-circle" size={48} color={C.red} />
          <Text style={styles.notFoundText}>Truck not found</Text>
          <TouchableOpacity onPress={() => navigation.navigate('My Fleet' as never)}>
            <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.notFoundBtn}>
              <Text style={styles.notFoundBtnText}>Back to Trucks</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
            <Text style={styles.headerTitle}>Truck Details</Text>
          </View>
          <View style={{ width: 40 }} />
        </LinearGradient>
        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Truck hero */}
        <LinearGradient colors={[C.accent + '22', C.neonBlue + '08']} style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroLeft}>
              <View style={styles.heroIconWrap}>
                <MaterialCommunityIcons name="truck" size={28} color={C.accent} />
              </View>
              <View>
                <Text style={styles.heroLabel}>Truck Number</Text>
                <Text style={styles.heroValue}>{truck.truck_number}</Text>
              </View>
            </View>
            <StatusBadge status={truck.status} />
          </View>
        </LinearGradient>

        {/* Basic Info */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          <InfoRow label="Truck Type" value={truck.truck_type} />
          <InfoRow label="Body Type" value={truck.body_type} />
          <InfoRow label="Capacity" value={`${truck.capacity} tons`} />
          {!!truck.model && <InfoRow label="Model" value={`${truck.model} ${truck.year || ''}`.trim()} />}
          {!!truck.color && <InfoRow label="Color" value={truck.color} />}
          <InfoRow label="Registered" value={formatDate(truck.created_at)} />
        </View>

        {/* Driver Info */}
        {!!truck.driver_name && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Assigned Driver</Text>
            <View style={styles.driverRow}>
              <View style={styles.driverIconWrap}>
                <Ionicons name="person" size={22} color={C.neonGreen} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.driverName}>{truck.driver_name}</Text>
                <View style={styles.driverPhoneRow}>
                  <Feather name="phone" size={12} color={C.textMuted} />
                  <Text style={styles.driverPhone}>{truck.driver_phone || 'No phone'}</Text>
                </View>
              </View>
              {!!truck.driver_phone && (
                <TouchableOpacity style={styles.callBtn} onPress={handleCallDriver}>
                  <Feather name="phone" size={14} color={C.bg} />
                  <Text style={styles.callBtnText}>Call</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Current Trip */}
        {truck.status === 'on_trip' && !!truck.current_trip_id && (
          <View style={styles.tripCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.tripLabel}>Currently On Trip</Text>
              <Text style={styles.tripSub}>Track the current trip status</Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('TripDetails' as never, { tripId: truck.current_trip_id } as never)}
            >
              <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.trackBtn}>
                <Text style={styles.trackBtnText}>Track Trip â†’</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Actions */}
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('AddTruck' as never, { id: truck.id } as never)}
          >
            <Feather name="edit-2" size={16} color={C.textSecondary} />
            <Text style={styles.editBtnText}>Edit Truck</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => navigation.navigate('My Fleet' as never)}
          >
            <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.backListBtn}>
              <Text style={styles.backListBtnText}>Back to List</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default TruckDetails;

