// screens/company/RateTrip.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Animated,
  Platform,
  StyleSheet,
  Dimensions,
  Easing,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const { width: SW } = Dimensions.get('window');

// âœ… Premium Theme Colors (matching dashboard)
const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',
  accent: '#4DD9FF',
  accent2: '#6BBEE0',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonPurple: '#6BBEE0',
  orange: '#F97316',
  red: '#EF4444',
  star: '#FBBF24',
  yellow: '#FBBF24',
  muted: '#2E4D66',
  premiumGold: '#FFD700',
  premiumGlow: 'rgba(77,217,255,0.2)',
};

type RootStackParamList = {
  RateTrip: { tripId: string };
  CompanyDashboard: undefined;
};

type RateTripRouteProp = RouteProp<RootStackParamList, 'RateTrip'>;

interface TripData {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  goods_type: string;
  weight: number;
  price: number;
  owner_id: string;
  owner_name: string;
  owner_rating?: number;
  completed_at: any;
  truck_number?: string;
}

const QUICK_TAGS = [
  'Punctual', 'Professional', 'Good Communication',
  'Well Maintained Truck', 'Careful Handling', 'Friendly Driver',
];

const StarRating: React.FC<{ rating: number; onRate: (rating: number) => void }> = ({ rating, onRate }) => {
  const [pressedStar, setPressedStar] = useState(0);
  return (
    <View style={styles.starContainer}>
      {[1, 2, 3, 4, 5].map((star) => {
        const scaleAnim = useRef(new Animated.Value(1)).current;
        const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.9, tension: 200, friction: 10, useNativeDriver: true }).start();
        const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();
        return (
          <Animated.View key={star} style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={() => onRate(star)} activeOpacity={0.7}>
              <Ionicons 
                name={(pressedStar || rating) >= star ? 'star' : 'star-outline'} 
                size={44} 
                color={(pressedStar || rating) >= star ? C.premiumGold : C.textMuted} 
              />
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </View>
  );
};

const QuickTag: React.FC<{ label: string; onPress: () => void }> = ({ label, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handlePressIn = () => Animated.spring(scaleAnim, { toValue: 0.95, tension: 200, friction: 10, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scaleAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();
  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity style={styles.quickTag} onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress} activeOpacity={0.7}>
        <Text style={styles.quickTagText}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function RateTrip() {
  const navigation = useNavigation();
  const route = useRoute<RateTripRouteProp>();
  const insets = useSafeAreaInsets();
  const tripId = route.params?.tripId;
  const userId = auth().currentUser?.uid;
  
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [trip, setTrip] = useState<TripData | null>(null);
  const [alreadyRated, setAlreadyRated] = useState(false);
  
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
  
  useEffect(() => {
    if (!tripId || !userId) {
      Alert.alert('Error', 'Invalid trip data');
      navigation.goBack();
      return;
    }
    
    const fetchTripData = async () => {
      try {
        console.log('ðŸ” Fetching booking data for ID:', tripId);
        
        const bookingDoc = await firestore().collection('bookings').doc(tripId).get();
        
        if (!(typeof bookingDoc?.exists === 'function' ? (bookingDoc.exists as any)() : !!bookingDoc?.exists)) {
          Alert.alert('Error', 'Booking not found');
          navigation.goBack();
          return;
        }
        
        const bookingData = bookingDoc.data();
        console.log('ðŸ“¦ Booking data:', bookingData?.pickup_location, 'â†’', bookingData?.dropoff_location);
        
        if (bookingData?.company_rating) {
          setAlreadyRated(true);
        }
        
        let ownerName = 'Truck Owner';
        let ownerRating = 0;
        let truckNumber = '';
        let price = bookingData?.budget || 0;
        
        if (bookingData?.confirmed_offer_id) {
          const offerDoc = await firestore().collection('offers').doc(bookingData.confirmed_offer_id).get();
          if ((typeof offerDoc?.exists === 'function' ? (offerDoc.exists as any)() : !!offerDoc?.exists)) {
            const offerData = offerDoc.data();
            price = offerData?.price || price;
            if (offerData?.owner_id) {
              const ownerDoc = await firestore().collection('truckowners').doc(offerData.owner_id).get();
              if ((typeof ownerDoc?.exists === 'function' ? (ownerDoc.exists as any)() : !!ownerDoc?.exists)) {
                ownerName = ownerDoc.data()?.companyName || ownerDoc.data()?.name || 'Truck Owner';
                ownerRating = ownerDoc.data()?.averageRating || 0;
              }
            }
            if (offerData?.truck_id) {
              const truckDoc = await firestore().collection('trucks').doc(offerData.truck_id).get();
              if ((typeof truckDoc?.exists === 'function' ? (truckDoc.exists as any)() : !!truckDoc?.exists)) {
                truckNumber = truckDoc.data()?.truck_number || '';
              }
            }
          }
        }
        
        setTrip({
          id: bookingDoc.id,
          pickup_location: bookingData?.pickup_location || 'Not specified',
          dropoff_location: bookingData?.dropoff_location || 'Not specified',
          goods_type: bookingData?.goods_type || 'General',
          weight: bookingData?.weight || 0,
          price: price,
          owner_id: bookingData?.confirmed_offer_id || '',
          owner_name: ownerName,
          owner_rating: ownerRating,
          completed_at: bookingData?.completed_at || bookingData?.created_at,
          truck_number: truckNumber,
        });
        
      } catch (error) {
        console.error('Error:', error);
        Alert.alert('Error', 'Failed to load trip data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchTripData();
  }, [tripId, userId, navigation]);
  
  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }
    if (!tripId || !userId || !trip) return;
    
    setSubmitting(true);
    try {
      await firestore().collection('bookings').doc(tripId).update({
        company_rating: rating,
        company_comment: comment,
        company_rated_at: firestore.FieldValue.serverTimestamp(),
      });
      
      if (trip.owner_id && trip.owner_id !== '') {
        const ownerRef = firestore().collection('truckowners').doc(trip.owner_id);
        const ownerDoc = await ownerRef.get();
        if ((typeof ownerDoc?.exists === 'function' ? (ownerDoc.exists as any)() : !!ownerDoc?.exists)) {
          const ownerData = ownerDoc.data();
          const currentAvg = ownerData?.averageRating || 0;
          const currentTotal = ownerData?.totalRatings || 0;
          const newTotal = currentTotal + 1;
          const newAvg = ((currentAvg * currentTotal) + rating) / newTotal;
          await ownerRef.update({ averageRating: newAvg, totalRatings: newTotal });
        }
      }
      
      Alert.alert('Success', 'Thank you for your feedback!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to submit rating: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };
  
  const addQuickTag = (tag: string) => {
    const newComment = comment ? `${comment}, ${tag}` : tag;
    if (newComment.length <= 500) setComment(newComment);
  };
  
  const formatDate = (date: any) => {
    if (!date) return 'Recently';
    if (date?.toDate) return date.toDate().toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
    return 'Recently';
  };
  
  const getRatingMessage = () => {
    switch (rating) {
      case 1: return 'Poor - Not satisfied with service';
      case 2: return 'Fair - Could be better';
      case 3: return 'Good - Satisfactory service';
      case 4: return 'Very Good - Great service';
      case 5: return 'Excellent - Outstanding service!';
      default: return '';
    }
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.accent} />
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
          <LinearGradient colors={[C.accent, C.cyan]} style={styles.backButtonGradient}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }
  
  if (alreadyRated) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <Ionicons name="star" size={48} color={C.premiumGold} />
        <Text style={styles.loadingTitle}>Already Rated</Text>
        <Text style={styles.loadingSubtitle}>You have already rated this trip</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <LinearGradient colors={[C.accent, C.cyan]} style={styles.backButtonGradient}>
            <Text style={styles.backButtonText}>Back to Dashboard</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }
  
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
            <Text style={styles.headerTitle}>Rate Trip</Text>
            <View style={styles.headerRightPlaceholder} />
          </LinearGradient>
          <LinearGradient colors={[C.accent, C.cyan, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
        </Animated.View>
        
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Animated.View style={{ opacity: contentFade, transform: [{ translateY: contentSlide }] }}>
            
            {/* Trip Summary Card - Premium Style */}
            <View style={styles.summaryCard}>
              <LinearGradient 
                colors={[C.surface, C.card]} 
                style={styles.tripRouteCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {/* Premium Glow Effect */}
                <View style={styles.premiumGlow} />
                
                <View style={styles.routeRow}>
                  <View style={styles.locationContainer}>
                    <View style={styles.locationIcon}>
                      <Ionicons name="location-outline" size={16} color={C.accent} />
                    </View>
                    <Text style={[styles.routeLocation, { color: C.textPrimary }]} numberOfLines={2}>
                      {trip.pickup_location}
                    </Text>
                  </View>
                  <View style={styles.arrowLine}>
                    <LinearGradient colors={[C.accent, C.cyan]} style={styles.arrowGradient} />
                    <Ionicons name="arrow-forward" size={14} color={C.accent} />
                  </View>
                  <View style={styles.locationContainer}>
                    <View style={styles.locationIcon}>
                      <Ionicons name="flag-outline" size={16} color={C.accent} />
                    </View>
                    <Text style={[styles.routeLocation, { color: C.textPrimary }]} numberOfLines={2}>
                      {trip.dropoff_location}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.divider} />
                
                <View style={styles.tripDetailsRow}>
                  <View style={styles.tripDetail}>
                    <Ionicons name="cube-outline" size={14} color={C.accent} />
                    <Text style={[styles.tripGoods, { color: C.textSecondary }]}>
                      {trip.goods_type} Â· {trip.weight} tons
                    </Text>
                  </View>
                  {trip.truck_number ? (
                    <View style={styles.tripDetail}>
                      <Ionicons name="car-outline" size={14} color={C.accent} />
                      <Text style={[styles.tripTruck, { color: C.textSecondary }]}>
                        {trip.truck_number}
                      </Text>
                    </View>
                  ) : null}
                </View>
                
                <View style={styles.tripDetail}>
                  <Ionicons name="calendar-outline" size={14} color={C.textMuted} />
                  <Text style={[styles.tripDate, { color: C.textMuted }]}>
                    Completed: {formatDate(trip.completed_at)}
                  </Text>
                </View>
              </LinearGradient>
            </View>
            
            {/* Rate Owner Card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <LinearGradient colors={[C.accent, C.cyan]} style={styles.cardHeaderLine} />
                <Text style={styles.cardTitle}>Rate Truck Owner</Text>
              </View>
              
              <View style={styles.ownerSection}>
                <LinearGradient colors={[C.accent, C.cyan]} style={styles.ownerAvatar}>
                  <Text style={styles.ownerAvatarText}>{trip.owner_name.charAt(0).toUpperCase()}</Text>
                </LinearGradient>
                <View style={styles.ownerInfo}>
                  <Text style={styles.ownerName}>{trip.owner_name}</Text>
                  <View style={styles.ownerBadge}>
                    <Ionicons name="checkmark-circle" size={12} color={C.green} />
                    <Text style={styles.ownerRole}>Verified Truck Owner</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.ratingSection}>
                <Text style={styles.ratingLabel}>Your Rating</Text>
                <StarRating rating={rating} onRate={setRating} />
                {rating > 0 && (
                  <View style={styles.ratingMessageContainer}>
                    <LinearGradient colors={[C.premiumGlow, 'transparent']} style={styles.ratingMessageGlow} />
                    <Text style={styles.ratingMessage}>{getRatingMessage()}</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.commentSection}>
                <Text style={styles.commentLabel}>Your Review (Optional)</Text>
                <TextInput
                  style={styles.commentInput}
                  value={comment}
                  onChangeText={setComment}
                  placeholder="Share your experience with this truck owner..."
                  placeholderTextColor={C.textMuted}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                <Text style={styles.charCount}>{comment.length}/500 characters</Text>
              </View>
            </View>
            
            {/* Quick Feedback Tags */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <LinearGradient colors={[C.accent, C.cyan]} style={styles.cardHeaderLine} />
                <Text style={styles.cardTitle}>Quick Feedback</Text>
              </View>
              <View style={styles.tagsContainer}>
                {QUICK_TAGS.map((tag) => (
                  <QuickTag key={tag} label={tag} onPress={() => addQuickTag(tag)} />
                ))}
              </View>
            </View>
            
            {/* Price Card */}
            <View style={styles.priceCard}>
              <View>
                <Text style={styles.priceLabel}>Trip Price</Text>
                <Text style={styles.priceSubLabel}>Total amount paid</Text>
              </View>
              <LinearGradient colors={[C.green, C.accent]} style={styles.priceValueContainer}>
                <Text style={styles.priceCurrency}>PKR</Text>
                <Text style={styles.priceValue}>{trip.price.toLocaleString()}</Text>
              </LinearGradient>
            </View>
            
            {/* Submit Button */}
            <TouchableOpacity 
              style={[styles.submitBtn, (rating === 0 || submitting) && styles.submitBtnDisabled]} 
              onPress={handleSubmit} 
              disabled={rating === 0 || submitting} 
              activeOpacity={0.8}
            >
              <LinearGradient 
                colors={rating === 0 ? [C.textMuted, C.textMuted] : [C.accent, C.cyan]} 
                style={styles.submitBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color={C.bg} />
                ) : (
                  <>
                    <Ionicons name="star" size={18} color={C.bg} style={styles.submitIcon} />
                    <Text style={styles.submitBtnText}>SUBMIT RATING</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.skipBtn}>
              <Text style={styles.skipBtnText}>Skip for Now</Text>
            </TouchableOpacity>
            
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },
  loadingContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingTitle: { fontSize: 18, fontWeight: '700', color: C.textPrimary, marginTop: 8 },
  loadingSubtitle: { fontSize: 13, color: C.textMuted, textAlign: 'center', paddingHorizontal: 32 },
  
  headerWrapper: { backgroundColor: C.bg, zIndex: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, minHeight: 60 },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: C.border, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: C.textPrimary, flex: 1, textAlign: 'center' },
  headerRightPlaceholder: { width: 42 },
  headerLine: { height: 2, width: '100%' },
  
  scrollContent: { paddingBottom: 40, paddingHorizontal: 16, paddingTop: 16 },
  
  summaryCard: { marginBottom: 12, borderRadius: 20, overflow: 'hidden' },
  tripRouteCard: { padding: 16, borderRadius: 20, borderWidth: 1, borderColor: C.border, position: 'relative' },
  premiumGlow: { position: 'absolute', top: 0, right: 0, width: 100, height: 100, backgroundColor: C.premiumGlow, borderRadius: 50, opacity: 0.3 },
  
  routeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 },
  locationContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  locationIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(77,217,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  routeLocation: { fontSize: 12, fontWeight: '600', flex: 1 },
  
  arrowLine: { alignItems: 'center', width: 30 },
  arrowGradient: { position: 'absolute', width: 20, height: 2, backgroundColor: C.accent, opacity: 0.3 },
  
  divider: { height: 1, backgroundColor: C.border, marginBottom: 12 },
  tripDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  tripDetail: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tripGoods: { fontSize: 12 },
  tripTruck: { fontSize: 11 },
  tripDate: { fontSize: 11 },
  
  card: { backgroundColor: C.card, borderRadius: 20, marginBottom: 12, padding: 16, borderWidth: 1, borderColor: C.border },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  cardHeaderLine: { width: 4, height: 20, borderRadius: 2 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.textPrimary },
  
  ownerSection: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  ownerAvatar: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  ownerAvatarText: { fontSize: 24, fontWeight: '800', color: C.bg },
  ownerInfo: { flex: 1 },
  ownerName: { fontSize: 18, fontWeight: '700', color: C.textPrimary },
  ownerBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  ownerRole: { fontSize: 11, color: C.textSecondary },
  
  ratingSection: { marginBottom: 20, alignItems: 'center' },
  ratingLabel: { fontSize: 14, fontWeight: '600', color: C.textSecondary, marginBottom: 12, alignSelf: 'flex-start' },
  starContainer: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 8 },
  ratingMessageContainer: { marginTop: 8, position: 'relative' },
  ratingMessageGlow: { position: 'absolute', width: '100%', height: '100%', borderRadius: 20 },
  ratingMessage: { fontSize: 12, color: C.accent, textAlign: 'center', paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(77,217,255,0.1)', borderRadius: 20 },
  
  commentSection: { marginBottom: 8 },
  commentLabel: { fontSize: 14, fontWeight: '600', color: C.textSecondary, marginBottom: 8 },
  commentInput: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12, fontSize: 14, color: C.textPrimary, minHeight: 100 },
  charCount: { fontSize: 10, color: C.textMuted, marginTop: 6, textAlign: 'right' },
  
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickTag: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: C.surface, borderRadius: 20, borderWidth: 1, borderColor: C.border },
  quickTagText: { fontSize: 12, color: C.textSecondary, fontWeight: '500' },
  
  priceCard: { backgroundColor: C.card, borderRadius: 20, marginBottom: 20, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: C.border },
  priceLabel: { fontSize: 14, fontWeight: '600', color: C.textSecondary },
  priceSubLabel: { fontSize: 10, color: C.textMuted, marginTop: 2 },
  priceValueContainer: { flexDirection: 'row', alignItems: 'baseline', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  priceCurrency: { fontSize: 12, fontWeight: '600', color: C.bg },
  priceValue: { fontSize: 18, fontWeight: '800', color: C.bg },
  
  submitBtn: { borderRadius: 14, overflow: 'hidden', marginBottom: 12 },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnGradient: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  submitIcon: { marginRight: 8 },
  submitBtnText: { fontSize: 15, fontWeight: '800', color: C.bg, letterSpacing: 0.5 },
  
  skipBtn: { paddingVertical: 12, alignItems: 'center' },
  skipBtnText: { fontSize: 14, fontWeight: '600', color: C.textSecondary },
  
  backButton: { borderRadius: 12, overflow: 'hidden', marginTop: 16 },
  backButtonGradient: { paddingHorizontal: 24, paddingVertical: 12 },
  backButtonText: { fontSize: 14, fontWeight: '700', color: C.bg },
});
