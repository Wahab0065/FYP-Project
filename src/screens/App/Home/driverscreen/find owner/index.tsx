// Find Owners — Driver searches available Truck Owners with Firebase
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Animated,
  StyleSheet,
  Platform,
  Alert,
  Linking,
} from 'react-native';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const C = {
  bg: '#0D1B35', surface: '#112040', card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)', textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0', textMuted: '#4A6B84',
  accent: '#4DD9FF', green: '#00E5A0', neonGreen: '#00E5A0',
  yellow: '#FBBF24', red: '#EF4444', blue: '#3B82F6',
};

interface OwnerCard {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  city: string;
  totalTrucks: number;
  rating: number;
  totalTrips: number;
}

const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const Stars = ({ rating }: { rating: number }) => (
  <View style={{ flexDirection: 'row', gap: 2 }}>
    {[1, 2, 3, 4, 5].map(i => (
      <Ionicons key={i} name={i <= Math.round(rating) ? 'star' : 'star-outline'} size={12} color={C.yellow} />
    ))}
    <Text style={{ color: C.textMuted, fontSize: 11, marginLeft: 3 }}>
      {rating > 0 ? rating.toFixed(1) : 'No rating'}
    </Text>
  </View>
);

const OwnerItem: React.FC<{ owner: OwnerCard; index: number }> = ({ owner, index }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 350, delay: Math.min(index, 8) * 50, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 350, delay: Math.min(index, 8) * 50, useNativeDriver: true }),
    ]).start();
  }, []);

  const callOwner = () => {
    if (!owner.phone) { Alert.alert('No phone', 'No phone number available'); return; }
    Linking.openURL(`tel:${owner.phone}`);
  };

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
      <View style={styles.card}>
        <LinearGradient colors={[`${C.accent}0A`, 'transparent']} style={styles.cardGlow} />

        {/* Avatar + Name */}
        <View style={styles.cardTop}>
          <LinearGradient colors={[C.accent, C.neonGreen]} style={styles.avatar}>
            <Text style={styles.avatarText}>{(owner.name || 'O')[0].toUpperCase()}</Text>
          </LinearGradient>
          <View style={{ flex: 1, paddingLeft: 12 }}>
            <Text style={styles.ownerName}>{owner.name || 'Unknown Owner'}</Text>
            {!!owner.companyName && (
              <Text style={styles.companyName}>{owner.companyName}</Text>
            )}
            {!!owner.city && (
              <View style={styles.cityRow}>
                <Ionicons name="location-outline" size={12} color={C.textMuted} />
                <Text style={styles.cityText}>{owner.city}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <Stars rating={owner.rating} />
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="truck" size={14} color={C.accent} />
            <Text style={styles.statValue}>{owner.totalTrucks}</Text>
            <Text style={styles.statLabel}>Trucks</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="check-circle-outline" size={14} color={C.green} />
            <Text style={styles.statValue}>{owner.totalTrips}</Text>
            <Text style={styles.statLabel}>Trips Done</Text>
          </View>
        </View>

        {/* Call Button */}
        {!!owner.phone && (
          <TouchableOpacity style={styles.callBtn} onPress={callOwner} activeOpacity={0.85}>
            <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.callBtnGrad}>
              <Ionicons name="call-outline" size={16} color={C.bg} />
              <Text style={styles.callBtnText}>Contact Owner</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

export default function FindOwners() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [owners, setOwners] = useState<OwnerCard[]>([]);
  const [filtered, setFiltered] = useState<OwnerCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    fetchOwners();
  }, []);

  useEffect(() => {
    if (!search.trim()) { setFiltered(owners); return; }
    const q = search.toLowerCase();
    setFiltered(owners.filter(o =>
      o.name?.toLowerCase().includes(q) ||
      o.companyName?.toLowerCase().includes(q) ||
      o.city?.toLowerCase().includes(q)
    ));
  }, [search, owners]);

  const fetchOwners = async () => {
    try {
      const snap = await firestore().collection('truckowners').get();
      const list: OwnerCard[] = await Promise.all(
        snap.docs.map(async doc => {
          const d = doc.data();
          // Count trucks in subcollection
          let totalTrucks = d.total_trucks || 0;
          if (!totalTrucks) {
            const trucksSnap = await firestore()
              .collection('truckowners').doc(doc.id)
              .collection('trucks').get();
            totalTrucks = trucksSnap.size;
          }
          // Count completed trips
          const tripsSnap = await firestore()
            .collection('trips')
            .where('owner_id', '==', doc.id)
            .where('status', 'in', ['completed', 'done'])
            .get();
          const totalTrips = tripsSnap.size;

          return {
            id: doc.id,
            name: d.name || d.fullName || 'Owner',
            companyName: d.company_name || d.companyName || '',
            phone: d.phone || d.phoneNumber || '',
            city: d.city || d.location || '',
            totalTrucks,
            rating: d.rating || 0,
            totalTrips,
          };
        })
      );
      setOwners(list);
      setFiltered(list);
    } catch (e) {
      console.error('FindOwners error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} translucent={false} />

      <Animated.View style={[styles.headerWrap, { opacity: headerAnim }]}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={C.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Find Truck Owners</Text>
          <View style={{ width: 42 }} />
        </View>
        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </Animated.View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={C.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, city..."
          placeholderTextColor={C.textMuted}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />
        {!!search && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={C.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={C.accent} size="large" />
          <Text style={styles.loadingText}>Finding owners...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="account-search-outline" size={52} color={C.textMuted} />
              <Text style={styles.emptyTitle}>{search ? 'No owners match your search' : 'No truck owners found'}</Text>
            </View>
          }
          renderItem={({ item, index }) => <OwnerItem owner={item} index={index} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: C.textSecondary, marginTop: 10, fontSize: 13 },

  headerWrap: { backgroundColor: C.bg, ...Platform.select({ android: { elevation: 8 } }) },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, minHeight: 60 },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: C.textPrimary, textAlign: 'center' },
  headerLine: { height: 2, width: '100%' },

  searchWrap: { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 14, borderWidth: 1, borderColor: C.border, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: C.textPrimary, paddingVertical: 12 },

  list: { paddingHorizontal: 16, paddingBottom: 40 },

  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 16, marginBottom: 14, overflow: 'hidden' },
  cardGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 50 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  avatar: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 20, fontWeight: '900', color: C.bg },
  ownerName: { fontSize: 15, fontWeight: '800', color: C.textPrimary },
  companyName: { fontSize: 12, color: C.accent, marginTop: 2 },
  cityRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 },
  cityText: { fontSize: 11, color: C.textMuted },
  ratingRow: { marginBottom: 10 },
  statsRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 12, padding: 10, marginBottom: 12 },
  statItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  statDivider: { width: 1, height: 20, backgroundColor: C.border },
  statValue: { fontSize: 14, fontWeight: '800', color: C.textPrimary },
  statLabel: { fontSize: 11, color: C.textMuted },
  callBtn: { borderRadius: 12, overflow: 'hidden' },
  callBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12 },
  callBtnText: { fontSize: 14, fontWeight: '700', color: C.bg },

  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { color: C.textPrimary, fontSize: 14, fontWeight: '700', marginTop: 14 },
});
