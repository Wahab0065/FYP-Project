// Notifications Screen — shared across all 3 roles, Firebase real-time
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,

  StatusBar,
  Animated,
  StyleSheet,
  Platform,
} from 'react-native';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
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

interface Notif {
  id: string;
  title: string;
  body: string;
  type: string;
  read: boolean;
  createdAt: Date | null;
}

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const timeAgo = (d: Date | null): string => {
  if (!d) return '';
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

const typeIcon = (type: string): { icon: string; color: string } => {
  switch (type) {
    case 'offer': return { icon: 'document-text-outline', color: C.yellow };
    case 'trip': return { icon: 'car-outline', color: C.green };
    case 'booking': return { icon: 'clipboard-outline', color: C.accent };
    case 'payment': return { icon: 'cash-outline', color: C.green };
    case 'alert': return { icon: 'alert-circle-outline', color: C.red };
    default: return { icon: 'notifications-outline', color: C.accent };
  }
};

// ─── Notification Item ────────────────────────────────────────────────────
const NotifItem: React.FC<{ notif: Notif; index: number; onPress: () => void }> = ({ notif, index, onPress }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 320, delay: Math.min(index, 10) * 45, useNativeDriver: true }).start();
  }, []);

  const { icon, color } = typeIcon(notif.type);

  return (
    <Animated.View style={{ opacity: anim }}>
      <TouchableOpacity
        style={[styles.notifCard, !notif.read && styles.notifUnread]}
        onPress={onPress}
        activeOpacity={0.85}
      >
        {!notif.read && <View style={[styles.unreadDot, { backgroundColor: color }]} />}

        <View style={[styles.iconWrap, { backgroundColor: `${color}1A` }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>

        <View style={styles.notifContent}>
          <Text style={styles.notifTitle} numberOfLines={1}>{notif.title}</Text>
          <Text style={styles.notifBody} numberOfLines={2}>{notif.body}</Text>
          {!!notif.createdAt && (
            <Text style={styles.notifTime}>{timeAgo(notif.createdAt)}</Text>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────
export default function Notifications() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    const uid = auth().currentUser?.uid;
    if (!uid) { setLoading(false); return; }

    // Real-time listener
    const unsub = firestore()
      .collection('notifications')
      .where('user_id', '==', uid)
      .orderBy('created_at', 'desc')
      .limit(50)
      .onSnapshot(snap => {
        const rows: Notif[] = snap.docs.map(doc => {
          const d = doc.data();
          return {
            id: doc.id,
            title: d.title || 'Notification',
            body: d.body || d.message || '',
            type: d.type || 'general',
            read: !!d.read,
            createdAt: toDate(d.created_at),
          };
        });
        setNotifs(rows);
        setUnreadCount(rows.filter(r => !r.read).length);
        setLoading(false);
      }, () => setLoading(false));

    return () => unsub();
  }, []);

  const markAllRead = async () => {
    const uid = auth().currentUser?.uid;
    if (!uid) return;
    const batch = firestore().batch();
    notifs.filter(n => !n.read).forEach(n => {
      batch.update(firestore().collection('notifications').doc(n.id), { read: true });
    });
    await batch.commit();
  };

  const markRead = async (notifId: string) => {
    await firestore().collection('notifications').doc(notifId).update({ read: true });
  };

  return (
    <View style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} translucent={false} />

      {/* Header */}
      <Animated.View style={[styles.headerWrap, { opacity: headerAnim }]}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={C.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Notifications</Text>
            {unreadCount > 0 && (
              <Text style={styles.headerSub}>{unreadCount} unread</Text>
            )}
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>
        <LinearGradient colors={[C.accent, C.neonGreen, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </Animated.View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={C.accent} size="large" />
        </View>
      ) : (
        <FlatList
          data={notifs}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="notifications-off-outline" size={52} color={C.textMuted} />
              <Text style={styles.emptyTitle}>No notifications yet</Text>
              <Text style={styles.emptySub}>Important updates will appear here</Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <NotifItem
              notif={item}
              index={index}
              onPress={() => markRead(item.id)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  headerWrap: { backgroundColor: C.bg, ...Platform.select({ android: { elevation: 8 } }) },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, minHeight: 60 },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: C.textPrimary },
  headerSub: { fontSize: 11, color: C.accent, marginTop: 1 },
  headerLine: { height: 2, width: '100%' },
  markAllBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  markAllText: { fontSize: 12, color: C.accent, fontWeight: '600' },

  list: { padding: 16, paddingBottom: 40 },

  notifCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 14, marginBottom: 10, position: 'relative' },
  notifUnread: { borderColor: `${C.accent}44`, backgroundColor: `${C.accent}08` },
  unreadDot: { width: 8, height: 8, borderRadius: 4, position: 'absolute', top: 14, right: 14 },
  iconWrap: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 14, fontWeight: '700', color: C.textPrimary, marginBottom: 3 },
  notifBody: { fontSize: 13, color: C.textSecondary, lineHeight: 18 },
  notifTime: { fontSize: 11, color: C.textMuted, marginTop: 5 },

  empty: { alignItems: 'center', paddingVertical: 80 },
  emptyTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700', marginTop: 14 },
  emptySub: { color: C.textMuted, fontSize: 12, marginTop: 6 },
});
