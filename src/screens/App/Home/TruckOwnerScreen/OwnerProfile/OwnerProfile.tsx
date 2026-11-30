// OwnerProfile/index.tsx

import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Modal,
  Alert, ActivityIndicator, Image, Platform, StatusBar, Animated, Easing,
  KeyboardAvoidingView, Linking, Switch,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import ImagePicker from 'react-native-image-crop-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles, { C } from './style';

// Single source of truth for the owners collection
const OWNERS_COL = 'truckowners';

interface OwnerData {
  id: string;
  owner_name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  rating: number;
  totalTrips: number;
  totalTrucks: number;
  totalDrivers: number;
  createdAt: Date;
  bio?: string;
  experience?: number;
  profileImage?: string;
}

interface Review {
  id: string;
  companyName: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

interface TruckDetail {
  id: string;
  truckNumber: string;
  type: string;
  capacity: number;
  bodyType: string;
}

const DEFAULT_NOTIF = {
  tripUpdates: true,
  newBookings: true,
  messages: true,
  profileViews: true,
  promotions: false,
};

const NOTIF_ITEMS: { key: keyof typeof DEFAULT_NOTIF; label: string; sub: string; icon: string }[] = [
  { key: 'tripUpdates', label: 'Trip Updates', sub: 'Status changes on your trips', icon: 'navigate-outline' },
  { key: 'newBookings', label: 'New Bookings', sub: 'When a company books your truck', icon: 'cube-outline' },
  { key: 'messages', label: 'Messages', sub: 'Messages from companies', icon: 'chatbubble-outline' },
  { key: 'profileViews', label: 'Profile Views', sub: 'When a company views your profile', icon: 'eye-outline' },
  { key: 'promotions', label: 'Promotions', sub: 'Offers and app news', icon: 'megaphone-outline' },
];

// â”€â”€ Helper components â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const InfoRow: React.FC<{ icon: string; label: string; value: string; accent?: string }> = ({
  icon, label, value, accent,
}) => (
  <View style={styles.infoRow}>
    <View style={[styles.infoIconWrap, { backgroundColor: `${accent || C.neonGreen}15` }]}>
      <Ionicons name={icon} size={15} color={accent || C.neonGreen} />
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not provided'}</Text>
    </View>
  </View>
);

const Stars: React.FC<{ rating: number; size?: number }> = ({ rating, size = 14 }) => (
  <View style={styles.starsRow}>
    {[1, 2, 3, 4, 5].map(s => (
      <Ionicons
        key={s}
        name={s <= Math.round(rating) ? 'star' : 'star-outline'}
        size={size}
        color={s <= Math.round(rating) ? C.star : C.textMuted}
      />
    ))}
  </View>
);

const OwnerProfile: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const paramOwnerId: string | undefined = route.params?.ownerId;
  const loggedInUserId = auth().currentUser?.uid || '';
  const loggedInEmail = auth().currentUser?.email || '';

  const isOwnProfile = !paramOwnerId || paramOwnerId === loggedInUserId;
  const targetOwnerId = paramOwnerId || loggedInUserId;

  const [loggedInRole, setLoggedInRole] = useState<string>('owner');
  const isViewingAsCompany = loggedInRole === 'company' && !isOwnProfile;
  const isViewingAsOtherOwner = loggedInRole === 'owner' && !isOwnProfile;

  const [loading, setLoading] = useState(true);
  const [ownerData, setOwnerData] = useState<OwnerData | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [trucks, setTrucks] = useState<TruckDetail[]>([]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [showAllTrucks, setShowAllTrucks] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [notificationSent, setNotificationSent] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [editForm, setEditForm] = useState({ owner_name: '', phone: '', city: '', address: '', bio: '' });

  // Change password
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current: '', next: '', confirm: '' });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  // Notification settings
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifSettings, setNotifSettings] = useState(DEFAULT_NOTIF);
  const [notifSaving, setNotifSaving] = useState(false);

  // Where the owner doc lives + which field names it uses
  const ownerDocIdRef = useRef<string>(targetOwnerId);
  const ownerColRef = useRef<string>(OWNERS_COL);
  const docFoundRef = useRef<boolean>(false);
  const fieldKeysRef = useRef({ name: 'name', phone: 'phoneNumber', city: 'city', address: 'address' });

  // Animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const avatarScale = useRef(new Animated.Value(0.6)).current;
  const avatarOpacity = useRef(new Animated.Value(0)).current;
  const nameSlide = useRef(new Animated.Value(20)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;

  // â”€â”€ Fetch logged-in user's role â”€â”€
  useEffect(() => {
    if (!loggedInUserId) return;
    firestore().collection(OWNERS_COL).doc(loggedInUserId).get().then(doc => {
      if ((typeof doc?.exists === 'function' ? (doc.exists as any)() : !!doc?.exists)) {
        setLoggedInRole('owner');
        return;
      }
      firestore().collection('companyOwners').doc(loggedInUserId).get().then(companyDoc => {
        if ((typeof companyDoc?.exists === 'function' ? (companyDoc.exists as any)() : !!companyDoc?.exists)) setLoggedInRole('company');
      }).catch(() => {});
    }).catch(() => {});
  }, [loggedInUserId]);

  // â”€â”€ Fetch owner data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const fetchOwnerData = async () => {
    const user = auth().currentUser;
    let data: any = {};
    docFoundRef.current = false;

    try {
      let snap: any = await firestore().collection(OWNERS_COL).doc(targetOwnerId).get();

      if (!(typeof snap?.exists === 'function' ? (snap.exists as any)() : !!snap?.exists)) {
        const q = await firestore()
          .collection(OWNERS_COL)
          .where('uid', '==', targetOwnerId)
          .limit(1)
          .get();
        if (!q.empty) snap = q.docs[0];
      }

      if ((typeof snap?.exists === 'function' ? (snap.exists as any)() : !!snap?.exists)) {
        data = snap.data() || {};
        ownerDocIdRef.current = snap.id;
        ownerColRef.current = OWNERS_COL;
        docFoundRef.current = true;
        console.log('OWNER DOC FOUND:', OWNERS_COL, snap.id, JSON.stringify(data));
      } else {
        console.warn('OWNER DOC NOT FOUND in', OWNERS_COL, 'uid:', targetOwnerId);
      }
    } catch (e) {
      console.error('owner doc fetch failed:', e);
    }

    // Counts â€” isolated
    let totalTrips = 0;
    let totalTrucks = 0;
    let totalDrivers = 0;

    try {
      const s = await firestore()
        .collection('trips')
        .where('owner_id', '==', targetOwnerId)
        .where('status', '==', 'completed')
        .get();
      totalTrips = s.size;
    } catch (e) { console.error('trips count failed:', e); }

    try {
      const s = await firestore().collection('trucks').where('owner_id', '==', targetOwnerId).get();
      totalTrucks = s.size;
    } catch (e) { console.error('trucks count failed:', e); }

    try {
      const s = await firestore().collection('drivers').get();
      s.forEach(d => {
        const dd = d.data();
        if ((dd.owner_id || dd.ownerId) === targetOwnerId) totalDrivers++;
      });
    } catch (e) { console.error('drivers count failed:', e); }

    const displayName =
      data.name ||
      (isOwnProfile ? user?.displayName || user?.email?.split('@')[0] : '') ||
      'Owner';
    const phone = data.phoneNumber || (isOwnProfile ? user?.phoneNumber || '' : '');
    const city = data.city || '';
    const address = data.address || '';

    if (data.notificationSettings && isOwnProfile) {
      setNotifSettings({ ...DEFAULT_NOTIF, ...data.notificationSettings });
    }

    setOwnerData({
      id: targetOwnerId,
      owner_name: displayName,
      email: data.email || (isOwnProfile ? loggedInEmail : ''),
      phone,
      city,
      address: address || city,
      rating: data.averageRating || 0,
      totalTrips,
      totalTrucks,
      totalDrivers,
      createdAt: data.createdAt?.toDate?.() || new Date(),
      bio: data.bio || '',
      experience: data.experience,
      profileImage: data.profileImage || undefined,
    });

    setEditForm({
      owner_name: displayName,
      phone,
      city,
      address,
      bio: data.bio || '',
    });
  };

  const fetchTrucks = async () => {
    try {
      const snap = await firestore().collection('trucks').where('owner_id', '==', targetOwnerId).get();
      const list: TruckDetail[] = [];
      snap.forEach(d => {
        const data = d.data();
        list.push({
          id: d.id,
          truckNumber: data.truck_number,
          type: data.truck_type,
          capacity: data.capacity,
          bodyType: data.body_type,
        });
      });
      setTrucks(list);
    } catch (error) {
      console.error('Error fetching trucks:', error);
    }
  };

  const fetchAllReviews = async () => {
    try {
      const snap = await firestore()
        .collection('trips')
        .where('owner_id', '==', targetOwnerId)
        .where('status', '==', 'completed')
        .get();

      const list: Review[] = [];
      for (const tripDoc of snap.docs) {
        const t = tripDoc.data();
        if (t.companyRating && t.companyReview) {
          let companyName = 'Unknown Company';
          if (t.company_id) {
            try {
              const companyDoc = await firestore().collection('companyOwners').doc(t.company_id).get();
              if ((typeof companyDoc?.exists === 'function' ? (companyDoc.exists as any)() : !!companyDoc?.exists)) {
                companyName = companyDoc.data()?.companyName || companyDoc.data()?.name || 'Company';
              }
            } catch {}
          }
          list.push({
            id: tripDoc.id,
            companyName,
            rating: t.companyRating,
            comment: t.companyReview,
            createdAt: t.completed_at?.toDate?.() || new Date(),
          });
        }
      }
      list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      setReviews(list);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const sendProfileVisitNotification = async () => {
    try {
      let companyName = 'A company';
      try {
        const companyDoc = await firestore().collection('companyOwners').doc(loggedInUserId).get();
        if ((typeof companyDoc?.exists === 'function' ? (companyDoc.exists as any)() : !!companyDoc?.exists)) {
          companyName = companyDoc.data()?.companyName || companyDoc.data()?.name || 'A company';
        }
      } catch {}

      await firestore().collection('notifications').add({
        user_id: targetOwnerId,
        type: 'profile-view',
        title: 'Profile Viewed ðŸ‘€',
        message: `${companyName} viewed your profile. They might be interested in your services!`,
        related_id: loggedInUserId,
        related_type: 'company',
        read: false,
        created_at: firestore.FieldValue.serverTimestamp(),
      });
      setNotificationSent(true);
    } catch (error) {
      console.error('Error sending profile visit notification:', error);
    }
  };

  useEffect(() => {
    if (!targetOwnerId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([fetchOwnerData(), fetchAllReviews(), fetchTrucks()])
      .catch(e => console.error('Profile load failed:', e))
      .finally(() => setLoading(false));
  }, [targetOwnerId]);

  useEffect(() => {
    if (isViewingAsCompany && targetOwnerId && ownerData && !notificationSent && loggedInUserId) {
      sendProfileVisitNotification();
    }
  }, [isViewingAsCompany, targetOwnerId, ownerData, notificationSent, loggedInUserId]);

  // Real-time listeners for counts
  useEffect(() => {
    if (!targetOwnerId) return;

    const tripsUnsub = firestore()
      .collection('trips')
      .where('owner_id', '==', targetOwnerId)
      .where('status', '==', 'completed')
      .onSnapshot(
        snap => setOwnerData(prev => (prev ? { ...prev, totalTrips: snap.size } : null)),
        err => console.error('trips listener:', err),
      );

    const trucksUnsub = firestore()
      .collection('trucks')
      .where('owner_id', '==', targetOwnerId)
      .onSnapshot(
        snap => {
          setOwnerData(prev => (prev ? { ...prev, totalTrucks: snap.size } : null));
          const list: TruckDetail[] = [];
          snap.forEach(d => {
            const data = d.data();
            list.push({
              id: d.id,
              truckNumber: data.truck_number,
              type: data.truck_type,
              capacity: data.capacity,
              bodyType: data.body_type,
            });
          });
          setTrucks(list);
        },
        err => console.error('trucks listener:', err),
      );

    const driversUnsub = firestore()
      .collection('drivers')
      .onSnapshot(
        snap => {
          let count = 0;
          snap.forEach(d => {
            const dd = d.data();
            if ((dd.owner_id || dd.ownerId) === targetOwnerId) count++;
          });
          setOwnerData(prev => (prev ? { ...prev, totalDrivers: count } : null));
        },
        err => console.error('drivers listener:', err),
      );

    return () => { tripsUnsub(); trucksUnsub(); driversUnsub(); };
  }, [targetOwnerId]);

  // Animations â€” depend only on `loading`
  useEffect(() => {
    if (!loading) {
      Animated.parallel([
        Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(headerSlide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.spring(avatarScale, { toValue: 1, delay: 200, tension: 70, friction: 7, useNativeDriver: true }),
        Animated.timing(avatarOpacity, { toValue: 1, duration: 400, delay: 200, useNativeDriver: true }),
        Animated.timing(nameSlide, { toValue: 0, duration: 450, delay: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(nameOpacity, { toValue: 1, duration: 450, delay: 350, useNativeDriver: true }),
      ]).start();
    }
  }, [loading]);

  // â”€â”€ Profile image â”€â”€
  const saveProfileImage = async (path: string | null) => {
    if (!docFoundRef.current) {
      Alert.alert('Error', 'Profile document not found in Firestore. Check Metro logs.');
      return;
    }
    setUploadingImage(true);
    try {
      await firestore()
        .collection(ownerColRef.current)
        .doc(ownerDocIdRef.current)
        .update({
          profileImage: path,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      setOwnerData(prev => (prev ? { ...prev, profileImage: path || undefined } : null));
      Alert.alert('Success', path ? 'Profile picture updated successfully!' : 'Profile picture removed');
    } catch (error: any) {
      console.error('Image save error:', error);
      Alert.alert('Error', `Failed to update profile picture\n${error?.code || error?.message || ''}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const pickFromGallery = async () => {
    setShowImageModal(false);
    try {
      const result = await ImagePicker.openPicker({
        width: 500,
        height: 500,
        cropping: true,
        cropperCircleOverlay: true,
        compressImageQuality: 0.8,
      });
      if (result.path) await saveProfileImage(result.path);
    } catch (error) {
      console.log('Image picker cancelled:', error);
    }
  };

  const takeFromCamera = async () => {
    setShowImageModal(false);
    try {
      const result = await ImagePicker.openCamera({
        width: 500,
        height: 500,
        cropping: true,
        cropperCircleOverlay: true,
        compressImageQuality: 0.8,
      });
      if (result.path) await saveProfileImage(result.path);
    } catch (error) {
      console.log('Camera cancelled:', error);
    }
  };

  const removeProfileImage = () => {
    Alert.alert('Remove Photo', 'Remove profile picture?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          setShowImageModal(false);
          await saveProfileImage(null);
        },
      },
    ]);
  };

  // â”€â”€ Update profile (name is NOT editable / not saved) â”€â”€
  const handleUpdateProfile = async () => {
    if (!isOwnProfile) {
      Alert.alert('Error', 'You can only edit your own profile.');
      return;
    }

    const user = auth().currentUser;
    if (!user) {
      Alert.alert('Error', 'No logged-in Firebase user found.');
      return;
    }

    if (!docFoundRef.current) {
      Alert.alert('Error', 'Owner document was not found in Firebase.');
      return;
    }

    setSavingProfile(true);

    try {
      const ownerRef = firestore()
        .collection(ownerColRef.current)
        .doc(ownerDocIdRef.current);

      const keys = fieldKeysRef.current;

      const updateData: Record<string, any> = {
        [keys.phone || 'phoneNumber']: editForm.phone.trim(),
        [keys.city || 'city']: editForm.city.trim(),
        [keys.address || 'address']: editForm.address.trim(),
        bio: editForm.bio.trim(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      // set + merge: safe even if optional fields don't exist yet
      await ownerRef.set(updateData, { merge: true });

      setOwnerData(prev =>
        prev
          ? {
              ...prev,
              phone: editForm.phone.trim(),
              city: editForm.city.trim(),
              address: editForm.address.trim() || editForm.city.trim(),
              bio: editForm.bio.trim(),
            }
          : null,
      );

      setShowEditModal(false);
      Alert.alert('Success', 'Profile updated successfully.');
    } catch (error: any) {
      console.error('PROFILE UPDATE FAILED:', error?.code, error?.message);
      Alert.alert(
        'Update Failed',
        `Code: ${error?.code || 'unknown'}\n\n${error?.message || 'Unknown Firebase error'}`,
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // â”€â”€ Change password â”€â”€
  const closePwdModal = () => {
    setShowPwdModal(false);
    setPwdForm({ current: '', next: '', confirm: '' });
    setShowPwd(false);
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
      closePwdModal();
      Alert.alert('Success', 'Password changed successfully!');
    } catch (error: any) {
      console.error('Change password error:', error);
      const code = error?.code || '';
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

  // â”€â”€ Notification settings â”€â”€
  const handleSaveNotifSettings = async () => {
    if (!docFoundRef.current) {
      Alert.alert('Error', 'Profile document not found in Firestore. Check Metro logs.');
      return;
    }
    setNotifSaving(true);
    try {
      await firestore()
        .collection(ownerColRef.current)
        .doc(ownerDocIdRef.current)
        .update({ notificationSettings: notifSettings, updatedAt: firestore.FieldValue.serverTimestamp() });
      setShowNotifModal(false);
      Alert.alert('Saved', 'Notification settings updated');
    } catch (error: any) {
      console.error('Error saving notification settings:', error);
      Alert.alert('Error', `Failed to save settings\n${error?.code || error?.message || ''}`);
    } finally {
      setNotifSaving(false);
    }
  };

  const handleLogout = () => {
    if (!isOwnProfile) return;
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await auth().signOut();
          navigation.reset({ index: 0, routes: [{ name: 'Login' as never }] });
        },
      },
    ]);
  };

  const handleContactOwner = () => {
    if (!ownerData?.phone) {
      Alert.alert('Not available', 'Phone number not available');
      return;
    }
    Alert.alert('Call Owner', `Call ${ownerData.owner_name} at ${ownerData.phone}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Call', onPress: () => Linking.openURL(`tel:${ownerData.phone}`) },
    ]);
  };

  const handleSendMessage = async () => {
    if (!loggedInUserId || !targetOwnerId) return;
    setSendingMessage(true);
    try {
      await firestore().collection('notifications').add({
        user_id: targetOwnerId,
        type: 'message',
        title: 'New Message from Company',
        message: 'A company is interested in working with you.',
        related_id: loggedInUserId,
        read: false,
        created_at: firestore.FieldValue.serverTimestamp(),
      });
      Alert.alert('Sent', 'Message sent to owner! They will contact you soon.');
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  const getMemberSince = () => {
    if (!ownerData?.createdAt) return '2025';
    return ownerData.createdAt.getFullYear().toString();
  };

  const getInitial = () => ownerData?.owner_name?.charAt(0).toUpperCase() || 'O';

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });

  const ratingDistribution = () => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      const rounded = Math.floor(r.rating);
      if (rounded >= 1 && rounded <= 5) dist[rounded as keyof typeof dist]++;
    });
    return dist;
  };

  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  type MenuItem = {
    icon: string;
    label: string;
    action: () => void;
    colors: string[];
    danger?: boolean;
    loading?: boolean;
  };

  const getMenuItems = (): MenuItem[] => {
    if (isOwnProfile) {
      return [
        { icon: 'create-outline', label: 'Edit Profile', action: () => setShowEditModal(true), colors: [C.neonBlue, C.accent] },
        { icon: 'lock-closed-outline', label: 'Change Password', action: () => setShowPwdModal(true), colors: [C.star, C.orange] },
        { icon: 'notifications-outline', label: 'Notification Settings', action: () => setShowNotifModal(true), colors: [C.accent, C.neonBlue] },
        { icon: 'log-out-outline', label: 'Logout', action: handleLogout, colors: [C.red, '#B91C1C'], danger: true },
      ];
    } else if (isViewingAsCompany) {
      return [
        { icon: 'call-outline', label: 'Call Owner', action: handleContactOwner, colors: [C.neonBlue, C.accent] },
        { icon: 'chatbubble-outline', label: 'Send Message', action: handleSendMessage, colors: [C.accent, C.neonBlue], loading: sendingMessage },
      ];
    } else if (isViewingAsOtherOwner) {
      return [{ icon: 'call-outline', label: 'Contact Owner', action: handleContactOwner, colors: [C.neonBlue, C.accent] }];
    }
    return [];
  };

  const menuItems = getMenuItems();
  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 3);
  const displayedTrucks = showAllTrucks ? trucks : trucks.slice(0, 3);

  // Loading screen
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Profile</Text>
        <Text style={styles.loadingSubtitle}>Please wait...</Text>
      </View>
    );
  }

  // Main render
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
      <Animated.View style={[styles.headerWrapper, { opacity: headerOpacity, transform: [{ translateY: headerSlide }] }]}>
        <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <View style={styles.backBtnInner}>
              <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
            </View>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {isOwnProfile ? 'Profile' : `${ownerData?.owner_name || 'Owner'}'s Profile`}
            </Text>
          </View>
          {isOwnProfile ? (
            <TouchableOpacity style={styles.notifBtn} onPress={() => navigation.navigate('Notifications' as never)}>
              <Ionicons name="notifications-outline" size={22} color={C.textSecondary} />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerSpacer} />
          )}
        </LinearGradient>
        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Animated.View style={{ transform: [{ scale: avatarScale }], opacity: avatarOpacity }}>
            <TouchableOpacity
              onPress={() => setShowImageModal(true)}
              disabled={!isOwnProfile || uploadingImage}
              activeOpacity={isOwnProfile ? 0.7 : 1}
            >
              <View style={styles.avatarRing}>
                <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.avatarGradient}>
                  {uploadingImage ? (
                    <ActivityIndicator size="large" color="#fff" />
                  ) : ownerData?.profileImage ? (
                    <Image source={{ uri: ownerData.profileImage }} style={styles.avatarImage} />
                  ) : (
                    <Text style={styles.avatarText}>{getInitial()}</Text>
                  )}
                </LinearGradient>
              </View>
              {isOwnProfile && (
                <View style={styles.cameraChip}>
                  <Ionicons name="camera" size={12} color={C.bg} />
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={[styles.heroTextWrap, { opacity: nameOpacity, transform: [{ translateY: nameSlide }] }]}>
            <Text style={styles.ownerName}>{ownerData?.owner_name || 'Owner'}</Text>

            <View style={styles.ratingPill}>
              {ownerData && ownerData.rating > 0 ? (
                <>
                  <Stars rating={ownerData.rating} />
                  <View style={styles.ratingDivider} />
                  <Text style={styles.ratingValue}>{ownerData.rating.toFixed(1)}</Text>
                  <Text style={styles.ratingCount}>({reviews.length})</Text>
                </>
              ) : (
                <Text style={styles.ratingCount}>No ratings yet</Text>
              )}
            </View>

            <View style={styles.memberRow}>
              <Ionicons name="calendar-outline" size={12} color={C.textMuted} />
              <Text style={styles.memberText}>Member since {getMemberSince()}</Text>
            </View>

            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={13} color={C.neonGreen} />
              <Text style={styles.verifiedText}>Verified Owner</Text>
            </View>
          </Animated.View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${C.accent}18` }]}>
              <MaterialCommunityIcons name="truck" size={22} color={C.accent} />
            </View>
            <Text style={[styles.statValue, { color: C.accent }]}>{ownerData?.totalTrucks || 0}</Text>
            <Text style={styles.statLabel}>Trucks</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${C.green}18` }]}>
              <Ionicons name="people-outline" size={22} color={C.green} />
            </View>
            <Text style={[styles.statValue, { color: C.green }]}>{ownerData?.totalDrivers || 0}</Text>
            <Text style={styles.statLabel}>Drivers</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${C.neonBlue}18` }]}>
              <MaterialCommunityIcons name="trophy-outline" size={22} color={C.neonBlue} />
            </View>
            <Text style={[styles.statValue, { color: C.neonBlue }]}>{ownerData?.totalTrips || 0}</Text>
            <Text style={styles.statLabel}>Trips</Text>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="information-circle" size={15} color={C.neonGreen} />
            </View>
            <Text style={styles.sectionTitle}>Contact Information</Text>
          </View>

          <InfoRow icon="person-outline" label="Owner Name" value={ownerData?.owner_name || ''} accent={C.neonGreen} />
          {isOwnProfile && (
            <InfoRow icon="mail-outline" label="Email" value={ownerData?.email || loggedInEmail} accent={C.neonBlue} />
          )}

          {!!ownerData?.phone && (
            <View style={styles.infoRow}>
              <View style={[styles.infoIconWrap, { backgroundColor: `${C.neonGreen}15` }]}>
                <Ionicons name="call-outline" size={15} color={C.neonGreen} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{ownerData.phone}</Text>
              </View>
              {!isOwnProfile && (
                <TouchableOpacity style={styles.callChip} onPress={handleContactOwner}>
                  <Ionicons name="call" size={13} color={C.bg} />
                  <Text style={styles.callChipText}>Call</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          {!ownerData?.phone && isOwnProfile && (
            <InfoRow icon="call-outline" label="Phone" value="" accent={C.neonGreen} />
          )}

          {(!!ownerData?.city || isOwnProfile) && (
            <InfoRow icon="location-outline" label="City" value={ownerData?.city || ''} accent={C.star} />
          )}
          {!!ownerData?.address && ownerData.address !== ownerData.city && (
            <InfoRow icon="navigate-outline" label="Address" value={ownerData.address} accent={C.textMuted} />
          )}
          {!!ownerData?.bio && (
            <InfoRow icon="document-text-outline" label="Bio" value={ownerData.bio} accent={C.neonBlue} />
          )}
          {!!ownerData?.experience && (
            <InfoRow
              icon="briefcase-outline"
              label="Experience"
              value={`${ownerData.experience} years in transport industry`}
              accent={C.orange}
            />
          )}
        </View>

        {/* Rating Summary */}
        {reviews.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="star" size={15} color={C.star} />
              </View>
              <Text style={styles.sectionTitle}>Rating Summary</Text>
            </View>

            <View style={styles.ratingSummaryRow}>
              <View style={styles.ratingBigBox}>
                <Text style={styles.ratingBigValue}>{avgRating.toFixed(1)}</Text>
                <Stars rating={avgRating} size={13} />
                <Text style={styles.ratingBigSub}>Based on {reviews.length} reviews</Text>
              </View>
              <View style={styles.distColumn}>
                {[5, 4, 3, 2, 1].map(star => {
                  const dist = ratingDistribution();
                  const count = dist[star as keyof typeof dist];
                  const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                  return (
                    <View key={star} style={styles.distRow}>
                      <Text style={styles.distLabel}>{star}â˜…</Text>
                      <View style={styles.distTrack}>
                        <View style={[styles.distFill, { width: `${pct}%` }]} />
                      </View>
                      <Text style={styles.distCount}>{count}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* Reviews */}
        <View style={styles.sectionCard}>
          <View style={[styles.sectionHeader, styles.sectionHeaderBetween]}>
            <View style={styles.sectionHeaderLeftFlex}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="thumbs-up-outline" size={15} color={C.green} />
              </View>
              <Text style={styles.sectionTitle}>Customer Reviews</Text>
              {reviews.length > 0 && (
                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>{reviews.length}</Text>
                </View>
              )}
            </View>
            {reviews.length > 3 && (
              <TouchableOpacity onPress={() => setShowAllReviews(!showAllReviews)}>
                <Text style={styles.viewAllText}>{showAllReviews ? 'Show Less' : `View All (${reviews.length})`}</Text>
              </TouchableOpacity>
            )}
          </View>

          {reviews.length > 0 ? (
            <View style={styles.reviewList}>
              {displayedReviews.map(review => (
                <View key={review.id} style={styles.reviewItem}>
                  <View style={styles.reviewTop}>
                    <View>
                      <Text style={styles.reviewCompany}>{review.companyName}</Text>
                      <View style={styles.reviewRatingRow}>
                        <Stars rating={review.rating} size={12} />
                        <Text style={styles.reviewRatingNum}>{review.rating.toFixed(1)}</Text>
                      </View>
                    </View>
                    <Text style={styles.reviewDate}>{formatDate(review.createdAt)}</Text>
                  </View>
                  <Text style={styles.reviewComment}>"{review.comment}"</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyBlock}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="thumbs-up-outline" size={22} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No reviews yet</Text>
              <Text style={styles.emptySub}>Reviews from companies will appear here after completed trips</Text>
            </View>
          )}
        </View>

        {/* Fleet */}
        {trucks.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={[styles.sectionHeader, styles.sectionHeaderBetween]}>
              <View style={styles.sectionHeaderLeft}>
                <View style={styles.sectionIconWrap}>
                  <MaterialCommunityIcons name="truck-outline" size={16} color={C.accent} />
                </View>
                <Text style={styles.sectionTitle}>Fleet Details</Text>
              </View>
              {trucks.length > 3 && (
                <TouchableOpacity onPress={() => setShowAllTrucks(!showAllTrucks)}>
                  <Text style={styles.viewAllText}>{showAllTrucks ? 'Show Less' : `View All (${trucks.length})`}</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.truckList}>
              {displayedTrucks.map(truck => (
                <View key={truck.id} style={styles.truckRow}>
                  <View>
                    <Text style={styles.truckNumber}>{truck.truckNumber}</Text>
                    <Text style={styles.truckMeta}>{truck.type} â€¢ {truck.capacity} tons</Text>
                  </View>
                  <Text style={styles.truckBody}>{truck.bodyType}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Menu Items */}
        {menuItems.length > 0 && (
          <View style={styles.menuContainer}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                onPress={item.loading ? undefined : item.action}
                disabled={item.loading}
              >
                <LinearGradient colors={item.colors} style={styles.menuIconBg}>
                  {item.loading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Ionicons name={item.icon} size={19} color="#fff" />
                  )}
                </LinearGradient>
                <Text style={[styles.menuText, item.danger && styles.menuTextDanger]}>{item.label}</Text>
                {!item.loading && <Ionicons name="chevron-forward" size={18} color={C.textMuted} />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Public profile note */}
        {isViewingAsCompany && (
          <View style={styles.noteCard}>
            <Text style={styles.noteText}>This is a public profile. Contact the owner for business inquiries.</Text>
          </View>
        )}

        <View style={styles.footer}>
          <View style={styles.pulseDotContainer}>
            <View style={styles.pulseDotOuter} />
            <View style={styles.pulseDotInner} />
          </View>
          <Text style={styles.footerText}>Version 1.0.0 â€¢ Secure Session</Text>
        </View>
      </ScrollView>

      {/* Image Picker Modal */}
      {isOwnProfile && (
        <Modal visible={showImageModal} transparent animationType="fade" onRequestClose={() => setShowImageModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.bottomSheet}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>Profile Picture</Text>

              <TouchableOpacity style={styles.sheetOption} onPress={pickFromGallery}>
                <View style={[styles.sheetOptionIcon, { backgroundColor: `${C.accent}15` }]}>
                  <Ionicons name="images-outline" size={20} color={C.accent} />
                </View>
                <Text style={styles.sheetOptionText}>Choose from Gallery</Text>
                <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.sheetOption} onPress={takeFromCamera}>
                <View style={[styles.sheetOptionIcon, { backgroundColor: `${C.neonGreen}15` }]}>
                  <Ionicons name="camera-outline" size={20} color={C.neonGreen} />
                </View>
                <Text style={styles.sheetOptionText}>Take a Photo</Text>
                <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
              </TouchableOpacity>

              {!!ownerData?.profileImage && (
                <TouchableOpacity style={styles.sheetOption} onPress={removeProfileImage}>
                  <View style={[styles.sheetOptionIcon, { backgroundColor: `${C.red}15` }]}>
                    <Ionicons name="trash-outline" size={20} color={C.red} />
                  </View>
                  <Text style={[styles.sheetOptionText, styles.menuTextDanger]}>Remove Photo</Text>
                  <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.sheetCancelBtn} onPress={() => setShowImageModal(false)}>
                <Text style={styles.sheetCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* Edit Profile Modal */}
      {isOwnProfile && (
        <Modal visible={showEditModal} transparent animationType="slide" onRequestClose={() => setShowEditModal(false)}>
          <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={[styles.editModal, { paddingBottom: insets.bottom + 15 }]}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>Edit Profile</Text>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalScrollContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Owner Name (cannot be changed)</Text>
                  <TextInput
                    style={[styles.inputField, styles.inputDisabled]}
                    value={editForm.owner_name}
                    editable={false}
                    selectTextOnFocus={false}
                    placeholder="Owner name"
                    placeholderTextColor={C.textMuted}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <TextInput
                    style={styles.inputField}
                    value={editForm.phone}
                    onChangeText={(t) => setEditForm(prev => ({ ...prev, phone: t }))}
                    placeholder="Enter phone number"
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
                    onChangeText={(t) => setEditForm(prev => ({ ...prev, city: t }))}
                    placeholder="Enter city"
                    placeholderTextColor={C.textMuted}
                    selectionColor={C.neonGreen}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Address</Text>
                  <TextInput
                    style={styles.inputField}
                    value={editForm.address}
                    onChangeText={(t) => setEditForm(prev => ({ ...prev, address: t }))}
                    placeholder="Enter address"
                    placeholderTextColor={C.textMuted}
                    selectionColor={C.neonGreen}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Bio</Text>
                  <TextInput
                    style={[styles.inputField, styles.textArea]}
                    value={editForm.bio}
                    onChangeText={(t) => setEditForm(prev => ({ ...prev, bio: t }))}
                    placeholder="Tell about your business, experience, and services..."
                    placeholderTextColor={C.textMuted}
                    multiline
                    numberOfLines={3}
                    selectionColor={C.neonGreen}
                  />
                </View>
              </ScrollView>

              <View style={[styles.modalBtns, { paddingBottom: insets.bottom }]}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowEditModal(false)} disabled={savingProfile}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateProfile} disabled={savingProfile}>
                  <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.saveBtnGrad}>
                    {savingProfile ? (
                      <ActivityIndicator size="small" color={C.bg} />
                    ) : (
                      <Text style={styles.saveBtnText}>Save Changes</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* Change Password Modal */}
      {isOwnProfile && (
        <Modal visible={showPwdModal} transparent animationType="slide" onRequestClose={closePwdModal}>
          <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={[styles.editModal, { paddingBottom: insets.bottom + 15 }]}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>Change Password</Text>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalScrollContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Current Password</Text>
                  <TextInput
                    style={styles.inputField}
                    value={pwdForm.current}
                    onChangeText={(t) => setPwdForm(prev => ({ ...prev, current: t }))}
                    placeholder="Enter current password"
                    placeholderTextColor={C.textMuted}
                    secureTextEntry={!showPwd}
                    autoCapitalize="none"
                    selectionColor={C.neonGreen}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>New Password</Text>
                  <TextInput
                    style={styles.inputField}
                    value={pwdForm.next}
                    onChangeText={(t) => setPwdForm(prev => ({ ...prev, next: t }))}
                    placeholder="Min 6 characters"
                    placeholderTextColor={C.textMuted}
                    secureTextEntry={!showPwd}
                    autoCapitalize="none"
                    selectionColor={C.neonGreen}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Confirm New Password</Text>
                  <TextInput
                    style={styles.inputField}
                    value={pwdForm.confirm}
                    onChangeText={(t) => setPwdForm(prev => ({ ...prev, confirm: t }))}
                    placeholder="Repeat new password"
                    placeholderTextColor={C.textMuted}
                    secureTextEntry={!showPwd}
                    autoCapitalize="none"
                    selectionColor={C.neonGreen}
                  />
                </View>

                <TouchableOpacity onPress={() => setShowPwd(s => !s)} style={styles.toggleRow}>
                  <Ionicons name={showPwd ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.textSecondary} />
                  <Text style={styles.toggleText}>{showPwd ? 'Hide passwords' : 'Show passwords'}</Text>
                </TouchableOpacity>
              </ScrollView>

              <View style={[styles.modalBtns, { paddingBottom: insets.bottom }]}>
                <TouchableOpacity style={styles.cancelBtn} onPress={closePwdModal} disabled={pwdLoading}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleChangePassword} disabled={pwdLoading}>
                  <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.saveBtnGrad}>
                    {pwdLoading ? (
                      <ActivityIndicator size="small" color={C.bg} />
                    ) : (
                      <Text style={styles.saveBtnText}>Update Password</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}

      {/* Notification Settings Modal */}
      {isOwnProfile && (
        <Modal visible={showNotifModal} transparent animationType="slide" onRequestClose={() => setShowNotifModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={[styles.editModal, { paddingBottom: insets.bottom + 15 }]}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>Notification Settings</Text>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScrollContent}>
                {NOTIF_ITEMS.map(item => (
                  <View key={item.key} style={styles.notifRow}>
                    <View style={styles.notifIcon}>
                      <Ionicons name={item.icon} size={18} color={C.neonBlue} />
                    </View>
                    <View style={styles.notifTextWrap}>
                      <Text style={styles.notifLabel}>{item.label}</Text>
                      <Text style={styles.notifSub}>{item.sub}</Text>
                    </View>
                    <Switch
                      value={notifSettings[item.key]}
                      onValueChange={(v) => setNotifSettings(prev => ({ ...prev, [item.key]: v }))}
                      trackColor={{ false: '#1F3350', true: `${C.neonGreen}80` }}
                      thumbColor={notifSettings[item.key] ? C.neonGreen : '#7A8FA6'}
                    />
                  </View>
                ))}

                <TouchableOpacity
                  onPress={() => {
                    setShowNotifModal(false);
                    navigation.navigate('Notifications' as never);
                  }}
                  style={styles.notifLinkRow}
                >
                  <Ionicons name="notifications-outline" size={18} color={C.textSecondary} />
                  <Text style={styles.notifLinkText}>View all notifications</Text>
                </TouchableOpacity>
              </ScrollView>

              <View style={[styles.modalBtns, { paddingBottom: insets.bottom }]}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowNotifModal(false)} disabled={notifSaving}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSaveNotifSettings} disabled={notifSaving}>
                  <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.saveBtnGrad}>
                    {notifSaving ? (
                      <ActivityIndicator size="small" color={C.bg} />
                    ) : (
                      <Text style={styles.saveBtnText}>Save Settings</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

export default OwnerProfile;

