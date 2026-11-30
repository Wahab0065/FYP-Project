import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  StatusBar,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import firestore from '@react-native-firebase/firestore';
import Icon from 'react-native-vector-icons/Feather';

const COLORS = {
  bg: '#0D1B35',
  surface: '#112040',
  card: '#132447',
  accent: '#4DD9FF',
  accentLight: '#00E5A0',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  green: '#00E5A0',
  red: '#EF4444',
  yellow: '#FBBF24',
  blue: '#3B82F6',
  border: 'rgba(77,217,255,0.18)',
};

const STATUS_FILTERS = ['all', 'active', 'pending', 'completed', 'cancelled'];

interface Booking {
  id: string;
  pickup_location?: string;
  dropoff_location?: string;
  company_name?: string;
  status?: string;
  created_at?: any;
  budget?: number;
  cargo_type?: string;
  companyOwnerId?: string;
}

const AdminBookings = ({navigation}: any) => {
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filtered, setFiltered] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {toValue: 1, duration: 600, useNativeDriver: true}),
      Animated.spring(translateY, {toValue: 0, friction: 7, useNativeDriver: true}),
    ]).start();

    const unsub = firestore()
      .collection('bookings')
      .orderBy('created_at', 'desc')
      .onSnapshot(async snap => {
        const data: Booking[] = [];
        for (const doc of snap.docs) {
          const d = doc.data();
          let company_name = d.company_name || '';
          if (!company_name && d.companyOwnerId) {
            try {
              const co = await firestore().collection('companyOwners').doc(d.companyOwnerId).get();
              const cod = co.data();
              company_name = cod?.company_name || cod?.name || 'Unknown';
            } catch (_) {}
          }
          data.push({id: doc.id, ...d, company_name});
        }
        setBookings(data);
        applyFilter(activeFilter, data);
        setLoading(false);
      }, () => setLoading(false));

    return () => unsub();
  }, []);

  const applyFilter = (filter: string, data: Booking[]) => {
    if (filter === 'all') {
      setFiltered(data);
    } else {
      setFiltered(data.filter(b => b.status === filter));
    }
  };

  const handleFilter = (f: string) => {
    setActiveFilter(f);
    applyFilter(f, bookings);
  };

  const handleCancel = (item: Booking) => {
    Alert.alert('Cancel Booking', `Cancel booking for ${item.company_name}?`, [
      {text: 'No', style: 'cancel'},
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            await firestore().collection('bookings').doc(item.id).update({status: 'cancelled'});
            Alert.alert('Done', 'Booking cancelled.');
          } catch (e: any) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const toDate = (val: any): string => {
    if (!val) return 'N/A';
    try {
      if (val.toDate) return val.toDate().toLocaleDateString();
      if (val.seconds) return new Date(val.seconds * 1000).toLocaleDateString();
      return new Date(val).toLocaleDateString();
    } catch {
      return 'N/A';
    }
  };

  const getStatusColor = (s?: string) => {
    switch (s) {
      case 'active': return COLORS.green;
      case 'completed': return '#4DD9FF';
      case 'cancelled': return COLORS.red;
      case 'pending': return COLORS.yellow;
      default: return COLORS.textSecondary;
    }
  };

  const getStatusBg = (s?: string) => {
    switch (s) {
      case 'active': return COLORS.green + '18';
      case 'completed': return '#4DD9FF18';
      case 'cancelled': return COLORS.red + '18';
      case 'pending': return COLORS.yellow + '18';
      default: return COLORS.textSecondary + '18';
    }
  };

  const renderItem = ({item, index}: {item: Booking; index: number}) => (
    <Animated.View
      style={[
        styles.cardWrapper,
        {
          opacity: fadeAnim,
          transform: [{translateY: Animated.multiply(translateY, new Animated.Value(1 + index * 0.1))}],
        },
      ]}>
      <LinearGradient
        colors={['rgba(77,217,255,0.08)', 'rgba(77,217,255,0.04)']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleRow}>
          <Icon name="package" size={16} color={COLORS.accent} />
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.cargo_type || 'General Cargo'}
          </Text>
        </View>
        <View style={[styles.statusBadge, {borderColor: getStatusColor(item.status), backgroundColor: getStatusBg(item.status)}]}>
          <Text style={[styles.statusText, {color: getStatusColor(item.status)}]}>
            {item.status || 'unknown'}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <Icon name="map-pin" size={13} color={COLORS.green} />
        <Text style={styles.locText} numberOfLines={1}>
          {item.pickup_location || 'N/A'} â†’ {item.dropoff_location || 'N/A'}
        </Text>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.infoRow}>
          <Icon name="briefcase" size={12} color={COLORS.textMuted} />
          <Text style={styles.infoText}>{item.company_name || 'Unknown'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Icon name="calendar" size={12} color={COLORS.textMuted} />
          <Text style={styles.infoText}>{toDate(item.created_at)}</Text>
        </View>
        {item.budget ? (
          <View style={styles.infoRow}>
            <Icon name="dollar-sign" size={12} color={COLORS.yellow} />
            <Text style={[styles.infoText, {color: COLORS.yellow}]}>PKR {item.budget?.toLocaleString()}</Text>
          </View>
        ) : null}
      </View>

      {item.status !== 'cancelled' && item.status !== 'completed' && (
        <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(item)}>
          <Icon name="x-circle" size={14} color={COLORS.red} />
          <Text style={styles.cancelText}>Cancel Booking</Text>
        </TouchableOpacity>
      )}
      </LinearGradient>
    </Animated.View>
  );

  return (
    <LinearGradient colors={[COLORS.bg, '#0B162C', '#0D1B35']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      <Animated.View style={[styles.header, {opacity: fadeAnim, paddingTop: insets.top + 14}]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Bookings</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{filtered.length}</Text>
        </View>
      </Animated.View>

      {/* Gradient header divider */}
      <LinearGradient
        colors={['#4DD9FF', '#4DD9FF', 'transparent']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 0}}
        style={{height: 2, width: '100%'}}
      />

      <Animated.View style={[styles.filterRow, {opacity: fadeAnim}]}>
        <FlatList
          data={STATUS_FILTERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={f => f}
          renderItem={({item: f}) => (
            <TouchableOpacity
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
              onPress={() => handleFilter(f)}>
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.filterList}
        />
      </Animated.View>

      {loading ? (
        <ActivityIndicator color={COLORS.accent} size="large" style={{marginTop: 60}} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={i => i.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="inbox" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No bookings found</Text>
            </View>
          }
        />
      )}
    </LinearGradient>
  );
};

export default AdminBookings;

const styles = StyleSheet.create({
  container: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 14,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backBtn: {padding: 8, marginRight: 12},
  headerTitle: {flex: 1, fontSize: 20, fontWeight: '700', color: COLORS.textPrimary},
  countBadge: {
    backgroundColor: COLORS.accent + '30',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  countText: {color: COLORS.accent, fontSize: 13, fontWeight: '600'},
  filterRow: {marginBottom: 8},
  filterList: {paddingHorizontal: 16, gap: 8},
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    marginRight: 8,
  },
  filterChipActive: {backgroundColor: COLORS.accent + '25', borderColor: COLORS.accent},
  filterText: {color: COLORS.textSecondary, fontSize: 13},
  filterTextActive: {color: COLORS.accent, fontWeight: '600'},
  list: {padding: 16, paddingBottom: 40, gap: 12},
  cardWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  card: {
    borderRadius: 14,
    padding: 16,
  },
  cardHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10},
  cardTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1},
  cardTitle: {fontSize: 15, fontWeight: '600', color: COLORS.textPrimary, flex: 1},
  statusBadge: {borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3},
  statusText: {fontSize: 11, fontWeight: '600', textTransform: 'capitalize'},
  row: {flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10},
  locText: {color: COLORS.textSecondary, fontSize: 13, flex: 1},
  cardFooter: {flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 10},
  infoRow: {flexDirection: 'row', alignItems: 'center', gap: 5},
  infoText: {color: COLORS.textSecondary, fontSize: 12},
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.red + '50',
    backgroundColor: COLORS.red + '15',
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  cancelText: {color: COLORS.red, fontSize: 13, fontWeight: '600'},
  empty: {alignItems: 'center', paddingTop: 80, gap: 12},
  emptyText: {color: COLORS.textMuted, fontSize: 16},
});


