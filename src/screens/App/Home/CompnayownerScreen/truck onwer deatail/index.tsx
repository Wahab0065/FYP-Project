// src/screens/App/Home/CompanyownerScreen/TruckOwnersList/index.tsx
import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  Linking,
  RefreshControl,
  Animated,
  Easing,
  StatusBar,
  Dimensions,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';
import styles from './style';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Theme Colors (Matching Dashboard) ────────────────────────────────────────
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
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',
  accent: '#4DD9FF',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  purple: '#6BBEE0',
  star: '#FBBF24',
  orange: '#F97316',
  red: '#EF4444',
  muted: '#2E4D66',
};

// ─── Types ───────────────────────────────────────────────────────────────────
interface TruckOwner {
  id: string;
  owner_name: string;
  name: string;
  phone: string;
  city: string;
  averageRating: number;
  totalTrips: number;
  totalTrucks: number;
  email?: string;
  profileImage?: string;
  role?: string;
  cnic?: string;
  licenseNumber?: string;
}

// ─── Helper Functions ────────────────────────────────────────────────────────
function getRatingBadge(rating: number) {
  if (rating >= 4.5) return { text: '⭐ Top Rated', color: C.neonGreen, bg: C.neonGreen + '1A' };
  if (rating >= 4.0) return { text: '👍 Highly Rated', color: C.green, bg: C.green + '1A' };
  if (rating >= 3.5) return { text: '👌 Good', color: C.star, bg: C.star + '1A' };
  if (rating >= 2.5) return { text: '📊 Average', color: C.accent, bg: C.accent + '1A' };
  if (rating > 0) return { text: '🆕 New', color: C.purple, bg: C.purple + '1A' };
  return { text: '📋 Unrated', color: C.textMuted, bg: C.textMuted + '1A' };
}

function renderStars(rating: number) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {[...Array(5)].map((_, i) => (
        <Ionicons
          key={i}
          name={i < full ? 'star' : i === full && half ? 'star-half' : 'star-outline'}
          size={13}
          color={i < full || (i === full && half) ? C.star : C.textMuted}
        />
      ))}
    </View>
  );
}

// ─── Pulse Dot ───────────────────────────────────────────────────────────────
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

// ─── Sort Chip ────────────────────────────────────────────────────────────────
interface SortChipProps {
  label: string;
  icon: string;
  active: boolean;
  onPress: () => void;
}

const SortChip: React.FC<SortChipProps> = ({ label, icon, active, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 200, friction: 8, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handlePress}
        style={[styles.sortChip, active && styles.sortChipActive]}
      >
        <Ionicons name={icon} size={14} color={active ? C.bg : C.textMuted} />
        <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Animated Card ────────────────────────────────────────────────────────────
interface AnimatedOwnerCardProps {
  owner: TruckOwner;
  index: number;
  onPress: (id: string) => void;
  onCall: (phone: string) => void;
}

const AnimatedOwnerCard: React.FC<AnimatedOwnerCardProps> = ({ owner, index, onPress, onCall }) => {
  const slideAnim = useRef(new Animated.Value(60)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, { toValue: 0, duration: 500, delay: index * 80, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 400, delay: index * 80, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, delay: index * 80, tension: 80, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(pressAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, { toValue: 1, tension: 200, friction: 10, useNativeDriver: true }).start();
  };

  const ratingBadge = getRatingBadge(owner.averageRating);
  const hasRating = owner.averageRating > 0;
  const isTopRated = owner.averageRating >= 4.5;
  const isZeroTrips = owner.totalTrips === 0;

  return (
    <Animated.View style={{ opacity: opacityAnim, transform: [{ translateY: slideAnim }, { scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onPress(owner.id)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.ownerCard}
      >
        {isTopRated && <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.topAccentBar} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />}

        <View style={styles.cardInner}>
          {/* Avatar */}
          <View style={styles.avatarWrapper}>
            <LinearGradient colors={isTopRated ? [C.neonGreen, C.accent] : [C.purple, C.accent]} style={styles.avatarGradient}>
              {owner.profileImage ? (
                <Image source={{ uri: owner.profileImage }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>{(owner.owner_name || owner.name).charAt(0).toUpperCase()}</Text>
              )}
            </LinearGradient>
            {isTopRated && (
              <View style={styles.crownBadge}>
                <Text style={styles.crownEmoji}>👑</Text>
              </View>
            )}
          </View>

          {/* Info */}
          <View style={styles.ownerInfo}>
            {/* Name row */}
            <View style={styles.nameRow}>
              <Text style={styles.ownerName} numberOfLines={1}>{owner.owner_name || owner.name}</Text>
              <View style={[styles.ratingBadge, { backgroundColor: ratingBadge.bg, borderColor: ratingBadge.color + '40' }]}>
                <Text style={[styles.ratingBadgeText, { color: ratingBadge.color }]}>{ratingBadge.text}</Text>
              </View>
            </View>

            {/* Stars row */}
            <View style={styles.starsRow}>
              {renderStars(owner.averageRating)}
              <Text style={styles.ratingValue}>{hasRating ? owner.averageRating.toFixed(1) : 'No ratings'}</Text>
            </View>

            {/* Stats row */}
            <View style={styles.statsRowCard}>
              <View style={styles.statChip}>
                <MaterialIcons name="local-shipping" size={12} color={isZeroTrips ? C.orange : C.accent} />
                <Text style={[styles.statChipText, isZeroTrips && styles.zeroTripsText]}>{owner.totalTrips} trips</Text>
              </View>
              {owner.totalTrucks > 0 && (
                <View style={styles.statChip}>
                  <Ionicons name="cube-outline" size={12} color={C.neonGreen} />
                  <Text style={styles.statChipText}>{owner.totalTrucks} trucks</Text>
                </View>
              )}
            </View>

            {/* Location + phone */}
            <View style={styles.detailsRow}>
              <View style={styles.locationChip}>
                <Ionicons name="location-outline" size={12} color={C.accent} />
                <Text style={styles.locationText}>{owner.city}</Text>
              </View>
              <TouchableOpacity style={styles.callChip} onPress={() => onCall(owner.phone)} activeOpacity={0.7}>
                <Ionicons name="call-outline" size={12} color={C.neonGreen} />
                <Text style={styles.callText}>{owner.phone}</Text>
              </TouchableOpacity>
            </View>

            {/* View Profile link */}
            <View style={styles.profileHint}>
              <Text style={styles.profileHintText}>View full profile</Text>
              <Ionicons name="arrow-forward" size={12} color={C.accent} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
const TruckOwnersList: React.FC = () => {
  const navigation = useNavigation();
  const [owners, setOwners] = useState<TruckOwner[]>([]);
  const [filteredOwners, setFilteredOwners] = useState<TruckOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'trips' | 'name'>('rating');

  // Animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const searchSlide = useRef(new Animated.Value(30)).current;
  const searchOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(headerSlide, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(searchSlide, { toValue: 0, duration: 500, delay: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(searchOpacity, { toValue: 1, duration: 500, delay: 200, useNativeDriver: true }),
    ]).start();
  }, []);

  const fetchTruckOwners = async () => {
    try {
      const snap = await firestore().collection('truckowners').get();
      const list: TruckOwner[] = [];

      for (const doc of snap.docs) {
        const data = doc.data();
        let totalTrucks = 0;
        try {
          const ts = await firestore().collection('trucks').where('owner_id', '==', doc.id).get();
          totalTrucks = ts.size;
        } catch {}

        const displayName = data.owner_name || data.name || data.fullName || data.companyName || 'Unknown';

        list.push({
          id: doc.id,
          owner_name: displayName,
          name: displayName,
          phone: data.phone || data.phoneNumber || 'N/A',
          city: data.city || 'Not specified',
          averageRating: data.averageRating || 0,
          totalTrips: data.totalTrips || 0,
          totalTrucks,
          email: data.email || '',
          profileImage: data.profileImage || '',
          role: data.role || 'truckowner',
          cnic: data.cnic || '',
          licenseNumber: data.licenseNumber || '',
        });
      }
      setOwners(list);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load truck owners: ' + error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchTruckOwners(); }, []);

  useEffect(() => {
    let filtered = [...owners];
    if (searchQuery) {
      const term = searchQuery.toLowerCase();
      filtered = filtered.filter(o =>
        (o.owner_name || o.name).toLowerCase().includes(term) ||
        o.city.toLowerCase().includes(term) ||
        o.phone.includes(term)
      );
    }
    if (sortBy === 'rating') filtered.sort((a, b) => b.averageRating - a.averageRating);
    else if (sortBy === 'trips') filtered.sort((a, b) => b.totalTrips - a.totalTrips);
    else filtered.sort((a, b) => (a.owner_name || a.name).localeCompare(b.owner_name || b.name));
    setFilteredOwners(filtered);
  }, [searchQuery, sortBy, owners]);

  const onRefresh = useCallback(() => { setRefreshing(true); fetchTruckOwners(); }, []);
  const handleCall = (phone: string) => {
    if (!phone || phone === 'N/A') { Alert.alert('Unavailable', 'Phone number not available'); return; }
    Linking.openURL(`tel:${phone}`);
  };
  const handleViewProfile = (ownerId: string) => { navigation.navigate('TruckOwnerProfile' as never, { ownerId } as never); };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <View style={styles.loadingInner}>
          <ActivityIndicator size="large" color={C.neonGreen} />
          <Text style={styles.loadingTitle}>Loading Owners</Text>
          <Text style={styles.loadingSubtitle}>Fetching live data...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
      <Animated.View style={[styles.headerWrapper, { opacity: headerOpacity, transform: [{ translateY: headerSlide }] }]}>
        <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <View style={styles.backBtnInner}>
              <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
            </View>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Truck Owners</Text>
            <View style={styles.headerCountBadge}>
              <Text style={styles.headerCountText}>{owners.length}</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <PulseDot />
            <Text style={styles.liveLabel}>LIVE</Text>
          </View>
        </LinearGradient>

        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.neonGreen} colors={[C.neonGreen]} />}
      >
        {/* Search */}
        <Animated.View style={[styles.searchWrapper, { opacity: searchOpacity, transform: [{ translateY: searchSlide }] }]}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={C.accent} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, city, phone..."
              placeholderTextColor={C.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              selectionColor={C.accent}
            />
            {searchQuery !== '' && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
                <Ionicons name="close-circle" size={18} color={C.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Sort Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortRow} contentContainerStyle={styles.sortRowContent}>
          <SortChip label="Top Rated" icon="star" active={sortBy === 'rating'} onPress={() => setSortBy('rating')} />
          <SortChip label="Most Trips" icon="trending-up" active={sortBy === 'trips'} onPress={() => setSortBy('trips')} />
          <SortChip label="Name A–Z" icon="text-outline" active={sortBy === 'name'} onPress={() => setSortBy('name')} />
        </ScrollView>

        {/* Stats Bar */}
        {filteredOwners.length > 0 && (
          <View style={styles.statsBar}>
            <View style={styles.statsLeft}>
              <Text style={styles.statsLabel}>Showing</Text>
              <Text style={styles.statsValue}> {filteredOwners.length} </Text>
              <Text style={styles.statsLabel}>of</Text>
              <Text style={styles.statsValue}> {owners.length} </Text>
              <Text style={styles.statsLabel}>owners</Text>
            </View>
            {searchQuery !== '' && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearAllBtn}>
                <Text style={styles.clearAllText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Empty State */}
        {filteredOwners.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrapper}>
              <MaterialIcons name="local-shipping" size={40} color={C.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>{searchQuery ? 'No results found' : 'No truck owners yet'}</Text>
            <Text style={styles.emptySubtitle}>{searchQuery ? `No owners matching "${searchQuery}"` : 'Pull down to refresh'}</Text>
            {searchQuery !== '' && (
              <TouchableOpacity style={styles.emptyBtn} onPress={() => setSearchQuery('')}>
                <Text style={styles.emptyBtnText}>Clear Search</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.cardList}>
            {filteredOwners.map((owner, index) => (
              <AnimatedOwnerCard key={owner.id} owner={owner} index={index} onPress={handleViewProfile} onCall={handleCall} />
            ))}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <PulseDot />
          <Text style={styles.footerText}>Real-time data • Auto updates</Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default TruckOwnersList;