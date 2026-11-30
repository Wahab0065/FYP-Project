// Admin Dashboard â€” Full Firebase STMS Admin Panel
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, StatusBar,
  Animated, StyleSheet, Platform, Alert, RefreshControl,
} from 'react-native';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const C = {
  bg: '#0D1B35', surface: '#112040', card: 'rgba(255,255,255,0.03)',
  border: 'rgba(77,217,255,0.20)', textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0', textMuted: '#4A6B84',
  purple: '#4DD9FF', purpleLight: '#00E5A0', purpleDark: '#3B82F6',
  accent: '#4DD9FF', green: '#00E5A0', yellow: '#FBBF24',
  red: '#EF4444', orange: '#F97316',
};

interface Stats {
  totalUsers: number;
  drivers: number;
  truckOwners: number;
  companyOwners: number;
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  totalTrips: number;
  activeTrips: number;
  revenue: number;
}

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

// â”€â”€â”€ Stat Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const StatCard: React.FC<{
  icon: string; value: number | string; label: string;
  color: string; index: number; wide?: boolean;
}> = ({ icon, value, label, color, index, wide }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay: index * 70, tension: 55, friction: 8, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[wide ? s.wideWrap : s.statWrap, { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
      <LinearGradient colors={[`${color}22`, `${color}08`]} style={[s.statCard, { borderColor: `${color}44` }]}>
        <View style={[s.statIcon, { backgroundColor: `${color}22` }]}>
          <MaterialCommunityIcons name={icon} size={22} color={color} />
        </View>
        <Text style={[s.statVal, { color }]} numberOfLines={1} adjustsFontSizeToFit>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </Text>
        <Text style={s.statLabel}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
};

// â”€â”€â”€ Quick Action â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const QuickAction: React.FC<{ icon: string; label: string; color: string; onPress: () => void }> = ({ icon, label, color, onPress }) => (
  <TouchableOpacity style={s.qaWrap} onPress={onPress} activeOpacity={0.8}>
    <LinearGradient colors={[`${color}22`, `${color}08`]} style={[s.qaCard, { borderColor: `${color}44` }]}>
      <MaterialCommunityIcons name={icon} size={26} color={color} />
      <Text style={[s.qaLabel, { color }]}>{label}</Text>
    </LinearGradient>
  </TouchableOpacity>
);

// â”€â”€â”€ Main Dashboard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export default function AdminDashboard() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, drivers: 0, truckOwners: 0, companyOwners: 0, totalBookings: 0, activeBookings: 0, completedBookings: 0, totalTrips: 0, activeTrips: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    setAdminEmail(auth().currentUser?.email || 'Admin');
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [driversSnap, ownersSnap, companySnap, bookingsSnap, tripsSnap] = await Promise.all([
        firestore().collection('drivers').get(),
        firestore().collection('truckowners').get(),
        firestore().collection('companyOwners').get(),
        firestore().collection('bookings').get(),
        firestore().collection('trips').get(),
      ]);

      const activeBookings = bookingsSnap.docs.filter(d => {
        const st = (d.data().status || '').toLowerCase();
        return !['completed', 'cancelled', 'canceled'].includes(st);
      }).length;

      const completedBookings = bookingsSnap.docs.filter(d =>
        ['completed', 'done'].includes((d.data().status || '').toLowerCase())
      ).length;

      const activeTrips = tripsSnap.docs.filter(d =>
        !['completed', 'done', 'cancelled', 'canceled'].includes((d.data().status || '').toLowerCase())
      ).length;

      const revenue = tripsSnap.docs
        .filter(d => ['completed', 'done'].includes((d.data().status || '').toLowerCase()))
        .reduce((sum, d) => sum + (d.data().confirmed_price || d.data().price || 0), 0);

      setStats({
        drivers: driversSnap.size,
        truckOwners: ownersSnap.size,
        companyOwners: companySnap.size,
        totalUsers: driversSnap.size + ownersSnap.size + companySnap.size,
        totalBookings: bookingsSnap.size,
        activeBookings,
        completedBookings,
        totalTrips: tripsSnap.size,
        activeTrips,
        revenue,
      });
    } catch (e) {
      console.error('Admin stats error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => { setRefreshing(true); fetchStats(); };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await auth().signOut();
            const parent = navigation.getParent?.();
            if (parent) {
              parent.reset({ index: 0, routes: [{ name: 'Login' }] });
            } else {
              navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
            }
          } catch (e) {
            Alert.alert('Error', 'Failed to logout');
          }
        },
      },
    ]);
  };

  if (loading) return (
    <View style={s.center}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <ActivityIndicator color={C.purple} size="large" />
      <Text style={s.loadTxt}>Loading admin panel...</Text>
    </View>
  );

  return (
    <View style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} translucent={false} />

      {/* Header */}
      <Animated.View style={[s.hdr, { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }] }]}>
        <View style={[s.hdrRow, { paddingTop: insets.top + 14 }]}>
          <View style={s.adminBadge}>
            <MaterialCommunityIcons name="shield-crown" size={16} color={C.purple} />
            <Text style={s.adminBadgeTxt}>ADMIN PORTAL</Text>
          </View>
          <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color={C.textMuted} />
          </TouchableOpacity>
        </View>
        <Text style={s.hdrTitle}>Control Center</Text>
        <Text style={s.hdrSub}>{adminEmail}</Text>
        <LinearGradient colors={[C.purple, C.purpleLight, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.hdrLine} />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.purple} />}
      >
        {/* Users Stats */}
        <Text style={s.secTitle}>ðŸ“Š USER STATISTICS</Text>
        <View style={s.statsGrid}>
          <StatCard icon="account-group" value={stats.totalUsers} label="Total Users" color={C.purple} index={0} wide />
          <StatCard icon="steering" value={stats.drivers} label="Drivers" color={C.accent} index={1} />
          <StatCard icon="truck" value={stats.truckOwners} label="Truck Owners" color={C.green} index={2} />
          <StatCard icon="office-building" value={stats.companyOwners} label="Companies" color={C.yellow} index={3} />
        </View>

        {/* Booking Stats */}
        <Text style={s.secTitle}>ðŸ“‹ BOOKING STATISTICS</Text>
        <View style={s.statsGrid}>
          <StatCard icon="clipboard-list" value={stats.totalBookings} label="Total Bookings" color={C.purple} index={4} />
          <StatCard icon="clock-outline" value={stats.activeBookings} label="Active" color={C.orange} index={5} />
          <StatCard icon="check-circle" value={stats.completedBookings} label="Completed" color={C.green} index={6} />
          <StatCard icon="truck-fast" value={stats.activeTrips} label="Active Trips" color={C.accent} index={7} />
        </View>

        {/* Revenue */}
        <Text style={s.secTitle}>ðŸ’° REVENUE</Text>
        <View style={s.statsGrid}>
          <StatCard icon="cash-multiple" value={`PKR ${(stats.revenue / 1000).toFixed(0)}K`} label="Total Revenue" color={C.green} index={8} wide />
          <StatCard icon="routes" value={stats.totalTrips} label="Total Trips" color={C.purple} index={9} />
          <StatCard icon="check-all" value={stats.completedBookings} label="Done Trips" color={C.accent} index={10} />
        </View>

        {/* Quick Actions */}
        <Text style={s.secTitle}>âš¡ QUICK ACTIONS</Text>
        <View style={s.qaGrid}>
          <QuickAction icon="account-multiple-outline" label="All Users" color={C.accent} onPress={() => navigation.navigate('AdminUsers')} />
          <QuickAction icon="clipboard-list-outline" label="Bookings" color={C.yellow} onPress={() => navigation.navigate('AdminBookings')} />
          <QuickAction icon="truck-outline" label="Trucks" color={C.green} onPress={() => navigation.navigate('AdminTrucks')} />
          <QuickAction icon="routes" label="Trips" color={C.purple} onPress={() => navigation.navigate('AdminTrips')} />
          <QuickAction icon="chart-bar" label="Reports" color={C.orange} onPress={() => navigation.navigate('AdminReports')} />
          <QuickAction icon="shield-account" label="Admins" color={C.red} onPress={() => navigation.navigate('AdminManage')} />
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  loadTxt: { color: C.textSecondary, marginTop: 10, fontSize: 13 },
  scroll: { padding: 16, paddingBottom: 50 },

  hdr: { backgroundColor: C.bg, ...Platform.select({ android: { elevation: 10 } }) },
  hdrRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 4 },
  adminBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: `${C.purple}22`, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: `${C.purple}44` },
  adminBadgeTxt: { color: C.purple, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  logoutBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  hdrTitle: { fontSize: 26, fontWeight: '900', color: C.textPrimary, paddingHorizontal: 16, marginTop: 6 },
  hdrSub: { fontSize: 12, color: C.textMuted, paddingHorizontal: 16, marginBottom: 10 },
  hdrLine: { height: 2, width: '100%' },

  secTitle: { fontSize: 11, fontWeight: '800', color: C.textMuted, letterSpacing: 1, marginTop: 20, marginBottom: 10 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  statWrap: { width: '50%', paddingHorizontal: 5, marginBottom: 10 },
  wideWrap: { width: '100%', paddingHorizontal: 5, marginBottom: 10 },
  statCard: { borderRadius: 16, borderWidth: 1, padding: 14 },
  statIcon: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statVal: { fontSize: 22, fontWeight: '900' },
  statLabel: { fontSize: 11, color: C.textSecondary, marginTop: 3 },

  qaGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  qaWrap: { width: '33.33%', paddingHorizontal: 5, marginBottom: 10 },
  qaCard: { borderRadius: 16, borderWidth: 1, padding: 14, alignItems: 'center', gap: 8 },
  qaLabel: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
});

