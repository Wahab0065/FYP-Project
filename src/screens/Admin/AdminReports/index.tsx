import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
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

interface ReportStats {
  totalRevenue: number;
  totalTrips: number;
  completedTrips: number;
  cancelledTrips: number;
  activeTrips: number;
  totalBookings: number;
  activeBookings: number;
  totalDrivers: number;
  totalOwners: number;
  totalCompanies: number;
  topOwners: {name: string; trips: number}[];
  monthlyRevenue: {month: string; amount: number}[];
}

const AdminReports = ({navigation}: any) => {
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<ReportStats | null>(null);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {toValue: 1, duration: 600, useNativeDriver: true}),
      Animated.spring(translateY, {toValue: 0, friction: 7, useNativeDriver: true}),
    ]).start();
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [tripsSnap, bookingsSnap, driversSnap, ownersSnap, companiesSnap] = await Promise.all([
        firestore().collection('trips').get(),
        firestore().collection('bookings').get(),
        firestore().collection('drivers').get(),
        firestore().collection('truckowners').get(),
        firestore().collection('companyOwners').get(),
      ]);

      let totalRevenue = 0;
      let completedTrips = 0;
      let cancelledTrips = 0;
      let activeTrips = 0;
      const ownerTripCount: Record<string, {name: string; count: number}> = {};
      const monthlyMap: Record<string, number> = {};

      for (const doc of tripsSnap.docs) {
        const d = doc.data();
        const pay = d.payment || d.total_payment || 0;
        if (d.status === 'completed') {
          completedTrips++;
          totalRevenue += pay;
        } else if (d.status === 'cancelled') {
          cancelledTrips++;
        } else {
          activeTrips++;
        }

        const ownId = d.truckOwnerId || d.ownerId;
        if (ownId) {
          if (!ownerTripCount[ownId]) {
            const ownerDoc = await firestore().collection('truckowners').doc(ownId).get();
            const od = ownerDoc.data();
            ownerTripCount[ownId] = {name: od?.name || od?.full_name || 'Unknown', count: 0};
          }
          ownerTripCount[ownId].count++;
        }

        // Monthly revenue
        let dateVal = d.created_at || d.updatedAt;
        if (dateVal && d.status === 'completed') {
          let date: Date;
          if (dateVal.toDate) date = dateVal.toDate();
          else if (dateVal.seconds) date = new Date(dateVal.seconds * 1000);
          else date = new Date(dateVal);
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          monthlyMap[key] = (monthlyMap[key] || 0) + pay;
        }
      }

      let activeBookings = 0;
      for (const doc of bookingsSnap.docs) {
        const d = doc.data();
        if (d.status === 'active' || d.status === 'pending') activeBookings++;
      }

      const topOwners = Object.values(ownerTripCount)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map(o => ({name: o.name, trips: o.count}));

      const monthlyRevenue = Object.entries(monthlyMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([month, amount]) => ({month, amount}));

      setStats({
        totalRevenue,
        totalTrips: tripsSnap.size,
        completedTrips,
        cancelledTrips,
        activeTrips,
        totalBookings: bookingsSnap.size,
        activeBookings,
        totalDrivers: driversSnap.size,
        totalOwners: ownersSnap.size,
        totalCompanies: companiesSnap.size,
        topOwners,
        monthlyRevenue,
      });
    } catch (e: any) {
      console.log('Reports error:', e.message);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({
    icon,
    label,
    value,
    color,
    sub,
  }: {
    icon: string;
    label: string;
    value: string | number;
    color: string;
    sub?: string;
  }) => (
    <View style={[styles.statCard, {borderLeftColor: color}]}>
      <View style={[styles.statIcon, {backgroundColor: color + '20'}]}>
        <Icon name={icon as any} size={18} color={color} />
      </View>
      <View style={styles.statInfo}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
        {sub && <Text style={styles.statSub}>{sub}</Text>}
      </View>
    </View>
  );

  const maxRevenue = stats?.monthlyRevenue?.reduce((m, r) => Math.max(m, r.amount), 1) || 1;

  return (
    <LinearGradient colors={[COLORS.bg, '#0B162C', '#0D1B35']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      <Animated.View style={[styles.header, {opacity: fadeAnim, paddingTop: insets.top + 14}]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reports & Analytics</Text>
      </Animated.View>

      {loading ? (
        <ActivityIndicator color={COLORS.accent} size="large" style={{marginTop: 60}} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}>

          {/* Revenue */}
          <View style={styles.revenueCard}>
            <LinearGradient
              colors={[COLORS.accent + '30', COLORS.accent + '10']}
              style={styles.revGradient}>
              <Icon name="dollar-sign" size={28} color={COLORS.accent} />
              <Text style={styles.revAmount}>PKR {stats?.totalRevenue?.toLocaleString()}</Text>
              <Text style={styles.revLabel}>Total Revenue (Completed Trips)</Text>
            </LinearGradient>
          </View>

          {/* Trip Stats */}
          <Text style={styles.sectionTitle}>Trip Statistics</Text>
          <View style={styles.statsGrid}>
            <StatCard icon="truck" label="Total Trips" value={stats?.totalTrips || 0} color={COLORS.accent} />
            <StatCard icon="check-circle" label="Completed" value={stats?.completedTrips || 0} color={COLORS.green} />
            <StatCard icon="clock" label="Active" value={stats?.activeTrips || 0} color={COLORS.blue} />
            <StatCard icon="x-circle" label="Cancelled" value={stats?.cancelledTrips || 0} color={COLORS.red} />
          </View>

          {/* Booking Stats */}
          <Text style={styles.sectionTitle}>Booking Statistics</Text>
          <View style={styles.statsGrid}>
            <StatCard icon="file-text" label="Total Bookings" value={stats?.totalBookings || 0} color={COLORS.yellow} />
            <StatCard icon="activity" label="Active Bookings" value={stats?.activeBookings || 0} color={COLORS.green} />
          </View>

          {/* User Stats */}
          <Text style={styles.sectionTitle}>User Statistics</Text>
          <View style={styles.statsGrid}>
            <StatCard icon="users" label="Drivers" value={stats?.totalDrivers || 0} color={COLORS.blue} />
            <StatCard icon="user-check" label="Truck Owners" value={stats?.totalOwners || 0} color={COLORS.accent} />
            <StatCard icon="briefcase" label="Companies" value={stats?.totalCompanies || 0} color={COLORS.green} />
          </View>

          {/* Monthly Revenue Chart */}
          {stats?.monthlyRevenue && stats.monthlyRevenue.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Monthly Revenue</Text>
              <View style={styles.chartCard}>
                {stats.monthlyRevenue.map((m, i) => (
                  <View key={i} style={styles.barRow}>
                    <Text style={styles.barLabel}>{m.month}</Text>
                    <View style={styles.barTrack}>
                      <LinearGradient
                        colors={[COLORS.accent, '#00E5A0']}
                        start={{x: 0, y: 0}}
                        end={{x: 1, y: 0}}
                        style={[
                          styles.barFill,
                          {width: `${Math.max(4, (m.amount / maxRevenue) * 100)}%`},
                        ]}
                      />
                    </View>
                    <Text style={styles.barValue}>PKR {m.amount.toLocaleString()}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Top Truck Owners */}
          {stats?.topOwners && stats.topOwners.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Top Truck Owners</Text>
              <View style={styles.topCard}>
                {stats.topOwners.map((o, i) => (
                  <View key={i} style={styles.topRow}>
                    <View style={styles.rankCircle}>
                      <Text style={styles.rankText}>#{i + 1}</Text>
                    </View>
                    <Text style={styles.ownerName} numberOfLines={1}>{o.name}</Text>
                    <View style={styles.tripsBadge}>
                      <Icon name="truck" size={11} color={COLORS.accent} />
                      <Text style={styles.tripsCount}>{o.trips} trips</Text>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      )}
    </LinearGradient>
  );
};

export default AdminReports;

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
  scroll: {padding: 16, paddingBottom: 50},
  revenueCard: {borderRadius: 16, overflow: 'hidden', marginBottom: 20},
  revGradient: {padding: 24, alignItems: 'center', gap: 8, borderRadius: 16, borderWidth: 1, borderColor: COLORS.accent + '30'},
  revAmount: {fontSize: 28, fontWeight: '800', color: COLORS.textPrimary},
  revLabel: {fontSize: 13, color: COLORS.textSecondary},
  sectionTitle: {fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12, marginTop: 4},
  statsGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20},
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 3,
  },
  statIcon: {width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center'},
  statInfo: {flex: 1},
  statValue: {fontSize: 20, fontWeight: '700', color: COLORS.textPrimary},
  statLabel: {fontSize: 11, color: COLORS.textMuted, marginTop: 2},
  statSub: {fontSize: 11, color: COLORS.textSecondary, marginTop: 2},
  chartCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    marginBottom: 20,
  },
  barRow: {flexDirection: 'row', alignItems: 'center', gap: 10},
  barLabel: {color: COLORS.textMuted, fontSize: 11, width: 60},
  barTrack: {flex: 1, height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden'},
  barFill: {height: 8, borderRadius: 4},
  barValue: {color: COLORS.textSecondary, fontSize: 10, width: 80, textAlign: 'right'},
  topCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    marginBottom: 20,
  },
  topRow: {flexDirection: 'row', alignItems: 'center', gap: 12},
  rankCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.accent + '25',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent + '50',
  },
  rankText: {color: COLORS.accent, fontSize: 11, fontWeight: '700'},
  ownerName: {flex: 1, color: COLORS.textPrimary, fontSize: 14},
  tripsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent + '20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  tripsCount: {color: COLORS.accent, fontSize: 12, fontWeight: '600'},
});


