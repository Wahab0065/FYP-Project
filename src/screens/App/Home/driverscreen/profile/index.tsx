// DriverProfile/index.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C }from './styles';

const OWNERS_COL = 'truckowners';

type Lang = 'en' | 'ur';

const translations = {
  en: {
    driverProfile: 'Driver Profile',
    myProfile: 'My Profile',
    contactInfo: 'Contact Information',
    driverDetails: 'Driver Details',
    statistics: 'Statistics',
    licenseNumber: 'License Number',
    experience: 'Experience',
    city: 'City',
    owner: 'Owner',
    totalTrips: 'Total Trips',
    completedTrips: 'Completed Trips',
    noInfo: 'No information available',
    notProvided: 'Not provided',
    notAssigned: 'Not Assigned',
    sendRequest: 'Send Request to Join',
    back: 'Go Back',
    profileNotFound: 'Driver profile not found',
    editProfile: 'Edit Profile',
    notificationSettings: 'Notification Settings',
    changePassword: 'Change Password',
    logout: 'Logout',
  },
  ur: {
    driverProfile: 'ڈرائیور پروفائل',
    myProfile: 'میرا پروفائل',
    contactInfo: 'رابطہ کی معلومات',
    driverDetails: 'ڈرائیور کی تفصیلات',
    statistics: 'اعداد و شمار',
    licenseNumber: 'لائسنس نمبر',
    experience: 'تجربہ',
    city: 'شہر',
    owner: 'مالک',
    totalTrips: 'کل ٹرپس',
    completedTrips: 'مکمل شدہ ٹرپس',
    noInfo: 'کوئی معلومات دستیاب نہیں',
    notProvided: 'فراہم نہیں کیا',
    notAssigned: 'مقرر نہیں',
    sendRequest: 'شامل ہونے کی درخواست بھیجیں',
    back: 'واپس جائیں',
    profileNotFound: 'ڈرائیور کا پروفائل نہیں ملا',
    editProfile: 'پروفائل میں ترمیم کریں',
    notificationSettings: 'اطلاعات کی ترتیبات',
    changePassword: 'پاس ورڈ تبدیل کریں',
    logout: 'لاگ آؤٹ',
  },
};

interface DriverRef {
  col: string;
  id: string;
  data: any;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const statusInfo = (status: string) => {
  switch (status) {
    case 'available':
      return { label: 'Available', color: C.green };
    case 'on-trip':
      return { label: 'On Trip', color: C.orange };
    case 'off-duty':
      return { label: 'Off Duty', color: C.textMuted };
    default:
      return { label: 'Pending', color: C.star };
  }
};

const InfoRow: React.FC<{ icon: string; label: string; value: string; color?: string }> = ({
  icon, label, value, color = C.neonGreen,
}) => (
  <View style={styles.infoRow}>
    <View style={[styles.infoIconWrap, { backgroundColor: `${color}1A` }]}>
      <Ionicons name={icon} size={16} color={color} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const DriverProfile: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const paramDriverId: string | undefined = route.params?.driverId || route.params?.id;
  const uid = auth().currentUser?.uid || '';

  const isOwnProfile = !paramDriverId || paramDriverId === uid;
  const profileUserId = paramDriverId || uid;

  const [driver, setDriver] = useState<DriverRef | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({ totalTrips: 0, completedTrips: 0, avgRating: 0 });
  const [lang, setLang] = useState<Lang>('en');
  const [viewerIsOwner, setViewerIsOwner] = useState(false);
  const [sendingRequest, setSendingRequest] = useState(false);

  // Edit profile
  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', phone: '', city: '' });

  // Change password
  const [showPwd, setShowPwd] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current: '', next: '', confirm: '' });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [showPwdText, setShowPwdText] = useState(false);

  const t = translations[lang];
  const loadSeq = useRef(0);

  // ── Who is looking? (a truck owner can send a hiring request) ──
  useEffect(() => {
    if (!uid || isOwnProfile) return;
    firestore()
      .collection(OWNERS_COL)
      .doc(uid)
      .get()
      .then((d: any) => setViewerIsOwner(docExists(d)))
      .catch(() => {});
  }, [uid, isOwnProfile]);

  // ── Load the driver profile + stats ──
  useEffect(() => {
    if (!profileUserId) {
      setLoading(false);
      setError(translations.en.profileNotFound);
      return;
    }

    const mySeq = ++loadSeq.current;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        let found: DriverRef | null = null;
        for (const col of ['drivers', 'users']) {
          const d: any = await firestore().collection(col).doc(profileUserId).get();
          if (docExists(d)) {
            found = { col, id: d.id, data: d.data() || {} };
            break;
          }
        }
        if (!found) {
          const q = await firestore().collection('drivers').where('uid', '==', profileUserId).limit(1).get();
          if (!q.empty) found = { col: 'drivers', id: q.docs[0].id, data: q.docs[0].data() || {} };
        }

        if (mySeq !== loadSeq.current) return;
        if (!found) {
          setError(translations.en.profileNotFound);
          return;
        }
        if (found.col === 'users' && found.data.role && found.data.role !== 'driver') {
          setError('This user is not a driver');
          return;
        }

        setDriver(found);
        if (found.data.app_language === 'ur' || found.data.app_language === 'en') {
          setLang(found.data.app_language);
        }
        setEditForm({
          name: found.data.name || found.data.fullName || '',
          phone: found.data.phone || found.data.phoneNumber || found.data.phone_number || '',
          city: found.data.currentCity || found.data.city || '',
        });

        // Trips of this driver (driver_id / driverId, by doc id and uid)
        const ids = Array.from(new Set([profileUserId, found.id, found.data.uid].filter(Boolean).map(String))).slice(0, 10);
        const [a, b] = await Promise.all([
          firestore().collection('trips').where('driver_id', 'in', ids).get(),
          firestore().collection('trips').where('driverId', 'in', ids).get(),
        ]);
        const map = new Map<string, any>();
        [...a.docs, ...b.docs].forEach(d => map.set(d.id, d.data() || {}));
        const trips = Array.from(map.values());

        const rated = trips.map(x => Number(x.rating ?? x.owner_rating ?? x.ownerRating) || 0).filter(r => r > 0);
        if (mySeq !== loadSeq.current) return;
        setStats({
          totalTrips: trips.length,
          completedTrips: trips.filter(x => x.status === 'completed' || x.status === 'rated').length,
          avgRating: rated.length
            ? rated.reduce((s, r) => s + r, 0) / rated.length
            : Number(found.data.averageRating) || 0,
        });
      } catch (e) {
        console.error('Error loading driver profile:', e);
        if (mySeq === loadSeq.current) setError('Failed to load driver profile');
      } finally {
        if (mySeq === loadSeq.current) setLoading(false);
      }
    })();
  }, [profileUserId]);

  const changeLanguage = (l: Lang) => {
    setLang(l);
    if (isOwnProfile && driver) {
      firestore().collection(driver.col).doc(driver.id).update({ app_language: l }).catch(() => {});
    }
  };

  const toggleAvailability = async () => {
    if (!isOwnProfile || !driver) return;
    const cur = (driver.data.status || '').toLowerCase();
    if (cur === 'on-trip' || cur === 'on_trip') {
      Alert.alert('On Trip', 'You cannot change availability while on an active trip.');
      return;
    }
    const next = cur === 'available' ? 'off-duty' : 'available';
    try {
      await firestore().collection(driver.col).doc(driver.id).update({
        status: next,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      setDriver(prev => (prev ? { ...prev, data: { ...prev.data, status: next } } : prev));
    } catch (e) {
      Alert.alert('Error', 'Failed to update availability status');
    }
  };

  // ── Owner sends a hiring request ──
  const handleSendRequest = async () => {
    if (!driver || !uid) return;
    setSendingRequest(true);
    try {
      const existing = await firestore()
        .collection('driver_hiring_requests')
        .where('driverId', '==', profileUserId)
        .where('ownerId', '==', uid)
        .where('status', '==', 'pending')
        .get();
      if (!existing.empty) {
        Alert.alert('Already sent', 'You already have a pending request to this driver');
        return;
      }

      let ownerName = auth().currentUser?.displayName || 'Owner';
      try {
        const o: any = await firestore().collection(OWNERS_COL).doc(uid).get();
        const od = o.data() || {};
        ownerName = od.companyName || od.name || od.owner_name || ownerName;
      } catch {}

      const d = driver.data;
      await firestore().collection('driver_hiring_requests').add({
        driverId: profileUserId,
        driverName: d.name || d.fullName || '',
        driverPhone: d.phone || d.phoneNumber || d.phone_number || '',
        driverLicense: d.license_number || d.licenseNumber || '',
        driverExperience: d.experience ?? '',
        driverCurrentCity: d.currentCity || d.city || '',
        ownerId: uid,
        ownerName,
        status: 'pending',
        message: `${ownerName} wants to hire you as a driver.`,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      Alert.alert('Success', 'Request sent to driver successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('MyDrivers') },
      ]);
    } catch (e) {
      console.error('Error sending request:', e);
      Alert.alert('Error', 'Failed to send request');
    } finally {
      setSendingRequest(false);
    }
  };

  // ── Own profile actions ──
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await auth().signOut();
            navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
          } catch (e) {
            Alert.alert('Error', 'Failed to log out');
          }
        },
      },
    ]);
  };

  const handleUpdateProfile = async () => {
    if (!isOwnProfile || !driver) {
      Alert.alert('Error', "You cannot edit another driver's profile");
      return;
    }
    if (!editForm.name.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }
    setSaving(true);
    try {
      const update = {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        phoneNumber: editForm.phone.trim(),
        currentCity: editForm.city.trim(),
        city: editForm.city.trim(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };
      await firestore().collection(driver.col).doc(driver.id).update(update);

      setDriver(prev =>
        prev ? { ...prev, data: { ...prev.data, name: update.name, phone: update.phone, phoneNumber: update.phone, currentCity: update.currentCity, city: update.city } } : prev,
      );
      setShowEdit(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (e) {
      console.error('Error updating profile:', e);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const closePwd = () => {
    setShowPwd(false);
    setPwdForm({ current: '', next: '', confirm: '' });
    setShowPwdText(false);
  };

  const handleChangePassword = async () => {
    const user = auth().currentUser;
    if (!user || !user.email) {
      Alert.alert('Error', 'No logged in user found');
      return;
    }
    if (!pwdForm.current || !pwdForm.next || !pwdForm.confirm) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    if (pwdForm.next.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    if (pwdForm.next !== pwdForm.confirm) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (pwdForm.next === pwdForm.current) {
      Alert.alert('Error', 'New password must be different from the current one');
      return;
    }

    setPwdLoading(true);
    try {
      const credential = auth.EmailAuthProvider.credential(user.email, pwdForm.current);
      await user.reauthenticateWithCredential(credential);
      await user.updatePassword(pwdForm.next);
      closePwd();
      Alert.alert('Success', 'Password changed successfully!');
    } catch (e: any) {
      const code = e?.code || '';
      let msg = 'Failed to change password';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') msg = 'Current password is incorrect';
      else if (code === 'auth/weak-password') msg = 'New password is too weak';
      else if (code === 'auth/requires-recent-login') msg = 'Please logout and login again, then retry';
      else if (code === 'auth/too-many-requests') msg = 'Too many attempts. Try again later';
      Alert.alert('Error', msg);
    } finally {
      setPwdLoading(false);
    }
  };

  const menuItems = useMemo(
    () =>
      isOwnProfile
        ? [
            { icon: 'create-outline', label: t.editProfile, action: () => setShowEdit(true), colors: [C.neonBlue, C.accent] },
            { icon: 'notifications-outline', label: t.notificationSettings, action: () => navigation.navigate('Notifications'), colors: [C.accent, C.neonBlue] },
            { icon: 'lock-closed-outline', label: t.changePassword, action: () => setShowPwd(true), colors: [C.star, C.orange] },
            { icon: 'log-out-outline', label: t.logout, action: handleLogout, colors: [C.red, '#B91C1C'], danger: true },
          ]
        : [],
    [isOwnProfile, lang],
  );

  // ── Header ──
  const title = isOwnProfile ? t.myProfile : t.driverProfile;
  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <LinearGradient colors={[C.bg, C.surface]} style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <View style={styles.backBtnInner}>
            <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.headerSpacer} />
      </LinearGradient>
      <LinearGradient
        colors={[C.neonGreen, C.accent, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerLine}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.centerTitle}>Loading profile...</Text>
      </View>
    );
  }

  if (error || !driver) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {renderHeader()}
        <View style={styles.centerContainer}>
          <View style={styles.errorIcon}>
            <Ionicons name="alert-circle-outline" size={46} color={C.red} />
          </View>
          <Text style={styles.centerTitle}>Profile Not Found</Text>
          <Text style={styles.centerSub}>{error || t.profileNotFound}</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.goBack()}>
            <LinearGradient colors={[C.neonGreen, '#00B37E']} style={styles.primaryBtnGrad}>
              <Text style={styles.primaryBtnText}>{t.back}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const d = driver.data;
  const name = d.name || d.fullName || 'Driver';
  const si = statusInfo(d.status);
  const phone = d.phone || d.phoneNumber || d.phone_number || t.notProvided;

  return (
    <View style={[styles.container, { direction: lang === 'ur' ? 'rtl' : 'ltr' } as any]}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      {renderHeader()}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Language */}
        <View style={styles.langRow}>
          <View style={styles.langBox}>
            <TouchableOpacity
              style={[styles.langBtn, lang === 'en' && styles.langBtnActive]}
              onPress={() => changeLanguage('en')}
            >
              <Text style={[styles.langText, lang === 'en' && styles.langTextActive]}>EN</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langBtn, lang === 'ur' && styles.langBtnActive]}
              onPress={() => changeLanguage('ur')}
            >
              <Text style={[styles.langText, lang === 'ur' && styles.langTextActive]}>اردو</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero */}
        <LinearGradient colors={[`${C.accent}33`, `${C.neonGreen}14`]} style={styles.hero}>
          <View style={styles.avatarRing}>
            <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.avatarGrad}>
              <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
            </LinearGradient>
          </View>
          <Text style={styles.heroName}>{name}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={C.star} />
            <Text style={styles.ratingText}>{stats.avgRating > 0 ? stats.avgRating.toFixed(1) : 'New'}</Text>
          </View>
          <TouchableOpacity
            activeOpacity={isOwnProfile ? 0.75 : 1}
            disabled={!isOwnProfile}
            onPress={toggleAvailability}
            style={[styles.statusPill, { backgroundColor: `${si.color}1A`, borderColor: `${si.color}55`, flexDirection: 'row', alignItems: 'center', gap: 6 }]}
          >
            <Text style={[styles.statusPillText, { color: si.color }]}>{si.label.toUpperCase()}</Text>
            {isOwnProfile && <Ionicons name="swap-horizontal" size={12} color={si.color} />}
          </TouchableOpacity>
        </LinearGradient>

        {/* Contact */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="person-outline" size={15} color={C.neonGreen} />
            </View>
            <Text style={styles.sectionTitle}>{t.contactInfo}</Text>
          </View>
          <InfoRow icon="call-outline" label="Phone" value={phone} color={C.green} />
          <InfoRow icon="mail-outline" label="Email" value={d.email || t.notProvided} color={C.neonBlue} />
        </View>

        {/* Details */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="id-card-outline" size={15} color={C.neonGreen} />
            </View>
            <Text style={styles.sectionTitle}>{t.driverDetails}</Text>
          </View>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>{t.licenseNumber}</Text>
              <Text style={styles.gridValue}>{d.license_number || d.licenseNumber || t.noInfo}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>{t.experience}</Text>
              <Text style={styles.gridValue}>{d.experience || '0'} years</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>{t.city}</Text>
              <Text style={styles.gridValue}>{d.currentCity || d.city || t.noInfo}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>{t.owner}</Text>
              <Text style={styles.gridValue}>{d.ownerName || d.owner_name || t.notAssigned}</Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="stats-chart-outline" size={15} color={C.neonGreen} />
            </View>
            <Text style={styles.sectionTitle}>{t.statistics}</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: C.accent }]}>{stats.totalTrips}</Text>
              <Text style={styles.statLabel}>{t.totalTrips}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: C.green }]}>{stats.completedTrips}</Text>
              <Text style={styles.statLabel}>{t.completedTrips}</Text>
            </View>
          </View>
        </View>

        {/* Own profile menu */}
        {menuItems.map((item: any, i: number) => (
          <TouchableOpacity key={i} style={styles.menuItem} activeOpacity={0.8} onPress={item.action}>
            <LinearGradient colors={item.colors} style={styles.menuIconBg}>
              <Ionicons name={item.icon} size={19} color="#fff" />
            </LinearGradient>
            <Text style={[styles.menuText, item.danger && styles.menuTextDanger]}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
          </TouchableOpacity>
        ))}

        {/* Another driver's profile */}
        {!isOwnProfile && viewerIsOwner && (
          <TouchableOpacity
            style={[styles.requestBtn, sendingRequest && styles.disabled]}
            onPress={handleSendRequest}
            disabled={sendingRequest}
          >
            <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.requestGrad}>
              {sendingRequest ? (
                <ActivityIndicator size="small" color={C.bg} />
              ) : (
                <>
                  <Ionicons name="person-add-outline" size={19} color={C.bg} />
                  <Text style={styles.requestText}>{t.sendRequest}</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        )}

        {!isOwnProfile && (
          <TouchableOpacity style={styles.outlineBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={18} color={C.textSecondary} />
            <Text style={styles.outlineBtnText}>{t.back}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Edit profile */}
      {isOwnProfile && (
        <Modal visible={showEdit} transparent animationType="slide" onRequestClose={() => setShowEdit(false)}>
          <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>{t.editProfile}</Text>
              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Full Name</Text>
                  <TextInput
                    style={styles.inputField}
                    value={editForm.name}
                    onChangeText={v => setEditForm(p => ({ ...p, name: v }))}
                    placeholder="Full name"
                    placeholderTextColor={C.textMuted}
                    selectionColor={C.neonGreen}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <TextInput
                    style={styles.inputField}
                    value={editForm.phone}
                    onChangeText={v => setEditForm(p => ({ ...p, phone: v }))}
                    placeholder="Phone number"
                    placeholderTextColor={C.textMuted}
                    keyboardType="phone-pad"
                    selectionColor={C.neonGreen}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>City</Text>
                  <TextInput
                    style={styles.inputField}
                    value={editForm.city}
                    onChangeText={v => setEditForm(p => ({ ...p, city: v }))}
                    placeholder="City"
                    placeholderTextColor={C.textMuted}
                    selectionColor={C.neonGreen}
                  />
                </View>
              </ScrollView>
              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowEdit(false)} disabled={saving}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateProfile} disabled={saving}>
                  <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.saveBtnGrad}>
                    {saving ? <ActivityIndicator size="small" color={C.bg} /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* Change password */}
      {isOwnProfile && (
        <Modal visible={showPwd} transparent animationType="slide" onRequestClose={closePwd}>
          <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>{t.changePassword}</Text>
              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                {[
                  { key: 'current', label: 'Current Password', ph: 'Enter current password' },
                  { key: 'next', label: 'New Password', ph: 'Min 6 characters' },
                  { key: 'confirm', label: 'Confirm New Password', ph: 'Repeat new password' },
                ].map(f => (
                  <View key={f.key} style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>{f.label}</Text>
                    <TextInput
                      style={styles.inputField}
                      value={(pwdForm as any)[f.key]}
                      onChangeText={v => setPwdForm(p => ({ ...p, [f.key]: v }))}
                      placeholder={f.ph}
                      placeholderTextColor={C.textMuted}
                      secureTextEntry={!showPwdText}
                      autoCapitalize="none"
                      selectionColor={C.neonGreen}
                    />
                  </View>
                ))}
                <TouchableOpacity style={styles.toggleRow} onPress={() => setShowPwdText(s => !s)}>
                  <Ionicons name={showPwdText ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.textSecondary} />
                  <Text style={styles.toggleText}>{showPwdText ? 'Hide passwords' : 'Show passwords'}</Text>
                </TouchableOpacity>
              </ScrollView>
              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.cancelBtn} onPress={closePwd} disabled={pwdLoading}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleChangePassword} disabled={pwdLoading}>
                  <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.saveBtnGrad}>
                    {pwdLoading ? <ActivityIndicator size="small" color={C.bg} /> : <Text style={styles.saveBtnText}>Update Password</Text>}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </View>
  );
};

export default DriverProfile;
