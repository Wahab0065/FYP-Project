// DriverExpense/index.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

type Lang = 'en' | 'ur';

// Same fraud-prevention limits as the owner's Add Expense screen (set to false to turn them off)
const ENFORCE_LIMITS = true;
const EXPENSE_LIMITS: Record<string, number> = {
  Diesel: 200000,
  Food: 30000,
  Repair: 100000,
  Toll: 50000,
  Police: 20000,
  Parking: 10000,
  Other: 50000,
};

const translations = {
  en: {
    addExpense: 'Add Expense',
    currentTrip: 'Current Trip',
    agreedPrice: 'Agreed Price',
    selectExpenseType: 'Select Expense Type',
    enterAmount: 'Enter Amount',
    amountPkr: 'Amount (PKR)',
    description: 'Description (Optional)',
    descriptionPlaceholder: 'e.g., Toll plaza, restaurant name, etc.',
    saveExpense: 'SAVE EXPENSE',
    recentExpenses: 'Recent Expenses',
    noRecentExpenses: 'No recent expenses',
    expenseAdded: 'Expense added successfully',
    maxLimit: 'Maximum limit',
    exceeds: 'Amount exceeds the limit for',
    loading: 'Loading trip...',
    tripNotFound: 'Trip not found',
  },
  ur: {
    addExpense: 'خرچہ شامل کریں',
    currentTrip: 'موجودہ ٹرپ',
    agreedPrice: 'طے شدہ قیمت',
    selectExpenseType: 'خرچہ کی قسم منتخب کریں',
    enterAmount: 'رقم درج کریں',
    amountPkr: 'رقم (روپے)',
    description: 'تفصیل (اختیاری)',
    descriptionPlaceholder: 'مثال: ٹول پلازہ، ریستوراں کا نام وغیرہ',
    saveExpense: 'خرچہ محفوظ کریں',
    recentExpenses: 'حالیہ اخراجات',
    noRecentExpenses: 'کوئی حالیہ خرچہ نہیں',
    expenseAdded: 'خرچہ کامیابی سے شامل کر دیا گیا',
    maxLimit: 'زیادہ سے زیادہ حد',
    exceeds: 'رقم اس حد سے زیادہ ہے:',
    loading: 'ٹرپ لوڈ ہو رہا ہے...',
    tripNotFound: 'ٹرپ نہیں ملا',
  },
};

// `type` is saved as the English name (Diesel, Food, ...) so the owner's screens show it as written
const expenseTypes: { id: string; type: string; icon: string; nameEn: string; nameUr: string; color: string }[] = [
  { id: 'diesel', type: 'Diesel', icon: 'gas-station', nameEn: 'Diesel', nameUr: 'ڈیزل', color: C.star },
  { id: 'food', type: 'Food', icon: 'food', nameEn: 'Food', nameUr: 'کھانا', color: C.orange },
  { id: 'repair', type: 'Repair', icon: 'wrench', nameEn: 'Repair', nameUr: 'مرمت', color: C.red },
  { id: 'toll', type: 'Toll', icon: 'boom-gate', nameEn: 'Toll', nameUr: 'ٹول', color: C.blue },
  { id: 'police', type: 'Police', icon: 'shield-alert', nameEn: 'Police', nameUr: 'پولیس', color: C.purple },
  { id: 'parking', type: 'Parking', icon: 'parking', nameEn: 'Parking', nameUr: 'پارکنگ', color: C.green },
  { id: 'other', type: 'Other', icon: 'dots-horizontal-circle-outline', nameEn: 'Other', nameUr: 'دیگر', color: C.textSecondary },
];

const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

interface TripInfo {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  agreed_price: number;
  owner_id: string;
  status: string;
}

interface ExpenseRow {
  id: string;
  type: string;
  amount: number;
  description?: string;
  date: Date | null;
}

// Works with both `exists` (property) and `exists()` (method)
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const pad = (n: number) => String(n).padStart(2, '0');
const toYMD = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const DriverExpense: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();

  const tripId: string | undefined = route.params?.tripId || route.params?.id;
  const user = auth().currentUser;
  const userId = user?.uid;

  const [lang, setLang] = useState<Lang>('en');
  const t = translations[lang];

  const [trip, setTrip] = useState<TripInfo | null>(null);
  const [driverName, setDriverName] = useState(user?.displayName || 'Driver');
  const [tripLoading, setTripLoading] = useState(true);
  const [recentExpenses, setRecentExpenses] = useState<ExpenseRow[]>([]);

  const [selectedId, setSelectedId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const selected = expenseTypes.find(e => e.id === selectedId) || null;
  const limit = selected ? EXPENSE_LIMITS[selected.type] : 0;
  const amountNum = parseFloat(amount);
  const overLimit = ENFORCE_LIMITS && !!selected && !isNaN(amountNum) && amountNum > limit;

  // ── Language + driver name (from the driver's own document) ──
  useEffect(() => {
    if (!userId) return;
    (async () => {
      for (const col of ['drivers', 'users']) {
        try {
          const d: any = await firestore().collection(col).doc(userId).get();
          if (docExists(d)) {
            const data = d.data() || {};
            if (data.app_language === 'ur' || data.app_language === 'en') setLang(data.app_language);
            const name = data.name || data.fullName;
            if (name) setDriverName(name);
            return;
          }
        } catch {}
      }
    })();
  }, [userId]);

  // ── Trip ──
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
          setTrip({
            id: snap.id,
            pickup_location: d.pickup_location || d.pickupLocation || '',
            dropoff_location: d.dropoff_location || d.dropoffLocation || '',
            agreed_price: Number(d.agreed_price ?? d.agreedPrice ?? d.price) || 0,
            owner_id: d.owner_id || d.ownerId || '',
            status: d.status || '',
          });
        } else {
          Alert.alert('Error', translations.en.tripNotFound);
          navigation.goBack();
        }
      } catch (e) {
        console.error('Error loading trip:', e);
      } finally {
        if (!cancelled) setTripLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [tripId]);

  // ── Realtime recent expenses added by me (no orderBy / limit → no composite index) ──
  useEffect(() => {
    if (!tripId || !userId) return;
    const unsub = firestore()
      .collection('expenses')
      .where('tripId', '==', tripId)
      .where('addedBy', '==', userId)
      .onSnapshot(
        snap => {
          const rows: ExpenseRow[] = snap.docs.map(d => {
            const x: any = d.data() || {};
            return {
              id: d.id,
              type: x.type || 'Other',
              amount: Number(x.amount) || 0,
              description: x.description,
              date: toDate(x.createdAt || x.created_at),
            };
          });
          rows.sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
          setRecentExpenses(rows.slice(0, 10));
        },
        err => console.warn('expenses listener:', err?.code || err),
      );
    return () => unsub();
  }, [tripId, userId]);

  // ── Save ──
  const handleSave = async () => {
    if (!selected || !amount || !tripId || !userId || !trip) {
      Alert.alert('Error', 'Please select expense type and enter amount');
      return;
    }
    if (isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (overLimit) {
      Alert.alert('Error', `${t.exceeds} ${selected.nameEn}`);
      return;
    }

    setSaving(true);
    try {
      const ts = firestore.FieldValue.serverTimestamp();
      const expenseRef = firestore().collection('expenses').doc();

      const expenseData: any = {
        tripId,
        trip_id: tripId,
        type: selected.type,
        amount: amountNum,
        expense_date: toYMD(new Date()),
        addedBy: userId,
        added_by: userId,
        addedByName: driverName,
        added_by_name: driverName,
        addedByRole: 'driver',
        added_by_role: 'driver',
        createdAt: ts,
        created_at: ts,
        verified: false,
      };
      if (description.trim()) expenseData.description = description.trim();

      // expense + running total on the trip, together
      const batch = firestore().batch();
      batch.set(expenseRef, expenseData);
      batch.update(firestore().collection('trips').doc(tripId), {
        totalExpenses: firestore.FieldValue.increment(amountNum),
        total_expenses: firestore.FieldValue.increment(amountNum),
      });

      // Owner notification (only when the trip has an owner)
      if (trip.owner_id) {
        batch.set(firestore().collection('notifications').doc(), {
          user_id: trip.owner_id,
          userId: trip.owner_id,
          type: 'expense-added',
          title: '💰 New Expense Added',
          message: `Driver ${driverName} added ${selected.type} expense of PKR ${amountNum.toLocaleString()}${
            description.trim() ? ` (${description.trim()})` : ''
          }`,
          related_id: tripId,
          relatedId: tripId,
          read: false,
          created_at: ts,
          createdAt: ts,
        });
      }

      await batch.commit();

      setSelectedId('');
      setAmount('');
      setDescription('');
      Alert.alert('Success', t.expenseAdded, [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e: any) {
      console.error('Error adding expense:', e);
      Alert.alert('Error', `Failed to add expense: ${e?.message || ''}`);
    } finally {
      setSaving(false);
    }
  };

  const typeName = (type: string) => {
    const et = expenseTypes.find(x => x.type === type);
    return et ? (lang === 'ur' ? et.nameUr : et.nameEn) : type;
  };

  const canSave = useMemo(() => !!selected && !!amount && !saving && !overLimit, [selected, amount, saving, overLimit]);

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <LinearGradient colors={[C.bg, C.surface]} style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <View style={styles.backBtnInner}>
            <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.addExpense}</Text>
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
        <Text style={styles.centerTitle}>{t.loading}</Text>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        {renderHeader()}
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={44} color={C.red} />
          <Text style={styles.centerTitle}>{t.tripNotFound}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { direction: lang === 'ur' ? 'rtl' : 'ltr' } as any]}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      {renderHeader()}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Current trip */}
          <LinearGradient colors={[`${C.accent}40`, `${C.neonGreen}18`]} style={styles.tripCard}>
            <Text style={styles.tripLabel}>{t.currentTrip}</Text>
            <Text style={styles.tripRoute}>{trip.pickup_location} → {trip.dropoff_location}</Text>
            <Text style={styles.tripPrice}>{t.agreedPrice}: PKR {trip.agreed_price.toLocaleString()}</Text>
          </LinearGradient>

          {/* Type picker */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="receipt-outline" size={15} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>{t.selectExpenseType}</Text>
            </View>

            <View style={styles.typeGrid}>
              {expenseTypes.map(et => {
                const active = selectedId === et.id;
                return (
                  <View key={et.id} style={styles.typeCell}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => setSelectedId(et.id)}
                      style={[
                        styles.typeBtn,
                        active && { borderColor: et.color, backgroundColor: `${et.color}22` },
                      ]}
                    >
                      <MaterialCommunityIcons name={et.icon} size={26} color={active ? et.color : C.textMuted} />
                      <Text style={[styles.typeName, active && { color: et.color }]}>
                        {lang === 'ur' ? et.nameUr : et.nameEn}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
            {ENFORCE_LIMITS && !!selected && (
              <Text style={styles.limitHint}>{t.maxLimit}: PKR {limit.toLocaleString()}</Text>
            )}
          </View>

          {/* Amount */}
          {!!selected && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconWrap}>
                  <Ionicons name="cash-outline" size={15} color={C.neonGreen} />
                </View>
                <Text style={styles.sectionTitle}>{t.enterAmount}</Text>
              </View>

              <Text style={styles.amountLabel}>{t.amountPkr}</Text>
              <TextInput
                style={[styles.amountInput, overLimit && styles.amountInputError]}
                value={amount}
                onChangeText={v => setAmount(v.replace(/[^0-9.]/g, ''))}
                placeholder="0"
                placeholderTextColor={C.textMuted}
                keyboardType="numeric"
                autoFocus
                selectionColor={C.neonGreen}
              />
              {overLimit && (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle" size={14} color={C.red} />
                  <Text style={styles.errorText}>
                    {t.exceeds} {selected.nameEn} (PKR {limit.toLocaleString()})
                  </Text>
                </View>
              )}

              <View style={styles.quickRow}>
                {QUICK_AMOUNTS.map(v => {
                  const active = amount === String(v);
                  return (
                    <TouchableOpacity
                      key={v}
                      style={[styles.quickBtn, active && styles.quickBtnActive]}
                      onPress={() => setAmount(String(v))}
                    >
                      <Text style={[styles.quickText, active && styles.quickTextActive]}>{v}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.amountLabel}>{t.description}</Text>
              <TextInput
                style={styles.descInput}
                value={description}
                onChangeText={setDescription}
                placeholder={t.descriptionPlaceholder}
                placeholderTextColor={C.textMuted}
                selectionColor={C.neonGreen}
              />

              <TouchableOpacity
                style={[styles.saveBtn, !canSave && styles.disabled]}
                onPress={handleSave}
                disabled={!canSave}
              >
                <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.saveGrad}>
                  {saving && <ActivityIndicator size="small" color={C.bg} />}
                  <Text style={styles.saveText}>{t.saveExpense}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {/* Recent expenses */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="time-outline" size={15} color={C.neonGreen} />
              </View>
              <Text style={styles.sectionTitle}>{t.recentExpenses}</Text>
            </View>
            {recentExpenses.length === 0 ? (
              <Text style={styles.emptyRecent}>{t.noRecentExpenses}</Text>
            ) : (
              recentExpenses.map(exp => (
                <View key={exp.id} style={styles.recentRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.recentName}>{typeName(exp.type)}</Text>
                    {!!exp.description && <Text style={styles.recentDesc}>{exp.description}</Text>}
                    <Text style={styles.recentDate}>{exp.date ? exp.date.toLocaleDateString('en-PK') : ''}</Text>
                  </View>
                  <Text style={styles.recentAmount}>PKR {exp.amount.toLocaleString()}</Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default DriverExpense;
