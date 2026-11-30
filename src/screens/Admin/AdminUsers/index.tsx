// Admin Users Screen â€” Manage all 3 user types with Firebase
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  ActivityIndicator, StatusBar, Animated,
  StyleSheet, Platform, Alert,
} from 'react-native';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

const C = {
  bg: '#0D1B35', surface: '#112040', card: 'rgba(255,255,255,0.03)',
  border: 'rgba(77,217,255,0.20)', textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0', textMuted: '#4A6B84',
  purple: '#4DD9FF', accent: '#4DD9FF', green: '#00E5A0',
  yellow: '#FBBF24', red: '#EF4444',
};

type RoleTab = 'all' | 'drivers' | 'truckowners' | 'companyowners';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  createdAt: Date | null;
}

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const roleColor = (role: string) => {
  if (role === 'Driver') return C.accent;
  if (role === 'Truck Owner') return C.green;
  if (role === 'Company') return C.yellow;
  return C.purple;
};

const UserCard: React.FC<{ user: User; index: number; onBlock: () => void; onView: () => void }> = ({ user, index, onBlock, onView }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 300, delay: Math.min(index, 10) * 40, useNativeDriver: true }).start();
  }, []);

  const color = roleColor(user.role);
  const isBlocked = user.status === 'blocked';

  return (
    <Animated.View style={{ opacity: anim }}>
      <View style={[s.card, isBlocked && s.cardBlocked]}>
        <LinearGradient colors={[`${color}0A`, 'transparent']} style={s.cardGlow} />

        <View style={s.cardLeft}>
          <LinearGradient colors={[color, `${color}99`]} style={s.avatar}>
            <Text style={s.avatarTxt}>{(user.name || '?')[0].toUpperCase()}</Text>
          </LinearGradient>
          <View style={{ flex: 1, paddingLeft: 12 }}>
            <Text style={s.userName}>{user.name || 'Unknown'}</Text>
            <Text style={s.userEmail}>{user.email || 'â€”'}</Text>
            <View style={[s.rolePill, { backgroundColor: `${color}1A`, borderColor: `${color}44` }]}>
              <Text style={[s.roleText, { color }]}>{user.role}</Text>
            </View>
          </View>
        </View>

        <View style={s.cardActions}>
          <TouchableOpacity style={s.iconBtn} onPress={onView}>
            <Ionicons name="eye-outline" size={18} color={C.accent} />
          </TouchableOpacity>
          <TouchableOpacity style={[s.iconBtn, s.blockBtn]} onPress={onBlock}>
            <Ionicons name={isBlocked ? 'lock-open-outline' : 'ban-outline'} size={18} color={isBlocked ? C.green : C.red} />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

export default function AdminUsers() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<RoleTab>('all');

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const [dSnap, oSnap, cSnap] = await Promise.all([
        firestore().collection('drivers').get(),
        firestore().collection('truckowners').get(),
        firestore().collection('companyOwners').get(),
      ]);

      const makeList = (snap: any, role: string): User[] =>
        snap.docs.map((d: any) => ({
          id: d.id,
          name: d.data().name || d.data().fullName || '',
          email: d.data().email || '',
          phone: d.data().phone || '',
          role,
          status: d.data().status || 'active',
          createdAt: toDate(d.data().created_at),
        }));

      setUsers([
        ...makeList(dSnap, 'Driver'),
        ...makeList(oSnap, 'Truck Owner'),
        ...makeList(cSnap, 'Company'),
      ]);
    } catch (e) {
      console.error('AdminUsers error:', e);
    } finally { setLoading(false); }
  };

  const toggleBlock = async (user: User) => {
    const newStatus = user.status === 'blocked' ? 'active' : 'blocked';
    const col = user.role === 'Driver' ? 'drivers' : user.role === 'Truck Owner' ? 'truckowners' : 'companyowners';
    Alert.alert(
      newStatus === 'blocked' ? 'Block User' : 'Unblock User',
      `Are you sure you want to ${newStatus === 'blocked' ? 'block' : 'unblock'} ${user.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: newStatus === 'blocked' ? 'Block' : 'Unblock',
          style: newStatus === 'blocked' ? 'destructive' : 'default',
          onPress: async () => {
            await firestore().collection(col).doc(user.id).update({ status: newStatus });
            fetchUsers();
          },
        },
      ]
    );
  };

  const colForRole = (role: string) =>
    role === 'Driver' ? 'drivers' : role === 'Truck Owner' ? 'truckowners' : 'companyowners';

  const shown = users.filter(u => {
    if (tab === 'drivers' && u.role !== 'Driver') return false;
    if (tab === 'truckowners' && u.role !== 'Truck Owner') return false;
    if (tab === 'companyowners' && u.role !== 'Company') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <View style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} translucent={false} />
      <View style={[s.hdr, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={C.textPrimary} />
        </TouchableOpacity>
        <Text style={s.hdrTitle}>Manage Users</Text>
        <View style={{ width: 42 }} />
      </View>
      <LinearGradient colors={[C.purple, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.hdrLine} />

      {/* Search */}
      <View style={s.searchWrap}>
        <Ionicons name="search-outline" size={18} color={C.textMuted} />
        <TextInput style={s.searchInput} placeholder="Search by name or email..." placeholderTextColor={C.textMuted} value={search} onChangeText={setSearch} autoCapitalize="none" />
        {!!search && <TouchableOpacity onPress={() => setSearch('')}><Ionicons name="close-circle" size={18} color={C.textMuted} /></TouchableOpacity>}
      </View>

      {/* Tabs */}
      <View style={s.tabs}>
        {([['all', 'All'], ['drivers', 'Drivers'], ['truckowners', 'Owners'], ['companyowners', 'Companies']] as [RoleTab, string][]).map(([id, label]) => (
          <TouchableOpacity key={id} style={[s.tab, tab === id && s.tabActive]} onPress={() => setTab(id)}>
            <Text style={[s.tabTxt, tab === id && s.tabTxtActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={s.center}><ActivityIndicator color={C.purple} size="large" /></View>
      ) : (
        <FlatList
          data={shown}
          keyExtractor={i => i.id}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<View style={s.empty}><Text style={s.emptyTxt}>No users found</Text></View>}
          renderItem={({ item, index }) => (
            <UserCard
              user={item}
              index={index}
              onBlock={() => toggleBlock(item)}
              onView={() => Alert.alert(item.name, `Role: ${item.role}\nEmail: ${item.email}\nPhone: ${item.phone || 'â€”'}\nStatus: ${item.status}`)}
            />
          )}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  hdr: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10 },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  hdrTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: C.textPrimary, textAlign: 'center' },
  hdrLine: { height: 2, width: '100%', marginBottom: 8 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 8, backgroundColor: C.surface, borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: C.border, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, color: C.textPrimary, paddingVertical: 11 },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 10, gap: 6 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, alignItems: 'center' },
  tabActive: { backgroundColor: `${C.purple}22`, borderColor: C.purple },
  tabTxt: { fontSize: 11, fontWeight: '700', color: C.textMuted },
  tabTxtActive: { color: C.purple },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 12, marginBottom: 10, overflow: 'hidden' },
  cardBlocked: { opacity: 0.55 },
  cardGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 50 },
  cardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  avatarTxt: { fontSize: 18, fontWeight: '900', color: '#fff' },
  userName: { fontSize: 14, fontWeight: '700', color: C.textPrimary },
  userEmail: { fontSize: 11, color: C.textMuted, marginBottom: 4 },
  rolePill: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 7, borderWidth: 1 },
  roleText: { fontSize: 10, fontWeight: '700' },
  cardActions: { flexDirection: 'row', gap: 6 },
  iconBtn: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.border },
  blockBtn: {},
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTxt: { color: C.textMuted, fontSize: 14 },
});

