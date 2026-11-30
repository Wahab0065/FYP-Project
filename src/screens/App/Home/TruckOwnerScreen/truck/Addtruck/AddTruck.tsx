// AddTruck/index.tsx

import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Modal,
  Alert, ActivityIndicator, StatusBar, Platform, KeyboardAvoidingView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './style';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  text: '#E8F4FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  neonBlue: '#4DD9FF',
  neonGreen: '#00E5A0',
  green: '#00E5A0',
  red: '#EF4444',
  yellow: '#FBBF24',
};

const TRUCK_TYPES = [
  { value: 'HiAce',     label: 'HiAce',     sub: 'Small Â· 1â€“3 tons' },
  { value: 'Mazda',     label: 'Mazda',     sub: 'Medium Â· 5â€“8 tons' },
  { value: 'Trailer',   label: 'Trailer',   sub: 'Large Â· 15â€“25 tons' },
  { value: 'Dumper',    label: 'Dumper',    sub: 'Construction' },
  { value: 'Container', label: 'Container', sub: '20/40 ft' },
];

const BODY_TYPES = [
  { value: 'Open',         label: 'Open Body',    sub: 'Standard open deck' },
  { value: 'Closed',       label: 'Closed Body',  sub: 'Enclosed cargo area' },
  { value: 'Refrigerated', label: 'Refrigerated', sub: 'Cold storage' },
  { value: 'Flatbed',      label: 'Flatbed',      sub: 'Heavy equipment' },
];

interface FormData {
  truck_number: string;
  truck_type: string;
  capacity: string;
  body_type: string;
  model: string;
  year: string;
  color: string;
}

// â”€â”€ Form field wrapper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const FieldLabel: React.FC<{ label: string; required?: boolean }> = ({ label, required }) => (
  <Text style={styles.fieldLabel}>
    {label}{required ? <Text style={{ color: C.red }}> *</Text> : null}
  </Text>
);

const AddTruck: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const truckId: string | undefined = route.params?.id;
  const ownerId = auth().currentUser?.uid || '';
  const isEditMode = !!truckId;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [showBodyModal, setShowBodyModal] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    truck_number: '',
    truck_type: '',
    capacity: '',
    body_type: '',
    model: '',
    year: '',
    color: '',
  });

  useEffect(() => {
    if (truckId && ownerId) {
      fetchTruckData();
    }
  }, [truckId, ownerId]);

  const fetchTruckData = async () => {
    if (!truckId) return;
    setFetching(true);
    try {
      const truckDoc = await firestore().collection('trucks').doc(truckId).get();
      if ((typeof truckDoc?.exists === 'function' ? (truckDoc.exists as any)() : !!truckDoc?.exists)) {
        const data = truckDoc.data()!;
        if (data.owner_id !== ownerId) {
          Alert.alert('Unauthorized', 'You cannot edit this truck');
          navigation.goBack();
          return;
        }
        setFormData({
          truck_number: data.truck_number || '',
          truck_type: data.truck_type || '',
          capacity: data.capacity?.toString() || '',
          body_type: data.body_type || '',
          model: data.model || '',
          year: data.year || '',
          color: data.color || '',
        });
      } else {
        Alert.alert('Not found', 'Truck not found');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error fetching truck:', error);
      Alert.alert('Error', 'Failed to load truck data');
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async () => {
    if (!ownerId) {
      Alert.alert('Error', 'Please login first');
      return;
    }
    if (!formData.truck_number || !formData.truck_type || !formData.capacity || !formData.body_type) {
      Alert.alert('Missing fields', 'Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const baseTruckData = {
        owner_id: ownerId,
        truck_number: formData.truck_number,
        truck_type: formData.truck_type,
        capacity: parseFloat(formData.capacity),
        body_type: formData.body_type,
        model: formData.model,
        year: formData.year,
        color: formData.color,
        status: 'available',
        updated_at: firestore.FieldValue.serverTimestamp(),
      };

      if (isEditMode && truckId) {
        await firestore().collection('trucks').doc(truckId).update(baseTruckData);
        Alert.alert('Success', 'âœ… Truck updated successfully!');
      } else {
        await firestore().collection('trucks').add({
          ...baseTruckData,
          created_at: firestore.FieldValue.serverTimestamp(),
        });
        Alert.alert('Success', 'âœ… Truck added successfully!');
      }
      navigation.goBack();
    } catch (error: any) {
      console.error('Error saving truck:', error);
      Alert.alert('Error', `âŒ Failed to ${isEditMode ? 'update' : 'add'} truck: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const selectedType = TRUCK_TYPES.find(t => t.value === formData.truck_type);
  const selectedBody = BODY_TYPES.find(b => b.value === formData.body_type);

  if (fetching) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading truck details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
      <View style={styles.headerWrapper}>
        <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <View style={styles.backBtnInner}>
              <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
            </View>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>{isEditMode ? 'Edit Truck' : 'Add New Truck'}</Text>
          </View>
          <View style={{ width: 40 }} />
        </LinearGradient>
        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Info banner */}
          <View style={styles.infoBanner}>
            <View style={styles.infoBannerIcon}>
              <MaterialCommunityIcons name="truck-fast-outline" size={18} color={C.accent} />
            </View>
            <Text style={styles.infoBannerText}>
              {isEditMode ? 'âœï¸ Edit Truck Details' : 'ðŸš› Add New Truck to Your Fleet'}
            </Text>
          </View>

          {/* Truck Number */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="Truck Number" required />
            <View style={styles.inputWrap}>
              <MaterialCommunityIcons name="truck-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.inputField}
                value={formData.truck_number}
                onChangeText={(t) => setFormData(prev => ({ ...prev, truck_number: t }))}
                placeholder="e.g., TRK-001, ABC-123"
                placeholderTextColor={C.textMuted}
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Truck Type */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="Truck Type" required />
            <TouchableOpacity style={styles.inputWrap} onPress={() => setShowTypeModal(true)}>
              <MaterialCommunityIcons name="truck" size={18} color={C.textMuted} style={styles.inputIcon} />
              <Text style={[styles.inputField, !selectedType && { color: C.textMuted }]}>
                {selectedType ? `${selectedType.label} (${selectedType.sub})` : 'Select truck type'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={C.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Capacity */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="Capacity (tons)" required />
            <View style={styles.inputWrap}>
              <MaterialCommunityIcons name="scale-bathroom" size={18} color={C.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.inputField}
                value={formData.capacity}
                onChangeText={(t) => setFormData(prev => ({ ...prev, capacity: t.replace(/[^0-9.]/g, '') }))}
                placeholder="Enter capacity in tons"
                placeholderTextColor={C.textMuted}
                keyboardType="decimal-pad"
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Body Type */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="Body Type" required />
            <TouchableOpacity style={styles.inputWrap} onPress={() => setShowBodyModal(true)}>
              <Ionicons name="cube-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
              <Text style={[styles.inputField, !selectedBody && { color: C.textMuted }]}>
                {selectedBody ? selectedBody.label : 'Select body type'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={C.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Model */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="Model (Optional)" />
            <View style={styles.inputWrap}>
              <Ionicons name="card-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.inputField}
                value={formData.model}
                onChangeText={(t) => setFormData(prev => ({ ...prev, model: t }))}
                placeholder="e.g., Hino, Isuzu, Suzuki"
                placeholderTextColor={C.textMuted}
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Year + Color */}
          <View style={styles.row2}>
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <FieldLabel label="Year (Optional)" />
              <View style={styles.inputWrap}>
                <Ionicons name="calendar-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputField}
                  value={formData.year}
                  onChangeText={(t) => setFormData(prev => ({ ...prev, year: t.replace(/[^0-9]/g, '') }))}
                  placeholder="2020"
                  placeholderTextColor={C.textMuted}
                  keyboardType="number-pad"
                  maxLength={4}
                  selectionColor={C.neonGreen}
                />
              </View>
            </View>
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <FieldLabel label="Color (Optional)" />
              <View style={styles.inputWrap}>
                <View style={[styles.colorDot, { backgroundColor: formData.color ? undefined : 'rgba(255,255,255,0.15)' }]}>
                  {!!formData.color && <View style={styles.colorDotFill} />}
                </View>
                <TextInput
                  style={styles.inputField}
                  value={formData.color}
                  onChangeText={(t) => setFormData(prev => ({ ...prev, color: t }))}
                  placeholder="White, Red"
                  placeholderTextColor={C.textMuted}
                  selectionColor={C.neonGreen}
                />
              </View>
            </View>
          </View>

          {/* Note */}
          <View style={styles.noteCard}>
            <Text style={styles.noteText}>
              <Text style={{ fontWeight: '700', color: C.textSecondary }}>Note: </Text>
              You can assign this truck to drivers when sending offers for bookings.
            </Text>
          </View>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} disabled={loading}>
              <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.saveBtnGrad}>
                {loading ? (
                  <ActivityIndicator size="small" color="#0D1B35" />
                ) : (
                  <Text style={styles.saveBtnText}>{isEditMode ? 'UPDATE TRUCK' : 'ADD TRUCK'}</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Truck Type Modal */}
      <Modal visible={showTypeModal} transparent animationType="fade" onRequestClose={() => setShowTypeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Select Truck Type</Text>
            {TRUCK_TYPES.map(type => (
              <TouchableOpacity
                key={type.value}
                style={styles.sheetOption}
                onPress={() => { setFormData(prev => ({ ...prev, truck_type: type.value })); setShowTypeModal(false); }}
              >
                <View style={[styles.sheetOptionIcon, { backgroundColor: `${C.accent}15` }]}>
                  <MaterialCommunityIcons name="truck" size={18} color={C.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetOptionText}>{type.label}</Text>
                  <Text style={styles.sheetOptionSub}>{type.sub}</Text>
                </View>
                {formData.truck_type === type.value && (
                  <Ionicons name="checkmark-circle" size={20} color={C.neonGreen} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.sheetCancelBtn} onPress={() => setShowTypeModal(false)}>
              <Text style={styles.sheetCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Body Type Modal */}
      <Modal visible={showBodyModal} transparent animationType="fade" onRequestClose={() => setShowBodyModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Select Body Type</Text>
            {BODY_TYPES.map(body => (
              <TouchableOpacity
                key={body.value}
                style={styles.sheetOption}
                onPress={() => { setFormData(prev => ({ ...prev, body_type: body.value })); setShowBodyModal(false); }}
              >
                <View style={[styles.sheetOptionIcon, { backgroundColor: `${C.neonGreen}15` }]}>
                  <Ionicons name="cube-outline" size={18} color={C.neonGreen} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetOptionText}>{body.label}</Text>
                  <Text style={styles.sheetOptionSub}>{body.sub}</Text>
                </View>
                {formData.body_type === body.value && (
                  <Ionicons name="checkmark-circle" size={20} color={C.neonGreen} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.sheetCancelBtn} onPress={() => setShowBodyModal(false)}>
              <Text style={styles.sheetCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default AddTruck;

