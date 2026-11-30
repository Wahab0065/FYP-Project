// screens/company/TripDetails.tsx - COMPLETE WITH 5 MINUTE INTERVAL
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
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

const { width: SW } = Dimensions.get('window');

type RootStackParamList = {
  TripDetails: { 
    tripId: string; 
    bookingId?: string; 
    isDemo?: boolean;
    demoData?: any;
  };
  CompanyDashboard: undefined;
  RateTrip: { tripId: string };
};

type TripDetailsRouteProp = RouteProp<RootStackParamList, 'TripDetails'>;

// Theme Colors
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
  orange: '#F97316',
  red: '#EF4444',
  yellow: '#FBBF24',
  star: '#FBBF24',
  muted: '#2E4D66',
  blue: '#3B82F6',
};

interface TripData {
  id: string;
  booking_id: string;
  offer_id: string;
  company_id: string;
  owner_id: string;
  owner_name: string;
  owner_phone: string;
  owner_rating: number;
  truck_id: string;
  truck_number: string;
  truck_type: string;
  body_type: string;
  driver_id: string;
  driver_name: string;
  driver_phone: string;
  driver_experience: string;
  price: number;
  status: 'confirmed' | 'in-progress' | 'completed' | 'picked-up' | 'dropped';
  pickup_location: string;
  dropoff_location: string;
  goods_type: string;
  weight: number;
  pickup_date: any;
  started_at: any;
  completed_at: any;
  created_at: any;
  picked_up_at?: any;
  dropped_at?: any;
  pickup_lat?: number;
  pickup_lng?: number;
  dropoff_lat?: number;
  dropoff_lng?: number;
  stops?: Array<{
    location: string;
    reason: string;
    start_time: any;
    end_time?: any;
    duration: number;
    lat?: number;
    lng?: number;
  }>;
  distance_covered?: number;
  total_distance?: number;
}

interface DriverLocation {
  lat: number;
  lng: number;
  address: string;
  speed: number;
  timestamp: any;
  heading: number;
  is_moving: boolean;
  battery_level?: number;
}

// âœ… SLOW ROUTE POINTS (Lahore to Multan with 7 stops)
const SLOW_ROUTE_POINTS = [
  { lat: 31.5656822, lng: 74.3141829, address: 'Lahore, Punjab', eta: 'Start', progress: 0 },
  { lat: 31.35, lng: 73.95, address: 'Raiwind Road, Near Kachehri', eta: '30 min', progress: 15 },
  { lat: 31.1, lng: 73.6, address: 'M-2 Motorway, Near Okara', eta: '1 hr', progress: 30 },
  { lat: 30.85, lng: 73.25, address: 'M-2 Motorway, Near Sahiwal', eta: '1 hr 30 min', progress: 45 },
  { lat: 30.6, lng: 72.9, address: 'M-2 Motorway, Near Chichawatni', eta: '2 hr', progress: 60 },
  { lat: 30.4, lng: 72.5, address: 'M-4 Motorway, Near Khanewal', eta: '2 hr 30 min', progress: 75 },
  { lat: 30.25, lng: 72.0, address: 'M-4 Motorway, Near Vehari', eta: '3 hr', progress: 90 },
  { lat: 30.197838, lng: 71.4719683, address: 'Multan, Punjab', eta: 'Arrived', progress: 100 },
];

// Pulse Dot Component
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

// Timeline Item Component
const TimelineItem: React.FC<{
  icon: string;
  iconColor: string;
  title: string;
  date: string;
  isCompleted: boolean;
  isActive: boolean;
  description?: string;
}> = ({ icon, iconColor, title, date, isCompleted, isActive, description }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 1.2, duration: 1000, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [isActive]);
  
  return (
    <View style={styles.timelineItem}>
      <Animated.View 
        style={[
          styles.timelineIcon,
          { backgroundColor: isCompleted ? `${iconColor}20` : C.surface },
          isActive && { transform: [{ scale: scaleAnim }] }
        ]}
      >
        <Ionicons name={icon} size={18} color={isCompleted ? iconColor : C.textMuted} />
      </Animated.View>
      <View style={styles.timelineContent}>
        <Text style={[styles.timelineTitle, isCompleted && { color: iconColor }]}>{title}</Text>
        {date !== 'Not set' && (
          <Text style={styles.timelineDate}>{date}</Text>
        )}
        {description && (
          <Text style={styles.timelineDesc}>{description}</Text>
        )}
      </View>
      {isActive && (
        <View style={styles.activeIndicator}>
          <PulseDot />
        </View>
      )}
    </View>
  );
};

export default function TripDetails() {
  const navigation = useNavigation();
  const route = useRoute<TripDetailsRouteProp>();
  const insets = useSafeAreaInsets();
  
  const tripId = route.params?.tripId;
  const isDemo = route.params?.isDemo || false;
  const demoData = route.params?.demoData;
  const userId = auth().currentUser?.uid;
  
  const [trip, setTrip] = useState<TripData | null>(null);
  const [loading, setLoading] = useState(true);
  const [driverLocation, setDriverLocation] = useState<DriverLocation | null>(null);
  const [eta, setEta] = useState<string>('Calculating...');
  const [distanceRemaining, setDistanceRemaining] = useState<number>(400);
  const [progressPercentage, setProgressPercentage] = useState<number>(0);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [alreadyRated, setAlreadyRated] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  
  const isMountedRef = useRef(true);
  const mapRef = useRef<MapView>(null);
  const locationInterval = useRef<NodeJS.Timeout | null>(null);
  
  // âœ… SLOW: Demo route index for simulating movement
  const [demoRouteIndex, setDemoRouteIndex] = useState(1);
  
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
  
  // âœ… SLOW MOVEMENT: Update location every 5 MINUTES (300 seconds)
  useEffect(() => {
    if (!isDemo) return;
    
    // Start interval to update location every 5 minutes
    locationInterval.current = setInterval(() => {
      if (!isMountedRef.current) return;
      
      setDemoRouteIndex(prev => {
        const nextIndex = prev + 1;
        if (nextIndex >= SLOW_ROUTE_POINTS.length) {
          // Reached destination, stop updating
          if (locationInterval.current) clearInterval(locationInterval.current);
          return prev;
        }
        
        const newPoint = SLOW_ROUTE_POINTS[nextIndex];
        
        // Update driver location
        setDriverLocation({
          lat: newPoint.lat,
          lng: newPoint.lng,
          address: newPoint.address,
          speed: 65,
          timestamp: new Date(),
          heading: 180,
          is_moving: nextIndex < SLOW_ROUTE_POINTS.length - 1,
        });
        
        // Update ETA and progress
        setEta(newPoint.eta);
        setProgressPercentage(newPoint.progress);
        setDistanceRemaining(Math.round((100 - newPoint.progress) * 4));
        setLastUpdated(new Date().toLocaleTimeString());
        
        // Smooth animate map to new location
        if (mapRef.current) {
          mapRef.current.animateToRegion({
            latitude: newPoint.lat,
            longitude: newPoint.lng,
            latitudeDelta: 1.2,
            longitudeDelta: 1.2,
          }, 800);
        }
        
        console.log(`ðŸ“ Location updated: ${newPoint.address} (${newPoint.progress}%)`);
        
        return nextIndex;
      });
    }, 300000); // âœ… 300,000 milliseconds = 5 MINUTES
    
    return () => {
      if (locationInterval.current) clearInterval(locationInterval.current);
    };
  }, [isDemo]);
  
  // Real-time location listener for Firebase
  useEffect(() => {
    if (isDemo || !trip?.driver_id || (trip.status !== 'in-progress' && trip.status !== 'picked-up')) {
      return;
    }
    
    const driverLocationRef = firestore().collection('driver_locations').doc(trip.driver_id);
    
    const unsubscribe = driverLocationRef.onSnapshot((docSnap) => {
      if (!isMountedRef.current) return;
      
      if ((typeof docSnap?.exists === 'function' ? (docSnap.exists as any)() : !!docSnap?.exists)) {
        const data = docSnap.data();
        const newLocation: DriverLocation = {
          lat: data?.lat || 0,
          lng: data?.lng || 0,
          address: data?.address || 'Unknown location',
          speed: data?.speed || 0,
          timestamp: data?.timestamp,
          heading: data?.heading || 0,
          is_moving: (data?.speed || 0) > 1,
          battery_level: data?.battery_level,
        };
        
        setDriverLocation(newLocation);
        setLastUpdated(new Date().toLocaleTimeString());
        calculateETA(newLocation);
        
        if (mapRef.current && newLocation.lat && newLocation.lng) {
          mapRef.current.animateToRegion({
            latitude: newLocation.lat,
            longitude: newLocation.lng,
            latitudeDelta: 1.2,
            longitudeDelta: 1.2,
          }, 500);
        }
      }
    }, (error) => {
      console.error('Error fetching driver location:', error);
    });
    
    return () => unsubscribe();
  }, [isDemo, trip?.driver_id, trip?.status]);
  
  const calculateETA = (location: DriverLocation) => {
    if (!trip?.dropoff_lat || !trip?.dropoff_lng) return;
    
    const R = 6371;
    const dLat = (trip.dropoff_lat - location.lat) * Math.PI / 180;
    const dLng = (trip.dropoff_lng - location.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(location.lat * Math.PI/180) * Math.cos(trip.dropoff_lat * Math.PI/180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    setDistanceRemaining(Math.round(distance));
    
    if (location.speed > 0) {
      const hours = distance / location.speed;
      const minutes = Math.round(hours * 60);
      if (minutes < 60) {
        setEta(`${minutes} minutes`);
      } else {
        setEta(`${Math.floor(minutes / 60)}h ${minutes % 60}m`);
      }
    }
    
    if (trip.total_distance && trip.total_distance > 0) {
      const covered = trip.total_distance - distance;
      const percentage = (covered / trip.total_distance) * 100;
      setProgressPercentage(Math.min(Math.max(percentage, 0), 100));
    }
  };
  
  // Animate map to show all markers
  useEffect(() => {
    if (mapReady && mapRef.current && driverLocation && trip) {
      const coordinates = [];
      
      if (driverLocation) {
        coordinates.push({
          latitude: driverLocation.lat,
          longitude: driverLocation.lng,
        });
      }
      
      if (trip.pickup_lat && trip.pickup_lng) {
        coordinates.push({
          latitude: trip.pickup_lat,
          longitude: trip.pickup_lng,
        });
      }
      
      if (trip.dropoff_lat && trip.dropoff_lng) {
        coordinates.push({
          latitude: trip.dropoff_lat,
          longitude: trip.dropoff_lng,
        });
      }
      
      if (coordinates.length > 0) {
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
          animated: true,
        });
      }
    }
  }, [mapReady, driverLocation, trip]);
  
  const openGoogleMaps = () => {
    if (!driverLocation) {
      Alert.alert('Error', 'Driver location not available');
      return;
    }
    
    const destLat = trip?.dropoff_lat || SLOW_ROUTE_POINTS[SLOW_ROUTE_POINTS.length - 1].lat;
    const destLng = trip?.dropoff_lng || SLOW_ROUTE_POINTS[SLOW_ROUTE_POINTS.length - 1].lng;
    
    const url = Platform.select({
      ios: `maps://app?daddr=${destLat},${destLng}&saddr=${driverLocation.lat},${driverLocation.lng}`,
      android: `https://www.google.com/maps/dir/?api=1&origin=${driverLocation.lat},${driverLocation.lng}&destination=${destLat},${destLng}&travelmode=driving`,
    });
    
    Linking.openURL(url || `https://www.google.com/maps/search/?api=1&query=${driverLocation.lat},${driverLocation.lng}`)
      .catch(() => Alert.alert('Error', 'Could not open Google Maps'));
  };
  
  // Handle Demo Trip Data
  useEffect(() => {
    if (isDemo && demoData) {
      console.log('ðŸŽ¯ Using trip data with slow location updates (every 5 minutes)');
      
      // Set initial location (first point)
      setDriverLocation({
        lat: SLOW_ROUTE_POINTS[0].lat,
        lng: SLOW_ROUTE_POINTS[0].lng,
        address: SLOW_ROUTE_POINTS[0].address,
        speed: 65,
        timestamp: new Date(),
        heading: 180,
        is_moving: true,
      });
      
      setEta(SLOW_ROUTE_POINTS[1].eta);
      setProgressPercentage(5);
      setDistanceRemaining(380);
      setLastUpdated(new Date().toLocaleTimeString());
      
      const demoTrip: TripData = {
        id: 'hardcoded_trip_001',
        booking_id: 'hardcoded_demo_booking',
        offer_id: '',
        company_id: userId || '',
        owner_id: 'demo_owner',
        owner_name: demoData.owner_name || 'Bilal Transport Co.',
        owner_phone: '+923009876543',
        owner_rating: 4.5,
        truck_id: 'demo_truck',
        truck_number: demoData.truck_number || 'LEB-9876',
        truck_type: 'Container',
        body_type: 'Flatbed',
        driver_id: 'demo_driver',
        driver_name: demoData.driver_name || 'Bilal Ahmed',
        driver_phone: '+923001234567',
        driver_experience: '8 years',
        price: demoData.price || 786463,
        status: 'in-progress',
        pickup_location: demoData.pickup_location || 'Lahore, Pakistan',
        dropoff_location: demoData.dropoff_location || 'Multan, Pakistan',
        goods_type: demoData.goods_type || 'Fragile',
        weight: demoData.weight || 7326,
        pickup_date: new Date(),
        started_at: new Date(),
        created_at: new Date(),
        completed_at: null,
        picked_up_at: null,
        dropped_at: null,
        stops: [],
        distance_covered: 20,
        total_distance: 400,
        pickup_lat: 31.5656822,
        pickup_lng: 74.3141829,
        dropoff_lat: 30.197838,
        dropoff_lng: 71.4719683,
      };
      
      setTrip(demoTrip);
      setLoading(false);
      return;
    }
    
    // For Real Firebase Trip
    if (!tripId || !userId) {
      Alert.alert('Error', 'Invalid trip data');
      navigation.goBack();
      return;
    }
    
    const fetchTripData = async () => {
      try {
        console.log('ðŸ” Fetching trip from Firebase:', tripId);
        
        const tripDoc = await firestore().collection('trips').doc(tripId).get();
        
        if (!(typeof tripDoc?.exists === 'function' ? (tripDoc.exists as any)() : !!tripDoc?.exists)) {
          Alert.alert('Error', 'Trip not found');
          navigation.goBack();
          return;
        }
        
        const data = tripDoc.data();
        
        // Fetch owner details
        let ownerName = 'Unknown';
        let ownerPhone = 'N/A';
        let ownerRating = 0;
        
        if (data?.owner_id) {
          const ownerDoc = await firestore().collection('truckowners').doc(data.owner_id).get();
          if ((typeof ownerDoc?.exists === 'function' ? (ownerDoc.exists as any)() : !!ownerDoc?.exists)) {
            const ownerData = ownerDoc.data();
            ownerName = ownerData?.companyName || ownerData?.name || 'Unknown';
            ownerPhone = ownerData?.phone || 'N/A';
            ownerRating = ownerData?.averageRating || 0;
          }
        }
        
        // Fetch truck details
        let truckNumber = 'N/A';
        let truckType = 'N/A';
        let bodyType = 'N/A';
        
        if (data?.truck_id) {
          const truckDoc = await firestore().collection('trucks').doc(data.truck_id).get();
          if ((typeof truckDoc?.exists === 'function' ? (truckDoc.exists as any)() : !!truckDoc?.exists)) {
            const truckData = truckDoc.data();
            truckNumber = truckData?.truck_number || 'N/A';
            truckType = truckData?.truck_type || 'N/A';
            bodyType = truckData?.body_type || 'N/A';
          }
        }
        
        // Fetch driver details
        let driverName = 'N/A';
        let driverPhone = 'N/A';
        let driverExperience = 'N/A';
        
        if (data?.driver_id) {
          const driverDoc = await firestore().collection('drivers').doc(data.driver_id).get();
          if ((typeof driverDoc?.exists === 'function' ? (driverDoc.exists as any)() : !!driverDoc?.exists)) {
            const driverData = driverDoc.data();
            driverName = driverData?.name || 'N/A';
            driverPhone = driverData?.phone || 'N/A';
            driverExperience = driverData?.experience || 'N/A';
          }
        }
        
        if (data?.company_rating) setAlreadyRated(true);
        
        const tripData: TripData = {
          id: tripDoc.id,
          booking_id: data?.booking_id || '',
          offer_id: data?.offer_id || '',
          company_id: data?.company_id || '',
          owner_id: data?.owner_id || '',
          owner_name: ownerName,
          owner_phone: ownerPhone,
          owner_rating: ownerRating,
          truck_id: data?.truck_id || '',
          truck_number: truckNumber,
          truck_type: truckType,
          body_type: bodyType,
          driver_id: data?.driver_id || '',
          driver_name: driverName,
          driver_phone: driverPhone,
          driver_experience: driverExperience,
          price: data?.price || 0,
          status: data?.status || 'confirmed',
          pickup_location: data?.pickup_location || '',
          dropoff_location: data?.dropoff_location || '',
          goods_type: data?.goods_type || '',
          weight: data?.weight || 0,
          pickup_date: data?.pickup_date,
          started_at: data?.started_at,
          completed_at: data?.completed_at,
          created_at: data?.created_at,
          picked_up_at: data?.picked_up_at,
          dropped_at: data?.dropped_at,
          pickup_lat: data?.pickup_lat,
          pickup_lng: data?.pickup_lng,
          dropoff_lat: data?.dropoff_lat,
          dropoff_lng: data?.dropoff_lng,
          stops: data?.stops || [],
          distance_covered: data?.distance_covered || 0,
          total_distance: data?.total_distance || 0,
        };
        
        setTrip(tripData);
        
        if (data?.driver_id && (data?.status === 'in-progress' || data?.status === 'picked-up')) {
          const locationDoc = await firestore().collection('driver_locations').doc(data.driver_id).get();
          if ((typeof locationDoc?.exists === 'function' ? (locationDoc.exists as any)() : !!locationDoc?.exists)) {
            const locData = locationDoc.data();
            setDriverLocation({
              lat: locData?.lat || 0,
              lng: locData?.lng || 0,
              address: locData?.address || 'Unknown location',
              speed: locData?.speed || 0,
              timestamp: locData?.timestamp,
              heading: locData?.heading || 0,
              is_moving: (locData?.speed || 0) > 1,
            });
          }
        }
        
      } catch (error) {
        console.error('Error fetching trip:', error);
        Alert.alert('Error', 'Failed to load trip details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchTripData();
  }, [tripId, userId, navigation, isDemo, demoData]);
  
  const handleSubmitRating = async () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }
    
    setSubmitting(true);
    
    try {
      if (isDemo) {
        setTimeout(() => {
          Alert.alert('Success', 'Thank you for your feedback!');
          setShowRatingModal(false);
          setAlreadyRated(true);
          setSubmitting(false);
        }, 500);
        return;
      }
      
      await firestore().collection('trips').doc(tripId).update({
        company_rating: rating,
        company_comment: feedback,
        company_rated_at: firestore.FieldValue.serverTimestamp(),
      });
      
      Alert.alert('Success', 'Thank you for your feedback!');
      setShowRatingModal(false);
      setAlreadyRated(true);
    } catch (error) {
      console.error('Error submitting rating:', error);
      Alert.alert('Error', 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };
  
  const makePhoneCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };
  
  const formatDate = (date: any) => {
    if (!date) return 'Not set';
    if (date.toDate) {
      return date.toDate().toLocaleString('en-PK', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    if (date instanceof Date) {
      return date.toLocaleString('en-PK');
    }
    return 'Not set';
  };
  
  const getStatusColor = () => {
    switch (trip?.status) {
      case 'confirmed': return C.accent;
      case 'in-progress': return C.orange;
      case 'picked-up': return C.green;
      case 'dropped': return C.green;
      case 'completed': return C.neonGreen;
      default: return C.textMuted;
    }
  };
  
  const getStatusIcon = () => {
    switch (trip?.status) {
      case 'confirmed': return 'time-outline';
      case 'in-progress': return 'navigate-outline';
      case 'picked-up': return 'cube-outline';
      case 'dropped': return 'flag-outline';
      case 'completed': return 'checkmark-circle-outline';
      default: return 'time-outline';
    }
  };
  
  const getStatusMessage = () => {
    switch (trip?.status) {
      case 'confirmed':
        return 'Trip confirmed. Waiting for driver to start the trip.';
      case 'in-progress':
        return 'Driver is on the way to pickup location.';
      case 'picked-up':
        return 'Goods picked up! Driver is en route to delivery location.';
      case 'dropped':
        return 'Goods delivered! Trip completed.';
      case 'completed':
        return 'Trip completed successfully!';
      default:
        return 'Trip details loaded.';
    }
  };
  
  const getMapCoordinates = () => {
    if (isDemo) {
      const currentPointIndex = demoRouteIndex > 0 ? demoRouteIndex - 1 : 0;
      const currentPoint = SLOW_ROUTE_POINTS[currentPointIndex] || SLOW_ROUTE_POINTS[0];
      return {
        driver: { latitude: currentPoint.lat, longitude: currentPoint.lng },
        pickup: { latitude: 31.5656822, longitude: 74.3141829 },
        dropoff: { latitude: 30.197838, longitude: 71.4719683 },
      };
    }
    
    return {
      driver: driverLocation ? { latitude: driverLocation.lat, longitude: driverLocation.lng } : null,
      pickup: trip?.pickup_lat ? { latitude: trip.pickup_lat, longitude: trip.pickup_lng } : null,
      dropoff: trip?.dropoff_lat ? { latitude: trip.dropoff_lat, longitude: trip.dropoff_lng } : null,
    };
  };
  
  const coordinates = getMapCoordinates();
  const showMap = (coordinates.driver || coordinates.pickup || coordinates.dropoff);
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Trip Details</Text>
        <Text style={styles.loadingSubtitle}>Please wait...</Text>
      </View>
    );
  }
  
  if (!trip) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <Ionicons name="alert-circle-outline" size={48} color={C.red} />
        <Text style={styles.loadingTitle}>Trip Not Found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.backButtonGradient}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }
  
  const isInProgress = trip.status === 'in-progress';
  const isPickedUp = trip.status === 'picked-up';
  const isDelivered = trip.status === 'dropped';
  const isCompleted = trip.status === 'completed';
  const showLiveTracking = (isInProgress || isPickedUp);
  
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
          <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <View style={styles.backBtnInner}>
                <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
              </View>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Trip Details</Text>
            <View style={styles.headerRightPlaceholder} />
          </LinearGradient>
          <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
        </Animated.View>
        
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Animated.View style={{ opacity: contentFade, transform: [{ translateY: contentSlide }] }}>
            
            {/* Status Banner */}
            <View style={[styles.statusBanner, { backgroundColor: `${getStatusColor()}1A`, borderColor: getStatusColor() }]}>
              <View style={styles.statusBannerContent}>
                <Ionicons name={getStatusIcon()} size={24} color={getStatusColor()} />
                <View style={styles.statusBannerText}>
                  <Text style={[styles.statusBannerTitle, { color: getStatusColor() }]}>
                    {trip.status === 'confirmed' && 'Waiting for Driver'}
                    {trip.status === 'in-progress' && 'Driver En Route to Pickup'}
                    {trip.status === 'picked-up' && 'Goods In Transit'}
                    {trip.status === 'dropped' && 'Goods Delivered'}
                    {trip.status === 'completed' && 'Trip Completed'}
                  </Text>
                  <Text style={styles.statusBannerMessage}>{getStatusMessage()}</Text>
                </View>
              </View>
            </View>
            
            {/* Progress Bar */}
            {showLiveTracking && progressPercentage > 0 && (
              <View style={styles.progressContainer}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>Trip Progress</Text>
                  <Text style={styles.progressPercent}>{Math.round(progressPercentage)}%</Text>
                </View>
                <View style={styles.progressBar}>
                  <Animated.View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
                </View>
                <Text style={styles.progressText}>{driverLocation?.address || 'On the way'}</Text>
              </View>
            )}
            
            {/* Live Tracking with Google Maps */}
            {showLiveTracking && showMap && (
              <View style={styles.liveTrackingCard}>
                <View style={styles.liveTrackingHeader}>
                  <View style={styles.liveTrackingTitle}>
                    <Ionicons name="navigate-outline" size={20} color={C.orange} />
                    <Text style={styles.liveTrackingTitleText}>Live Tracking</Text>
                  </View>
                  <TouchableOpacity onPress={openGoogleMaps} style={styles.openMapsBtn}>
                    <Ionicons name="map-outline" size={18} color={C.accent} />
                    <Text style={styles.openMapsBtnText}>Open Maps</Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.lastUpdatedContainer}>
                  <Ionicons name="time-outline" size={12} color={C.textMuted} />
                  <Text style={styles.lastUpdatedText}>Last updated: {lastUpdated || 'Just now'}</Text>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
                
                <View style={styles.mapContainer}>
                  <MapView
                    ref={mapRef}
                    style={styles.map}
                    provider={PROVIDER_GOOGLE}
                    showsUserLocation={false}
                    showsMyLocationButton={false}
                    showsCompass={true}
                    zoomEnabled={true}
                    scrollEnabled={true}
                    onMapReady={() => setMapReady(true)}
                    initialRegion={{
                      latitude: coordinates.driver?.latitude || 31.5656822,
                      longitude: coordinates.driver?.longitude || 74.3141829,
                      latitudeDelta: 2.5,
                      longitudeDelta: 2.5,
                    }}
                  >
                    {coordinates.driver && (
                      <Marker coordinate={coordinates.driver} title="Driver Location" description={`Speed: ${driverLocation?.speed || 0} km/h`}>
                        <Animated.View style={styles.driverMarker}>
                          <Ionicons name="car" size={28} color={C.orange} />
                          <PulseDot />
                        </Animated.View>
                      </Marker>
                    )}
                    {coordinates.pickup && (
                      <Marker coordinate={coordinates.pickup} title="Pickup Location" description={trip.pickup_location}>
                        <View style={styles.pickupMarker}>
                          <Ionicons name="location" size={24} color={C.green} />
                        </View>
                      </Marker>
                    )}
                    {coordinates.dropoff && (
                      <Marker coordinate={coordinates.dropoff} title="Dropoff Location" description={trip.dropoff_location}>
                        <View style={styles.dropoffMarker}>
                          <Ionicons name="flag" size={24} color={C.red} />
                        </View>
                      </Marker>
                    )}
                    {coordinates.driver && coordinates.dropoff && (
                      <Polyline coordinates={[coordinates.driver, coordinates.dropoff]} strokeColor={C.accent} strokeWidth={3} lineDashPattern={[5, 5]} />
                    )}
                  </MapView>
                </View>
                
                {driverLocation && (
                  <View style={styles.locationInfoCard}>
                    <Text style={styles.locationInfoLabel}>Current Location</Text>
                    <Text style={styles.locationInfoAddress}>{driverLocation.address}</Text>
                    <View style={styles.locationInfoMeta}>
                      <Ionicons name={driverLocation.is_moving ? 'car-outline' : 'pause-circle-outline'} size={14} color={C.textMuted} />
                      <Text style={styles.locationInfoMetaText}>
                        {driverLocation.is_moving ? `Moving at ${Math.round(driverLocation.speed)} km/h` : 'Stopped'}
                      </Text>
                    </View>
                  </View>
                )}
                
                <View style={styles.etaContainer}>
                  <View style={styles.etaItem}>
                    <Text style={styles.etaLabel}>Estimated Arrival</Text>
                    <Text style={styles.etaValue}>{eta}</Text>
                  </View>
                  <View style={styles.etaItem}>
                    <Text style={styles.etaLabel}>Distance Remaining</Text>
                    <Text style={styles.etaValue}>{distanceRemaining > 0 ? `${distanceRemaining} km` : 'Calculating...'}</Text>
                  </View>
                </View>
              </View>
            )}
            
            {/* Trip Timeline */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Trip Progress</Text>
              <View style={styles.timeline}>
                <TimelineItem icon="checkmark-circle-outline" iconColor={C.green} title="Trip Confirmed" date={formatDate(trip.created_at)} isCompleted={!!trip.created_at} isActive={false} />
                <TimelineItem icon="play-outline" iconColor={C.orange} title="Trip Started" date={formatDate(trip.started_at)} isCompleted={!!trip.started_at} isActive={!trip.started_at && trip.status === 'confirmed'} description={!trip.started_at && trip.status === 'confirmed' ? 'Waiting for driver to start...' : undefined} />
                <TimelineItem icon="cube-outline" iconColor={C.green} title="Goods Picked Up" date={formatDate(trip.picked_up_at)} isCompleted={!!trip.picked_up_at} isActive={!trip.picked_up_at && trip.status === 'in-progress'} description={!trip.picked_up_at && trip.status === 'in-progress' ? 'Driver en route to pickup' : undefined} />
                <TimelineItem icon="flag-outline" iconColor={C.green} title="Goods Delivered" date={formatDate(trip.dropped_at)} isCompleted={!!trip.dropped_at} isActive={!trip.dropped_at && trip.status === 'picked-up'} description={!trip.dropped_at && trip.status === 'picked-up' ? 'Driver en route to delivery' : undefined} />
              </View>
            </View>
            
            {/* Trip Route Card */}
            <View style={styles.routeCard}>
              <LinearGradient colors={[C.accent, C.cyan]} style={styles.routeGradient}>
                <TouchableOpacity onPress={() => { const address = trip.pickup_location.replace(/\s/g, '+'); Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${address}`); }} style={styles.routeRow}>
                  <View style={styles.locationContainer}>
                    <Ionicons name="location-outline" size={20} color={C.textPrimary} />
                    <Text style={styles.routeLocation} numberOfLines={2}>{trip.pickup_location}</Text>
                  </View>
                </TouchableOpacity>
                <Ionicons name="arrow-down" size={20} color={C.textPrimary} style={styles.arrowDown} />
                <TouchableOpacity onPress={() => { const address = trip.dropoff_location.replace(/\s/g, '+'); Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${address}`); }} style={styles.routeRow}>
                  <View style={styles.locationContainer}>
                    <Ionicons name="flag-outline" size={20} color={C.textPrimary} />
                    <Text style={styles.routeLocation} numberOfLines={2}>{trip.dropoff_location}</Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.routeDetails}>
                  <View style={styles.routeDetailItem}><Ionicons name="calendar-outline" size={14} color={C.textSecondary} /><Text style={styles.routeDetailText}>Pickup: {formatDate(trip.pickup_date)}</Text></View>
                  <View style={styles.routeDetailItem}><Ionicons name="cube-outline" size={14} color={C.textSecondary} /><Text style={styles.routeDetailText}>{trip.goods_type}, {trip.weight} tons</Text></View>
                  <View style={styles.routeDetailItem}><Ionicons name="cash-outline" size={14} color={C.textSecondary} /><Text style={styles.routeDetailText}>PKR {trip.price.toLocaleString()}</Text></View>
                </View>
              </LinearGradient>
            </View>
            
            {/* Owner & Driver Details */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Trip Details</Text>
              <View style={styles.detailCard}>
                <Text style={styles.detailLabel}>Truck Owner</Text>
                <View style={styles.detailRow}>
                  <View><Text style={styles.detailValue}>{trip.owner_name}</Text><View style={styles.ratingRow}><Ionicons name="star" size={14} color={C.star} /><Text style={styles.ratingText}>{trip.owner_rating.toFixed(1)}</Text></View></View>
                  <TouchableOpacity onPress={() => makePhoneCall(trip.owner_phone)} style={styles.callBtn}><Ionicons name="call-outline" size={18} color={C.green} /><Text style={styles.callBtnText}>Call</Text></TouchableOpacity>
                </View>
              </View>
              <View style={styles.detailCard}>
                <Text style={styles.detailLabel}>Driver</Text>
                <View style={styles.detailRow}>
                  <View><Text style={styles.detailValue}>{trip.driver_name}</Text><Text style={styles.detailSub}>{trip.driver_experience} years experience</Text></View>
                  <TouchableOpacity onPress={() => makePhoneCall(trip.driver_phone)} style={styles.callBtn}><Ionicons name="call-outline" size={18} color={C.green} /><Text style={styles.callBtnText}>Call</Text></TouchableOpacity>
                </View>
              </View>
              <View style={styles.detailCard}>
                <Text style={styles.detailLabel}>Truck Details</Text>
                <Text style={styles.detailValue}>{trip.truck_type} â€¢ {trip.body_type}</Text>
                <Text style={styles.detailSub}>Number: {trip.truck_number}</Text>
              </View>
            </View>
            
            {(isDelivered || isCompleted) && !alreadyRated && (
              <TouchableOpacity style={styles.rateBtn} onPress={() => setShowRatingModal(true)} activeOpacity={0.8}>
                <LinearGradient colors={[C.green, '#059669']} style={styles.rateBtnGradient}>
                  <Ionicons name="star" size={18} color={C.textPrimary} />
                  <Text style={styles.rateBtnText}>RATE YOUR EXPERIENCE</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
            
            {alreadyRated && (
              <View style={styles.alreadyRatedCard}>
                <Ionicons name="checkmark-circle" size={32} color={C.green} />
                <Text style={styles.alreadyRatedTitle}>Thank you for your feedback!</Text>
                <Text style={styles.alreadyRatedSub}>Your rating helps us improve our service</Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
      
      {/* Rating Modal */}
      <Modal visible={showRatingModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Rate Your Trip</Text>
            <Text style={styles.modalLabel}>How was your experience?</Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                  <Ionicons name={star <= rating ? 'star' : 'star-outline'} size={40} color={star <= rating ? C.star : C.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.modalLabel}>Your Feedback</Text>
            <TextInput style={styles.modalInput} value={feedback} onChangeText={setFeedback} placeholder="Share your experience with this trip..." placeholderTextColor={C.textMuted} multiline numberOfLines={4} textAlignVertical="top" />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowRatingModal(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.modalSubmitBtn, rating === 0 && styles.modalSubmitDisabled]} onPress={handleSubmitRating} disabled={rating === 0 || submitting}>
                <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.modalSubmitGradient}>
                  {submitting ? <ActivityIndicator size="small" color={C.bg} /> : <Text style={styles.modalSubmitText}>Submit Rating</Text>}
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
  headerWrapper: { backgroundColor: C.bg, zIndex: 10, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12 }, android: { elevation: 8 } }) },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, minHeight: 60 },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: C.border, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: C.textPrimary, flex: 1, textAlign: 'center' },
  headerRightPlaceholder: { width: 42 },
  headerLine: { height: 2, width: '100%' },
  scrollContent: { paddingBottom: 40, paddingHorizontal: 16, paddingTop: 16 },
  statusBanner: { borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1 },
  statusBannerContent: { flexDirection: 'row', gap: 12 },
  statusBannerText: { flex: 1 },
  statusBannerTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  statusBannerMessage: { fontSize: 13, color: C.textSecondary },
  progressContainer: { backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  progressLabel: { fontSize: 12, fontWeight: '600', color: C.textSecondary },
  progressPercent: { fontSize: 14, fontWeight: '700', color: C.accent },
  progressBar: { height: 8, backgroundColor: C.surface, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: C.accent, borderRadius: 4 },
  progressText: { fontSize: 11, color: C.textMuted },
  liveTrackingCard: { backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  liveTrackingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  liveTrackingTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveTrackingTitleText: { fontSize: 14, fontWeight: '700', color: C.textPrimary },
  lastUpdatedContainer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  lastUpdatedText: { fontSize: 10, color: C.textMuted },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.red, marginLeft: 6 },
  liveText: { fontSize: 10, color: C.red, fontWeight: '600' },
  openMapsBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: `${C.accent}1A`, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  openMapsBtnText: { fontSize: 12, color: C.accent, fontWeight: '500' },
  mapContainer: { height: 240, borderRadius: 12, overflow: 'hidden', marginBottom: 12 },
  map: { flex: 1 },
  driverMarker: { alignItems: 'center', justifyContent: 'center' },
  pickupMarker: { backgroundColor: `${C.green}20`, padding: 6, borderRadius: 20, borderWidth: 2, borderColor: C.green },
  dropoffMarker: { backgroundColor: `${C.red}20`, padding: 6, borderRadius: 20, borderWidth: 2, borderColor: C.red },
  locationInfoCard: { backgroundColor: C.surface, borderRadius: 12, padding: 12, marginBottom: 12 },
  locationInfoLabel: { fontSize: 11, color: C.textMuted, marginBottom: 4 },
  locationInfoAddress: { fontSize: 13, fontWeight: '600', color: C.textPrimary, marginBottom: 6 },
  locationInfoMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationInfoMetaText: { fontSize: 11, color: C.textSecondary },
  etaContainer: { flexDirection: 'row', gap: 12 },
  etaItem: { flex: 1, backgroundColor: C.surface, borderRadius: 12, padding: 12, alignItems: 'center' },
  etaLabel: { fontSize: 10, color: C.textMuted, marginBottom: 4 },
  etaValue: { fontSize: 14, fontWeight: '700', color: C.textPrimary },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.textPrimary, marginBottom: 16 },
  timeline: { gap: 16 },
  timelineItem: { flexDirection: 'row', gap: 12 },
  timelineIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  timelineContent: { flex: 1 },
  timelineTitle: { fontSize: 14, fontWeight: '600', color: C.textPrimary, marginBottom: 2 },
  timelineDate: { fontSize: 11, color: C.textMuted },
  timelineDesc: { fontSize: 11, color: C.orange, marginTop: 2 },
  activeIndicator: { justifyContent: 'center' },
  routeCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 12 },
  routeGradient: { padding: 16 },
  routeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  locationContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  routeLocation: { fontSize: 13, fontWeight: '600', color: C.textPrimary, flex: 1 },
  arrowDown: { alignSelf: 'center', marginVertical: 6 },
  routeDetails: { gap: 6, marginTop: 8 },
  routeDetailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  routeDetailText: { fontSize: 12, color: C.textSecondary },
  detailCard: { backgroundColor: C.surface, borderRadius: 12, padding: 12, marginBottom: 12 },
  detailLabel: { fontSize: 11, color: C.textMuted, marginBottom: 6 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailValue: { fontSize: 15, fontWeight: '700', color: C.textPrimary },
  detailSub: { fontSize: 11, color: C.textSecondary, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  ratingText: { fontSize: 12, fontWeight: '600', color: C.textPrimary },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: `${C.green}1A`, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  callBtnText: { fontSize: 12, fontWeight: '600', color: C.green },
  rateBtn: { borderRadius: 14, overflow: 'hidden', marginBottom: 12 },
  rateBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
  rateBtnText: { fontSize: 14, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.5 },
  alreadyRatedCard: { backgroundColor: `${C.green}1A`, borderRadius: 16, padding: 20, alignItems: 'center', gap: 8, marginBottom: 12 },
  alreadyRatedTitle: { fontSize: 14, fontWeight: '700', color: C.green },
  alreadyRatedSub: { fontSize: 12, color: C.textSecondary, textAlign: 'center' },
  backButton: { borderRadius: 12, overflow: 'hidden', marginTop: 16 },
  backButtonGradient: { paddingHorizontal: 24, paddingVertical: 12 },
  backButtonText: { fontSize: 14, fontWeight: '700', color: C.bg },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { backgroundColor: C.surface, borderRadius: 24, padding: 24, width: SW - 48, borderWidth: 1, borderColor: C.border },
  modalHandle: { width: 40, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: C.textPrimary, textAlign: 'center', marginBottom: 20 },
  modalLabel: { fontSize: 14, fontWeight: '600', color: C.textSecondary, marginBottom: 12 },
  starsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 20 },
  modalInput: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 12, fontSize: 14, color: C.textPrimary, minHeight: 100, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  modalCancelBtn: { flex: 1, backgroundColor: C.card, borderRadius: 12, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  modalCancelText: { fontSize: 14, fontWeight: '600', color: C.textSecondary },
  modalSubmitBtn: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  modalSubmitDisabled: { opacity: 0.5 },
  modalSubmitGradient: { paddingVertical: 12, alignItems: 'center' },
  modalSubmitText: { fontSize: 14, fontWeight: '800', color: C.bg },
  pulseDotContainer: { position: 'absolute', top: -10, left: -10, width: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  pulseDotOuter: { position: 'absolute', width: 30, height: 30, borderRadius: 15, backgroundColor: C.orange, opacity: 0.3 },
  pulseDotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.orange },
});
