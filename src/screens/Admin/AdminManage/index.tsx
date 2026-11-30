import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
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
  inputBg: '#0B162C',
};

interface AdminUser {
  uid: string;
  email?: string;
  name?: string;
  role?: string;
  created_at?: any;
}

const AdminManage = ({navigation}: any) => {
  const insets = useSafeAreaInsets();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [addLoading, setAddLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [showForm, setShowForm] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const formAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {toValue: 1, duration: 600, useNativeDriver: true}).start();

    const unsub = firestore()
      .collection('admins')
      .onSnapshot(snap => {
        const data: AdminUser[] = snap.docs.map(d => ({
          uid: d.id,
          ...d.data(),
        }));
        setAdmins(data);
        setLoading(false);
      }, () => setLoading(false));

    return () => unsub();
  }, []);

  const toggleForm = () => {
    setShowForm(prev => !prev);
    Animated.timing(formAnim, {
      toValue: showForm ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const handleAddAdmin = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter an email address.');
      return;
    }
    setAddLoading(true);
    try {
      // Find user by email in all role collections
      let uid = '';
      const collections = ['drivers', 'truckowners', 'companyowners'];
      for (const col of collections) {
        const snap = await firestore()
          .collection(col)
          .where('email', '==', email.trim().toLowerCase())
          .limit(1)
          .get();
        if (!snap.empty) {
          uid = snap.docs[0].id;
          break;
        }
      }

      if (!uid) {
        // Check admins collection itself
        const adminSnap = await firestore()
          .collection('admins')
          .where('email', '==', email.trim().toLowerCase())
          .limit(1)
          .get();
        if (!adminSnap.empty) {
          Alert.alert('Info', 'This user is already an admin.');
          setAddLoading(false);
          return;
        }
        // Create a placeholder admin doc with email (uid will be set on first login)
        const ref = firestore().collection('admins').doc();
        await ref.set({
          email: email.trim().toLowerCase(),
          name: name.trim() || 'Admin',
          role: 'admin',
          uid: ref.id,
          created_at: firestore.FieldValue.serverTimestamp(),
          created_by: auth().currentUser?.uid || 'system',
        });
      } else {
        await firestore().collection('admins').doc(uid).set({
          uid,
          email: email.trim().toLowerCase(),
          name: name.trim() || 'Admin',
          role: 'admin',
          created_at: firestore.FieldValue.serverTimestamp(),
          created_by: auth().currentUser?.uid || 'system',
        });
      }

      Alert.alert('Success', `${email} has been granted admin access.`);
      setEmail('');
      setName('');
      setShowForm(false);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setAddLoading(false);
    }
  };

  const handleRemoveAdmin = (admin: AdminUser) => {
    const currentUid = auth().currentUser?.uid;
    if (admin.uid === currentUid) {
      Alert.alert('Error', 'You cannot remove yourself as admin.');
      return;
    }
    Alert.alert(
      'Remove Admin',
      `Remove admin access for ${admin.email || admin.name}?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await firestore().collection('admins').doc(admin.uid).delete();
              Alert.alert('Done', 'Admin access removed.');
            } catch (e: any) {
              Alert.alert('Error', e.message);
            }
          },
        },
      ],
    );
  };

  const toDate = (val: any): string => {
    if (!val) return 'N/A';
    try {
      if (val.toDate) return val.toDate().toLocaleDateString();
      if (val.seconds) return new Date(val.seconds * 1000).toLocaleDateString();
      return new Date(val).toLocaleDateString();
    } catch {return 'N/A';}
  };

  const renderItem = ({item}: {item: AdminUser}) => {
    const isCurrent = auth().currentUser?.uid === item.uid;
    return (
      <View style={styles.adminCard}>
        <View style={styles.adminAvatar}>
          <Text style={styles.avatarText}>
            {(item.name || item.email || 'A').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.adminInfo}>
          <Text style={styles.adminName}>{item.name || 'Admin'}</Text>
          <Text style={styles.adminEmail}>{item.email || 'No email'}</Text>
          <Text style={styles.adminDate}>Added: {toDate(item.created_at)}</Text>
        </View>
        <View style={styles.adminRight}>
          {isCurrent && (
            <View style={styles.youBadge}>
              <Text style={styles.youText}>You</Text>
            </View>
          )}
          {!isCurrent && (
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => handleRemoveAdmin(item)}>
              <Icon name="user-x" size={15} color={COLORS.red} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <LinearGradient colors={[COLORS.bg, '#0B162C', '#0D1B35']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        <Animated.View style={[styles.header, {opacity: fadeAnim, paddingTop: insets.top + 14}]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-left" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Admin Management</Text>
          <TouchableOpacity style={styles.addBtn} onPress={toggleForm}>
            <Icon name={showForm ? 'x' : 'user-plus'} size={18} color={COLORS.accent} />
          </TouchableOpacity>
        </Animated.View>

        {showForm && (
          <Animated.View style={[styles.formCard, {opacity: formAnim}]}>
            <Text style={styles.formTitle}>Grant Admin Access</Text>
            <View style={styles.inputGroup}>
              <Icon name="user" size={16} color={COLORS.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Admin Name"
                placeholderTextColor={COLORS.textMuted}
                value={name}
                onChangeText={setName}
              />
            </View>
            <View style={styles.inputGroup}>
              <Icon name="mail" size={16} color={COLORS.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="User Email Address"
                placeholderTextColor={COLORS.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <TouchableOpacity
              style={[styles.grantBtn, addLoading && {opacity: 0.6}]}
              onPress={handleAddAdmin}
              disabled={addLoading}>
              {addLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Icon name="user-check" size={16} color="#fff" />
                  <Text style={styles.grantText}>Grant Admin Access</Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>
        )}

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Current Admins</Text>
          <View style={styles.countChip}>
            <Text style={styles.countText}>{admins.length}</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={COLORS.accent} size="large" style={{marginTop: 40}} />
        ) : (
          <FlatList
            data={admins}
            keyExtractor={i => i.uid}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Icon name="users" size={48} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>No admins found</Text>
                <Text style={styles.emptySub}>Tap the + button to add an admin</Text>
              </View>
            }
          />
        )}
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

export default AdminManage;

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
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent + '50',
  },
  formCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.accent + '30',
    gap: 12,
  },
  formTitle: {fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4},
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
  },
  inputIcon: {marginRight: 8},
  input: {flex: 1, color: COLORS.textPrimary, fontSize: 14, paddingVertical: 12},
  grantBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 4,
  },
  grantText: {color: '#fff', fontSize: 14, fontWeight: '700'},
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 10,
  },
  listTitle: {fontSize: 15, fontWeight: '700', color: COLORS.textPrimary},
  countChip: {
    backgroundColor: COLORS.accent + '20',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  countText: {color: COLORS.accent, fontSize: 12, fontWeight: '600'},
  list: {paddingHorizontal: 16, paddingBottom: 40, gap: 10},
  adminCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  adminAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.accent + '30',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent + '50',
  },
  avatarText: {color: COLORS.accent, fontSize: 18, fontWeight: '700'},
  adminInfo: {flex: 1},
  adminName: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  adminEmail: {fontSize: 12, color: COLORS.textSecondary, marginTop: 2},
  adminDate: {fontSize: 11, color: COLORS.textMuted, marginTop: 2},
  adminRight: {alignItems: 'center', gap: 8},
  youBadge: {
    backgroundColor: COLORS.green + '20',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.green + '40',
  },
  youText: {color: COLORS.green, fontSize: 11, fontWeight: '600'},
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.red + '15',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.red + '40',
  },
  empty: {alignItems: 'center', paddingTop: 60, gap: 10},
  emptyText: {color: COLORS.textMuted, fontSize: 16, fontWeight: '600'},
  emptySub: {color: COLORS.textMuted, fontSize: 13},
});


