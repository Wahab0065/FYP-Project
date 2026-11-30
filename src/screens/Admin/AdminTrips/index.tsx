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

const STATUS_FILTERS = ['all', 'active', 'in_progress', 'completed', 'cancelled'];

interface Trip {
  id: string;
  driverName?: string;
  ownerName?: string;
  pickup_location?: string;
  dropoff_location?: string;
  status?: string;
  created_at?: any;
  payment?: number;
  driverId?: string;
  ownerId?: string;
  truckOwnerId?: string;
}

const AdminTrips = ({navigation}: any) => {
  const insets = useSafeAreaInsets();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [filtered, setFiltered] = useState<Trip[]>([]);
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
      .collection('trips')
      .orderBy('created_at', 'desc')
      .onSnapshot(async snap => {
        const data: Trip[] = [];
        for (const doc of snap.docs) {
          const d = doc.data();
          let driverName = d.driverName || d.driver_name || '';
          let ownerName = d.ownerName || d.owner_name || '';

          if (!driverName && d.driverId) {
            try {
              const dr = await firestore().collection('drivers').doc(d.driverId).get();
              const drd = dr.data();
              driverName = drd?.name || drd?.full_name || 'Unknown Driver';
            } catch (_) {}
          }
          const ownId = d.truckOwnerId || d.ownerId;
          if (!ownerName && ownId) {
            try {
              const ow = await firestore().collection('truckowners').doc(ownId).get();
              const owd = ow.data();
              ownerName = owd?.name || owd?.full_name || 'Unknown Owner';
            } catch (_) {}
          }

          data.push({id: doc.id, ...d, driverName, ownerName});
        }
        setTrips(data);
        applyFilter(activeFilter, data);
        setLoading(false);
      }, () => setLoading(false));

    return () => unsub();
  }, []);

  const applyFilter = (f: string, data: Trip[]) => {
    if (f === 'all') setFiltered(data);
    else setFiltered(data.filter(t => t.status === f));
  };

  const handleFilter = (f: string) => {
    setActiveFilter(f);
    applyFilter(f, trips);
  };

  const handleUpdateStatus = (item: Trip, newStatus: string) => {
    const label = newStatus === 'completed' ? 'Mark as Completed' : 'Cancel Trip';
    Alert.alert(label, `${label} for this trip?`, [
      {text: 'No', style: 'cancel'},
      {
        text: 'Yes',
        style: newStatus === 'cancelled' ? 'destructive' : 'default',
        onPress: async () => {
          try {
            await firestore().collection('trips').doc(item.id).update({status: newStatus});
            Alert.alert('Done', `Trip marked as ${newStatus}.`);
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
    } catch {return 'N/A';}
  };

  const getStatusColor = (s?: string) => {
    switch (s) {
      case 'active': case 'in_progress': return COLORS.green;
      case 'completed': return COLORS.blue;
      case 'cancelled': return COLORS.red;
      default: return COLORS.yellow;
    }
  };

  const renderItem = ({item}: {item: Trip}) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.iconCircle}>
          <Icon name="truck" size={16} color={COLORS.accent} />
        </View>
        <View style={styles.cardMeta}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.pickup_location || 'N/A'} â†’ {item.dropoff_location || 'N/A'}
          </Text>
          <Text style={styles.cardDate}>{toDate(item.created_at)}</Text>
        </View>
        <View style={[styles.statusBadge, {borderColor: getStatusColor(item.status)}]}>
          <Text style={[styles.statusText, {color: getStatusColor(item.status)}]}>
            {(item.status || 'unknown').replace('_', ' ')}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoGrid}>
        <View style={styles.infoItem}>
          <Icon name="user" size={12} color={COLORS.textMuted} />
          <Text style={styles.infoLabel}>Driver</Text>
          <Text style={styles.infoValue}>{item.driverName || 'N/A'}</Text>
        </View>
        <View style={styles.infoItem}>
          <Icon name="user-check" size={12} color={COLORS.textMuted} />
          <Text style={styles.infoLabel}>Owner</Text>
          <Text style={styles.infoValue}>{item.ownerName || 'N/A'}</Text>
        </View>
        {item.payment ? (
          <View style={styles.infoItem}>
            <Icon name="dollar-sign" size={12} color={COLORS.yellow} />
            <Text style={styles.infoLabel}>Payment</Text>
            <Text style={[styles.infoValue, {color: COLORS.yellow}]}>PKR {item.payment?.toLocaleString()}</Text>
          </View>
        ) : null}
      </View>

      {item.status !== 'cancelled' && item.status !== 'completed' && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, {borderColor: COLORS.green + '50', backgroundColor: COLORS.green + '15'}]}
            onPress={() => handleUpdateStatus(item, 'completed')}>
            <Icon name="check-circle" size={13} color={COLORS.green} />
            <Text style={[styles.actionText, {color: COLORS.green}]}>Complete</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, {borderColor: COLORS.red + '50', backgroundColor: COLORS.red + '15'}]}
            onPress={() => handleUpdateStatus(item, 'cancelled')}>
            <Icon name="x-circle" size={13} color={COLORS.red} />
            <Text style={[styles.actionText, {color: COLORS.red}]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <LinearGradient colors={[COLORS.bg, '#0B162C', '#0D1B35']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      <Animated.View style={[styles.header, {opacity: fadeAnim, paddingTop: insets.top + 14}]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Trips</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{filtered.length}</Text>
        </View>
      </Animated.View>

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
                {f.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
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
              <Icon name="truck" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No trips found</Text>
            </View>
          }
        />
      )}
    </LinearGradient>
  );
};

export default AdminTrips;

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
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12},
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  cardMeta: {flex: 1},
  cardTitle: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  cardDate: {fontSize: 12, color: COLORS.textMuted, marginTop: 2},
  statusBadge: {borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3},
  statusText: {fontSize: 11, fontWeight: '600', textTransform: 'capitalize'},
  divider: {height: 1, backgroundColor: COLORS.border, marginBottom: 12},
  infoGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 12},
  infoItem: {flexDirection: 'row', alignItems: 'center', gap: 5},
  infoLabel: {color: COLORS.textMuted, fontSize: 12},
  infoValue: {color: COLORS.textSecondary, fontSize: 12, fontWeight: '500'},
  actionRow: {flexDirection: 'row', gap: 10, marginTop: 4},
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionText: {fontSize: 13, fontWeight: '600'},
  empty: {alignItems: 'center', paddingTop: 80, gap: 12},
  emptyText: {color: COLORS.textMuted, fontSize: 16},
});


