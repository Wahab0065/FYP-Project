// AddExpense/index.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator,
  StatusBar, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

const OWNERS_COL = 'truckowners';

// Expense limits for fraud prevention (in PKR)
const EXPENSE_LIMITS: Record<string, number> = {
  Diesel: 200000,
  Food: 30000,
  Toll: 50000,
  Repair: 100000,
  Maintenance: 100000,
  Police: 20000,
  Parking: 10000,
  Other: 50000,
};

interface TripInfo {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  goods_type: string;
  weight: number;
  status: string;
  driver_id?: string;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const pad = (n: number) => String(n).padStart(2, '0');
const toYMD = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const isValidYMD = (s: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00`);
  return !isNaN(d.getTime()) && toYMD(d) === s;
};

const AddExpense: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const tripId: string | undefined = route.params?.tripId || route.params?.id;
  const userId = auth().currentUser?.uid;

  const today = toYMD(new Date());
  const yesterday = toYMD(new Date(Date.now() - 24 * 60 * 60 * 1000));

  const [loading, setLoading] = useState(false);
  const [tripLoading, setTripLoading] = useState(true);
  const [tripInfo, setTripInfo] = useState<TripInfo | null>(null);
  const [type, setType] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(today);
  const [error, setError] = useState('');

  // ── Trip info ──
  useEffect(() => {
    if (!tripId) {
      setTripLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const snap: any = await firestore().collection('trips').doc(tripId).get();
        if (cancelled) return;
        if (docExists(snap)) {
          const d = snap.data() || {};
          setTripInfo({
            id: snap.id,
            pickup_location: d.pickup_location || d.pickupLocation || '',
            dropoff_location: d.dropoff_location || d.dropoffLocation || '',
            goods_type: d.goods_type || d.goodsType || '',
            weight: d.weight || 0,
            status: d.status || '',
            driver_id: d.driver_id || d.driverId,
          });
        }
      } catch (e) {
        console.error('Error loading trip:', e);
      } finally {
        if (!cancelled) setTripLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [tripId]);

  const validateAmount = (value: string, expenseType: string) => {
    const n = parseFloat(value);
    const limit = EXPENSE_LIMITS[expenseType];
    if (expenseType && value && !isNaN(n) && n > limit) {
      setError(`Amount exceeds limit of PKR ${limit.toLocaleString()} for ${expenseType}`);
    } else {
      setError('');
    }
  };

  const handleAmountChange = (value: string) => {
    const clean = value.replace(/[^0-9.]/g, '');
    setAmount(clean);
    validateAmount(clean, type);
  };

  const handleTypeChange = (t: string) => {
    setType(t);
    validateAmount(amount, t);
  };

  const handleSubmit = async () => {
    if (!tripId || !userId) {
      Alert.alert('Error', 'Missing trip information');
      return;
    }
    if (!type) {
      Alert.alert('Error', 'Please select an expense type');
      return;
    }

    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) {
      Alert.alert('Error', 'Amount must be greater than 0');
      return;
    }
    if (value > EXPENSE_LIMITS[type]) {
      Alert.alert('Error', `Amount exceeds limit for ${type}`);
      return;
    }
    if (!isValidYMD(date)) {
      Alert.alert('Error', 'Date must be in YYYY-MM-DD format (e.g. 2026-11-06)');
      return;
    }

    setLoading(true);
    try {
      let ownerName = auth().currentUser?.displayName || 'Owner';
      try {
        const o: any = await firestore().collection(OWNERS_COL).doc(userId).get();
        const od = o.data() || {};
        ownerName = od.companyName || od.name || od.owner_name || ownerName;
      } catch {}

      const ts = firestore.FieldValue.serverTimestamp();

      // Written with both field conventions: the trip screens read tripId / addedBy / createdAt,
      // the driver history reads trip_id.
      await firestore().collection('expenses').add({
        trip_id: tripId,
        tripId,
        type,
        amount: value,
        description: description.trim(),
        expense_date: date,
        added_by: userId,
        addedBy: userId,
        added_by_role: 'owner',
        addedByRole: 'owner',
        added_by_name: ownerName,
        created_at: ts,
        createdAt: ts,
        verified: true, // Owner expenses are auto-verified
      });

      // Tell the driver (if the trip has one)
      if (tripInfo?.driver_id) {
        await firestore().collection('notifications').add({
          user_id: tripInfo.driver_id,
          userId: tripInfo.driver_id,
          type: 'expense-added',
          title: 'Expense Added by Owner',
          message: `Owner added ${type} expense of PKR ${value.toLocaleString()}`,
          related_id: tripId,
          relatedId: tripId,
          read: false,
          created_at: ts,
          createdAt: ts,
        });
      }

      Alert.alert('Success', 'Expense added successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      console.error('Error adding expense:', e);
      Alert.alert('Error', `Failed to add expense: ${e?.message || ''}`);
    } finally {
      setLoading(false);
    }
  };

  const selectedLimit = type ? EXPENSE_LIMITS[type] : 0;
  const canSave = !loading && !error && !!type && !!amount;

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <LinearGradient
        colors={[C.bg, C.surface]}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <View style={styles.backBtnInner}>
            <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
          </View>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Add Trip Expense</Text>
        </View>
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

  if (tripLoading) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.centerTitle}>Loading trip information...</Text>
        <Text style={styles.centerSub}>Please wait...</Text>
      </View>
    );
  }

  if (!tripInfo) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {renderHeader()}
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={44} color={C.red} />
          <Text style={styles.centerTitle}>Trip not found</Text>
          <TouchableOpacity style={styles.backHomeBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backHomeText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      {renderHeader()}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Trip info */}
          <LinearGradient colors={[`${C.accent}40`, `${C.neonGreen}18`]} style={styles.tripCard}>
            <Text style={styles.tripRoute}>
              {tripInfo.pickup_location} → {tripInfo.dropoff_location}
            </Text>
            <Text style={styles.tripMeta}>{tripInfo.goods_type}, {tripInfo.weight} tons</Text>
            <Text style={styles.tripMeta}>
              Status: <Text style={styles.tripStatus}>{tripInfo.status}</Text>
            </Text>
          </LinearGradient>

          {/* Limits info */}
          <View style={styles.limitCard}>
            <Ionicons name="alert-circle-outline" size={20} color={C.star} />
            <View style={styles.limitBody}>
              <Text style={styles.limitTitle}>Expense Limits</Text>
              <Text style={styles.limitText}>To prevent fraud, expenses are limited based on type.</Text>
            </View>
          </View>

          {/* Type */}
          <View style={styles.group}>
            <Text style={styles.label}>Expense Type *</Text>
            <View style={styles.chipsWrap}>
              {Object.keys(EXPENSE_LIMITS).map(t => {
                const active = type === t;
                return (
                  <TouchableOpacity
                    key={t}
                    activeOpacity={0.8}
                    onPress={() => handleTypeChange(t)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{t}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {!!type && (
              <Text style={styles.helperAccent}>Maximum limit: PKR {selectedLimit.toLocaleString()}</Text>
            )}
          </View>

          {/* Amount */}
          <View style={styles.group}>
            <Text style={styles.label}>Amount (PKR) *</Text>
            <View style={[styles.inputWrap, !!error && styles.inputWrapError]}>
              <Ionicons name="cash-outline" size={20} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={amount}
                onChangeText={handleAmountChange}
                placeholder="Enter amount"
                placeholderTextColor={C.textMuted}
                keyboardType="numeric"
                selectionColor={C.neonGreen}
              />
            </View>
            {!!error && (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={14} color={C.red} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}
          </View>

          {/* Description */}
          <View style={styles.group}>
            <Text style={styles.label}>Description (Optional)</Text>
            <View style={[styles.inputWrap, styles.inputWrapTop]}>
              <Ionicons name="document-text-outline" size={20} color={C.textMuted} />
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Add details..."
                placeholderTextColor={C.textMuted}
                multiline
                numberOfLines={3}
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Date */}
          <View style={styles.group}>
            <Text style={styles.label}>Date *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="calendar-outline" size={20} color={C.textMuted} />
              <TextInput
                style={styles.input}
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={C.textMuted}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
                selectionColor={C.neonGreen}
              />
            </View>
            <View style={styles.dateQuickRow}>
              <TouchableOpacity
                style={[styles.dateQuick, date === today && styles.dateQuickActive]}
                onPress={() => setDate(today)}
              >
                <Text style={[styles.dateQuickText, date === today && styles.dateQuickTextActive]}>Today</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dateQuick, date === yesterday && styles.dateQuickActive]}
                onPress={() => setDate(yesterday)}
              >
                <Text style={[styles.dateQuickText, date === yesterday && styles.dateQuickTextActive]}>Yesterday</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Save */}
          <TouchableOpacity
            style={[styles.saveBtn, !canSave && styles.disabled]}
            onPress={handleSubmit}
            disabled={!canSave}
          >
            <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.saveGrad}>
              {loading ? (
                <ActivityIndicator size="small" color={C.bg} />
              ) : (
                <Text style={styles.saveText}>SAVE EXPENSE</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default AddExpense;
