// CompanyProfile/index.tsx - Complete Fixed Version

import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Modal,
  Alert, ActivityIndicator, Image, Platform, StatusBar, Animated, Easing,
  KeyboardAvoidingView
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import ImagePicker from 'react-native-image-crop-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './style';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  accent: '#4DD9FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  star: '#FBBF24',
  orange: '#F97316',
  red: '#EF4444',
};

interface CompanyData {
  companyName: string;
  email: string;
  phoneNumber: string;
  city: string;
  address?: string;
  bio?: string;
  profileImage?: string;
  totalTrips: number;
  rating: number;
  totalRatings: number;
  createdAt?: Date;
}

// Helper components defined outside
const InfoRow: React.FC<{
  icon: string; 
  label: string; 
  value: string; 
  accent?: string;
}> = ({ icon, label, value, accent }) => (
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

const CompanyProfile: React.FC = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  
  // All hooks must be called at the top level
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [companyData, setCompanyData] = useState<CompanyData | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    companyName: '', 
    phoneNumber: '', 
    city: '', 
    address: '', 
    bio: '',
  });

  const userId = auth().currentUser?.uid || '';
  const userEmail = auth().currentUser?.email || '';

  // Animations refs
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const avatarScale = useRef(new Animated.Value(0.6)).current;
  const avatarOpacity = useRef(new Animated.Value(0)).current;
  const nameSlide = useRef(new Animated.Value(20)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;

  // Fetch company data from Firestore
  const fetchCompanyData = async () => {
    try {
      setLoading(true);
      const doc = await firestore().collection('companyOwners').doc(userId).get();
      if ((typeof doc?.exists === 'function' ? (doc.exists as any)() : !!doc?.exists)) {
        const data = doc.data();
        
        setCompanyData({
          companyName: data?.companyName || 'Company',
          email: data?.email || userEmail,
          phoneNumber: data?.phoneNumber || '',
          city: data?.city || '',
          address: data?.address || '',
          bio: data?.bio || '',
          profileImage: data?.profileImage,
          totalTrips: data?.totalTrips || 0,
          rating: data?.averageRating || 0,
          totalRatings: data?.totalRatings || 0,
          createdAt: data?.createdAt?.toDate(),
        });
        
        setEditForm({
          companyName: data?.companyName || '',
          phoneNumber: data?.phoneNumber || '',
          city: data?.city || '',
          address: data?.address || '',
          bio: data?.bio || '',
        });
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchCompanyData();
    }
  }, [userId]);

  // Run animations
  useEffect(() => {
    if (!loading && companyData) {
      Animated.parallel([
        Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(headerSlide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.spring(avatarScale, { toValue: 1, delay: 200, tension: 70, friction: 7, useNativeDriver: true }),
        Animated.timing(avatarOpacity, { toValue: 1, duration: 400, delay: 200, useNativeDriver: true }),
        Animated.timing(nameSlide, { toValue: 0, duration: 450, delay: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(nameOpacity, { toValue: 1, duration: 450, delay: 350, useNativeDriver: true }),
      ]).start();
    }
  }, [loading, companyData]);

  // Pick image from gallery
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
      if (result.path) {
        setUploadingImage(true);
        await firestore()
          .collection('companyOwners')
          .doc(userId)
          .update({ 
            profileImage: result.path,
            updatedAt: firestore.FieldValue.serverTimestamp()
          });
        
        setCompanyData(prev => prev ? { ...prev, profileImage: result.path } : null);
        Alert.alert('Success', 'Profile picture updated successfully!');
        setUploadingImage(false);
      }
    } catch (error) {
      console.log('Image picker cancelled:', error);
      setUploadingImage(false);
    }
  };

  // Take photo from camera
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
      if (result.path) {
        setUploadingImage(true);
        await firestore()
          .collection('companyOwners')
          .doc(userId)
          .update({ 
            profileImage: result.path,
            updatedAt: firestore.FieldValue.serverTimestamp()
          });
        
        setCompanyData(prev => prev ? { ...prev, profileImage: result.path } : null);
        Alert.alert('Success', 'Profile picture updated successfully!');
        setUploadingImage(false);
      }
    } catch (error) {
      console.log('Camera cancelled:', error);
      setUploadingImage(false);
    }
  };

  // Remove profile image
  const removeProfileImage = async () => {
    Alert.alert('Remove Photo', 'Remove profile picture?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', 
        style: 'destructive', 
        onPress: async () => {
          setShowImageModal(false);
          setUploadingImage(true);
          try {
            await firestore()
              .collection('companyOwners')
              .doc(userId)
              .update({ profileImage: null });
            
            setCompanyData(prev => prev ? { ...prev, profileImage: undefined } : null);
            Alert.alert('Success', 'Profile picture removed');
          } catch (error) {
            Alert.alert('Error', 'Failed to remove profile picture');
          } finally {
            setUploadingImage(false);
          }
        }
      }
    ]);
  };

  // Update profile info
  const handleUpdateProfile = async () => {
    if (!editForm.companyName.trim()) { 
      Alert.alert('Error', 'Company name is required'); 
      return; 
    }
    setShowEditModal(false);
    try {
      await firestore().collection('companyOwners').doc(userId).update({
        companyName: editForm.companyName,
        phoneNumber: editForm.phoneNumber,
        city: editForm.city,
        address: editForm.address,
        bio: editForm.bio,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      setCompanyData(prev => prev ? { ...prev, ...editForm } : null);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  // Change password
  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) { 
      Alert.alert('Error', 'Please fill all fields'); 
      return; 
    }
    if (newPassword !== confirmPassword) { 
      Alert.alert('Error', 'Passwords do not match'); 
      return; 
    }
    if (newPassword.length < 6) { 
      Alert.alert('Error', 'Password must be at least 6 characters'); 
      return; 
    }
    setPasswordLoading(true);
    try {
      const user = auth().currentUser;
      const credential = auth.EmailAuthProvider.credential(userEmail, currentPassword);
      await user?.reauthenticateWithCredential(credential);
      await user?.updatePassword(newPassword);
      Alert.alert('Success', 'Password changed successfully!');
      setShowPasswordModal(false);
      setCurrentPassword(''); 
      setNewPassword(''); 
      setConfirmPassword('');
    } catch (error: any) {
      if (error.code === 'auth/wrong-password') {
        Alert.alert('Error', 'Current password is incorrect');
      } else {
        Alert.alert('Error', 'Failed to change password');
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', 
        style: 'destructive', 
        onPress: async () => {
          await auth().signOut();
          navigation.reset({ index: 0, routes: [{ name: 'Login' as never }] });
        }
      }
    ]);
  };

  const getInitial = () => companyData?.companyName?.charAt(0).toUpperCase() || 'C';
  const getMemberSince = () => {
    if (!companyData?.createdAt) return '2025';
    return companyData.createdAt.getFullYear().toString();
  };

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
            <Text style={styles.headerTitle}>Profile</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn} onPress={() => setNotifOpen(!notifOpen)}>
            <Ionicons name="notifications-outline" size={22} color={C.textSecondary} />
            <View style={styles.notifRedDot} />
          </TouchableOpacity>
        </LinearGradient>
        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Animated.View style={{ transform: [{ scale: avatarScale }], opacity: avatarOpacity }}>
            <TouchableOpacity onPress={() => setShowImageModal(true)} disabled={uploadingImage}>
              <View style={styles.avatarRing}>
                <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.avatarGradient}>
                  {uploadingImage ? (
                    <ActivityIndicator size="large" color="#fff" />
                  ) : companyData?.profileImage ? (
                    <Image 
                      source={{ uri: companyData.profileImage }} 
                      style={styles.avatarImage} 
                    />
                  ) : (
                    <Text style={styles.avatarText}>{getInitial()}</Text>
                  )}
                </LinearGradient>
              </View>
              <View style={styles.cameraChip}>
                <Ionicons name="camera" size={12} color={C.bg} />
              </View>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={{ opacity: nameOpacity, transform: [{ translateY: nameSlide }], alignItems: 'center' }}>
            <Text style={styles.ownerName}>{companyData?.companyName || 'Company'}</Text>
            <View style={styles.ratingPill}>
              {[1, 2, 3, 4, 5].map(s => (
                <Ionicons 
                  key={s} 
                  name={s <= Math.floor(companyData?.rating || 0) ? 'star' : 'star-outline'} 
                  size={14} 
                  color={s <= Math.floor(companyData?.rating || 0) ? C.star : C.textMuted} 
                />
              ))}
              <View style={styles.ratingDivider} />
              <Text style={styles.ratingValue}>{(companyData?.rating || 0).toFixed(1)}</Text>
              <Text style={styles.ratingCount}>({companyData?.totalRatings || 0})</Text>
            </View>
            <View style={styles.memberRow}>
              <Ionicons name="calendar-outline" size={12} color={C.textMuted} />
              <Text style={styles.memberText}>Member since {getMemberSince()}</Text>
            </View>
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={13} color={C.neonGreen} />
              <Text style={styles.verifiedText}>Verified Company</Text>
            </View>
          </Animated.View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${C.accent}18` }]}>
              <MaterialIcons name="local-shipping" size={22} color={C.accent} />
            </View>
            <Text style={[styles.statValue, { color: C.accent }]}>{companyData?.totalTrips || 0}</Text>
            <Text style={styles.statLabel}>Total Trips</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${C.star}18` }]}>
              <Ionicons name="star" size={22} color={C.star} />
            </View>
            <Text style={[styles.statValue, { color: C.star }]}>{(companyData?.rating || 0).toFixed(1)}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${C.neonBlue}18` }]}>
              <Ionicons name="chatbubbles-outline" size={22} color={C.neonBlue} />
            </View>
            <Text style={[styles.statValue, { color: C.neonBlue }]}>{companyData?.totalRatings || 0}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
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
          
          <InfoRow icon="business-outline" label="Company Name" value={companyData?.companyName || ''} accent={C.neonGreen} />
          <InfoRow icon="mail-outline" label="Email" value={companyData?.email || userEmail} accent={C.neonBlue} />
          <InfoRow icon="call-outline" label="Phone" value={companyData?.phoneNumber || ''} accent={C.neonGreen} />
          <InfoRow icon="location-outline" label="City" value={companyData?.city || ''} accent={C.star} />
          
          {companyData?.address ? (
            <InfoRow icon="navigate-outline" label="Address" value={companyData.address} accent={C.textMuted} />
          ) : null}
          
          {companyData?.bio ? (
            <InfoRow icon="document-text-outline" label="Bio" value={companyData.bio} accent={C.neonBlue} />
          ) : null}
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem} onPress={() => setShowEditModal(true)}>
            <LinearGradient colors={[C.neonBlue, C.accent]} style={styles.menuIconBg}>
              <Ionicons name="create-outline" size={19} color="#fff" />
            </LinearGradient>
            <Text style={styles.menuText}>Edit Profile</Text>
            <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setShowPasswordModal(true)}>
            <LinearGradient colors={[C.star, C.orange]} style={styles.menuIconBg}>
              <Ionicons name="lock-closed-outline" size={19} color="#fff" />
            </LinearGradient>
            <Text style={styles.menuText}>Change Password</Text>
            <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setNotifOpen(!notifOpen)}>
            <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.menuIconBg}>
              <Ionicons name="notifications-outline" size={19} color="#fff" />
            </LinearGradient>
            <Text style={styles.menuText}>Notifications</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={styles.notifCountBadge}>
                <Text style={styles.notifCountText}>3</Text>
              </View>
              <Ionicons name={notifOpen ? 'chevron-up' : 'chevron-forward'} size={18} color={C.textMuted} />
            </View>
          </TouchableOpacity>

          {notifOpen && (
            <View style={styles.notifDropdown}>
              <View style={styles.notifItem}>
                <View style={[styles.notifDot, { backgroundColor: C.neonGreen }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.notifTitle}>New booking request</Text>
                  <Text style={styles.notifTime}>2 min ago</Text>
                </View>
              </View>
              <View style={styles.notifItem}>
                <View style={[styles.notifDot, { backgroundColor: C.textMuted }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.notifTitle}>Trip completed</Text>
                  <Text style={styles.notifTime}>1 hour ago</Text>
                </View>
              </View>
              <View style={[styles.notifItem, { borderBottomWidth: 0 }]}>
                <View style={[styles.notifDot, { backgroundColor: C.neonGreen }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.notifTitle}>Payment received</Text>
                  <Text style={styles.notifTime}>3 hours ago</Text>
                </View>
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <LinearGradient colors={[C.red, '#B91C1C']} style={styles.menuIconBg}>
              <Ionicons name="log-out-outline" size={19} color="#fff" />
            </LinearGradient>
            <Text style={[styles.menuText, { color: C.red }]}>Logout</Text>
            <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <View style={styles.pulseDotContainer}>
            <View style={styles.pulseDotOuter} />
            <View style={styles.pulseDotInner} />
          </View>
          <Text style={styles.footerText}>Version 1.0.0 â€¢ Secure Session</Text>
        </View>
      </ScrollView>

      {/* Image Picker Modal */}
      <Modal visible={showImageModal} transparent animationType="fade">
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
            
            {companyData?.profileImage && (
              <TouchableOpacity style={styles.sheetOption} onPress={removeProfileImage}>
                <View style={[styles.sheetOptionIcon, { backgroundColor: `${C.red}15` }]}>
                  <Ionicons name="trash-outline" size={20} color={C.red} />
                </View>
                <Text style={[styles.sheetOptionText, { color: C.red }]}>Remove Photo</Text>
                <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
              </TouchableOpacity>
            )}
            
            <TouchableOpacity style={styles.sheetCancelBtn} onPress={() => setShowImageModal(false)}>
              <Text style={styles.sheetCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal - Fixed */}
      <Modal 
        visible={showEditModal} 
        transparent 
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[
            styles.editModal,
            {
              paddingBottom: insets.bottom + 15,
              maxHeight: '90%',
            }
          ]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Edit Profile</Text>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              {/* Company Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Company Name *</Text>
                <TextInput 
                  style={styles.inputField} 
                  value={editForm.companyName} 
                  onChangeText={(t) => setEditForm(prev => ({ ...prev, companyName: t }))}
                  placeholder="Enter company name" 
                  placeholderTextColor={C.textMuted} 
                  selectionColor={C.neonGreen}
                />
              </View>
              
              {/* Phone Number */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput 
                  style={styles.inputField} 
                  value={editForm.phoneNumber} 
                  onChangeText={(t) => setEditForm(prev => ({ ...prev, phoneNumber: t }))}
                  placeholder="Enter phone number" 
                  placeholderTextColor={C.textMuted} 
                  keyboardType="phone-pad" 
                  selectionColor={C.neonGreen}
                />
              </View>
              
              {/* City */}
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
              
              {/* Address */}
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
              
              {/* Bio */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Bio</Text>
                <TextInput 
                  style={[styles.inputField, styles.textArea]} 
                  value={editForm.bio} 
                  onChangeText={(t) => setEditForm(prev => ({ ...prev, bio: t }))}
                  placeholder="Tell about your company..." 
                  placeholderTextColor={C.textMuted} 
                  multiline 
                  numberOfLines={3} 
                  selectionColor={C.neonGreen}
                />
              </View>
            </ScrollView>

            {/* Buttons */}
            <View style={[styles.modalBtns, { paddingBottom: insets.bottom }]}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateProfile}>
                <LinearGradient colors={[C.accent, C.neonBlue]}  style={styles.saveBtnGrad}>
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Change Password Modal - Fixed */}
      <Modal 
        visible={showPasswordModal} 
        transparent 
        animationType="slide"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[
            styles.editModal,
            {
              paddingBottom: insets.bottom + 15,
              maxHeight: '90%',
            }
          ]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Change Password</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Current Password</Text>
                <TextInput 
                  style={styles.inputField} 
                  value={currentPassword} 
                  onChangeText={setCurrentPassword} 
                  secureTextEntry 
                  placeholder="Enter current password" 
                  placeholderTextColor={C.textMuted} 
                  selectionColor={C.neonGreen}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>New Password</Text>
                <TextInput 
                  style={styles.inputField} 
                  value={newPassword} 
                  onChangeText={setNewPassword} 
                  secureTextEntry 
                  placeholder="Min 6 characters" 
                  placeholderTextColor={C.textMuted} 
                  selectionColor={C.neonGreen}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirm New Password</Text>
                <TextInput 
                  style={styles.inputField} 
                  value={confirmPassword} 
                  onChangeText={setConfirmPassword} 
                  secureTextEntry 
                  placeholder="Repeat new password" 
                  placeholderTextColor={C.textMuted} 
                  selectionColor={C.neonGreen}
                />
              </View>
            </ScrollView>

            <View style={[styles.modalBtns, { paddingBottom: insets.bottom }]}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowPasswordModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveBtn} 
                onPress={handleChangePassword} 
                disabled={passwordLoading}
              >
                <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.saveBtnGrad}>
                  {passwordLoading ? 
                    <ActivityIndicator size="small" color="#fff" /> : 
                    <Text style={styles.saveBtnText}>Update Password</Text>
                  }
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default CompanyProfile;
