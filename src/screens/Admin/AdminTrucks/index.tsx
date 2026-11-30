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
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  green: '#00E5A0',
  red: '#EF4444',
  yellow: '#FBBF24',
  blue: '#3B82F6',
  border: 'rgba(77,217,255,0.18)',
};

interface Truck {
  id: string;
  owner_id?: string;
  ownerName?: string;
  truck_number?: string;
  truck_type?: string;
  capacity?: string | number;
  status?: string;
  model?: string;
  year?: string | number;
  plate_number?: string;
  created_at?: any;
}

const AdminTrucks = ({navigation}: any) => {
  const insets = useSafeAreaInsets();
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {toValue: 1, duration: 600, useNativeDriver: true}),
      Animated.spring(translateY, {toValue: 0, friction: 7, useNativeDriver: true}),
    ]).start();

    // â”€â”€ Root 'trucks' collection (matches Firebase structure)
    const unsub = firestore()
      .collection('trucks')
      .orderBy('created_at', 'desc')
      .onSnapshot(async snap => {
        const data: Truck[] = [];
        for (const doc of snap.docs) {
          const d = doc.data();
          let ownerName = d.owner_name || d.ownerName || '';

          // Fetch owner name from truckowners if not stored on truck doc
          if (!ownerName && d.owner_id) {
            try {
              const ownerDoc = await firestore()
                .collection('truckowners')
                .doc(d.owner_id)
                .get();
              const od = ownerDoc.data();
              ownerName = od?.name || od?.full_name || od?.owner_name || 'Unknown Owner';
            } catch (_) {}
          }

          data.push({id: doc.id, ...d, ownerName});
        }
        setTrucks(data);
        setLoading(false);
      }, () => setLoading(false));

    return () => unsub();
  }, []);

  const handleToggleStatus = (truck: Truck) => {
    const newStatus = truck.status === 'inactive' ? 'active' : 'inactive';
    const label = newStatus === 'active' ? 'Activate' : 'Deactivate';
    Alert.alert(`${label} Truck`, `${label} truck ${truck.truck_number || truck.plate_number}?`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: label,
        onPress: async () => {
          try {
            await firestore().collection('trucks').doc(truck.id).update({status: newStatus});
          } catch (e: any) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const getStatusColor = (s?: string) =>
    s === 'active' ? COLORS.green : s === 'inactive' ? COLORS.red : COLORS.yellow;

  const filtered = filterActive === 'all'
    ? trucks
    : trucks.filter(t => (t.status || 'active') === filterActive);

  const renderItem = ({item}: {item: Truck}) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.truckIconWrap}>
          <Icon name="truck" size={22} color={COLORS.accent} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.truckNumber}>
            {item.truck_number || item.plate_number || 'No Plate'}
          </Text>
          <Text style={styles.truckType}>{item.truck_type || 'General'}</Text>
        </View>
        <View style={[styles.statusBadge, {borderColor: getStatusColor(item.status)}]}>
          <View style={[styles.statusDot, {backgroundColor: getStatusColor(item.status)}]} />
          <Text style={[styles.statusText, {color: getStatusColor(item.status)}]}>
            {item.status || 'active'}
          </Text>
        </View>
      </View>

      <View style={styles.detailRow}>
        {item.ownerName ? (
          <View style={styles.detail}>
            <Icon name="user" size={12} color={COLORS.textMuted} />
            <Text style={styles.detailText}>{item.ownerName}</Text>
          </View>
        ) : null}
        {item.capacity ? (
          <View style={styles.detail}>
            <Icon name="box" size={12} color={COLORS.textMuted} />
            <Text style={styles.detailText}>{item.capacity} ton</Text>
          </View>
        ) : null}
        {item.model ? (
          <View style={styles.detail}>
            <Icon name="tag" size={12} color={COLORS.textMuted} />
            <Text style={styles.detailText}>{item.model} {item.year || ''}</Text>
          </View>
        ) : null}
      </View>

      <TouchableOpacity
        style={[
          styles.toggleBtn,
          {
            borderColor: item.status === 'inactive' ? COLORS.green + '50' : COLORS.red + '50',
            backgroundColor: item.status === 'inactive' ? COLORS.green + '15' : COLORS.red + '15',
          },
        ]}
        onPress={() => handleToggleStatus(item)}>
        <Icon
          name={item.status === 'inactive' ? 'check-circle' : 'x-circle'}
          size={13}
          color={item.status === 'inactive' ? COLORS.green : COLORS.red}
        />
        <Text
          style={[
            styles.toggleText,
            {color: item.status === 'inactive' ? COLORS.green : COLORS.red},
          ]}>
          {item.status === 'inactive' ? 'Activate' : 'Deactivate'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient colors={[COLORS.bg, '#0B162C', '#0D1B35']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      <Animated.View style={[styles.header, {opacity: fadeAnim, paddingTop: insets.top + 14}]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Trucks</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{filtered.length}</Text>
        </View>
      </Animated.View>

      {/* Filter chips */}
      <Animated.View style={[styles.filterRow, {opacity: fadeAnim}]}>
        {(['all', 'active', 'inactive'] as const).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, filterActive === f && styles.chipActive]}
            onPress={() => setFilterActive(f)}>
            <Text style={[styles.chipText, filterActive === f && styles.chipTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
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
              <Text style={styles.emptyText}>No trucks found</Text>
            </View>
          }
        />
      )}
    </LinearGradient>
  );
};

export default AdminTrucks;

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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  chipActive: {backgroundColor: COLORS.accent + '25', borderColor: COLORS.accent},
  chipText: {color: COLORS.textSecondary, fontSize: 13},
  chipTextActive: {color: COLORS.accent, fontWeight: '600'},
  list: {padding: 16, paddingBottom: 40, gap: 12},
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: {flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12},
  truckIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  cardInfo: {flex: 1},
  truckNumber: {fontSize: 15, fontWeight: '700', color: COLORS.textPrimary},
  truckType: {fontSize: 12, color: COLORS.textMuted, marginTop: 2},
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusDot: {width: 7, height: 7, borderRadius: 4},
  statusText: {fontSize: 12, fontWeight: '600'},
  detailRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 12},
  detail: {flexDirection: 'row', alignItems: 'center', gap: 5},
  detailText: {color: COLORS.textSecondary, fontSize: 12},
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  toggleText: {fontSize: 13, fontWeight: '600'},
  empty: {alignItems: 'center', paddingTop: 80, gap: 12},
  emptyText: {color: COLORS.textMuted, fontSize: 16},
});


