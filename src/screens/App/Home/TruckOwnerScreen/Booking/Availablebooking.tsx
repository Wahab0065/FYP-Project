// AvailableBookings/index.tsx

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Modal,
  ActivityIndicator, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

interface Booking {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: any;
  goods_type: string;
  weight: number;
  truck_type_needed: string;
  body_type: string;
  budget: number | null;
  company_id: string;
  company_name: string;
  contact_person: string;
  contact_phone: string;
  instructions: string;
  _ts: number;
}

interface Filters {
  pickupLocation?: string;
  dropoffLocation?: string;
  truckType?: string;
  minBudget?: number;
  maxBudget?: number;
}

const toDate = (v: any): Date | null => {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const formatDate = (v: any) => {
  const d = toDate(v);
  if (!d) return 'Date not set';
  return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
};

const norm = (s: string) => (s || '').toLowerCase().trim();

// Bookings with one of these offer statuses (sent by me) are hidden from the list.
// A rejected / cancelled offer is not listed here, so the booking shows again and I can send a new offer.
const HIDE_IF_MY_OFFER_STATUS = ['pending', 'accepted'];

const AvailableBookings: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Filters>({});
  const [offeredIds, setOfferedIds] = useState<Set<string>>(new Set());

  // Filter form (draft until Apply)
  const [fPickup, setFPickup] = useState('');
  const [fDropoff, setFDropoff] = useState('');
  const [fTruck, setFTruck] = useState('');
  const [fMin, setFMin] = useState('');
  const [fMax, setFMax] = useState('');

  const companyCache = useRef<Record<string, string>>({});

  // ── Realtime active bookings ──
  useEffect(() => {
    const unsub = firestore()
      .collection('bookings')
      .onSnapshot(
        async snap => {
          const CLOSED = ['completed', 'cancelled', 'canceled', 'rejected', 'expired', 'confirmed', 'in-progress'];
          console.log(
            'BOOKINGS total:', snap.size,
            '| statuses:', snap.docs.map(x => (x.data() as any).status),
          );
          const openDocs = snap.docs.filter(
            x => !CLOSED.includes(String((x.data() as any).status || 'active').toLowerCase()),
          );
          const list: Booking[] = await Promise.all(
            openDocs.map(async d => {
              const data: any = d.data();
              const companyId = data.company_id || data.companyId || '';

              let companyName = companyCache.current[companyId] || '';
              if (!companyName && companyId) {
                companyName = 'Unknown';
                for (const col of ['companyOwners', 'users']) {
                  try {
                    const c: any = await firestore().collection(col).doc(companyId).get();
                    const exists = typeof c.exists === 'function' ? c.exists() : c.exists;
                    if (exists) {
                      const cd = c.data() || {};
                      companyName = cd.companyName || cd.name || 'Company';
                      break;
                    }
                  } catch {}
                }
                companyCache.current[companyId] = companyName;
              }

              return {
                id: d.id,
                pickup_location: data.pickup_location || data.pickupLocation || '',
                dropoff_location: data.dropoff_location || data.dropoffLocation || '',
                pickup_date: data.pickup_date || data.pickupDate,
                goods_type: data.goods_type || data.goodsType || '',
                weight: data.weight || 0,
                truck_type_needed: data.truck_type_needed || data.truckTypeNeeded || '',
                body_type: data.body_type || data.bodyType || '',
                budget: data.budget || data.budgetMin || null,
                company_id: companyId,
                company_name: companyName || 'Unknown',
                contact_person: data.contact_person || '',
                contact_phone: data.contact_phone || '',
                instructions: data.instructions || '',
                _ts: toDate(data.created_at || data.createdAt)?.getTime() || 0,
              };
            }),
          );
          list.sort((a, b) => b._ts - a._ts);
          setBookings(list);
          setLoading(false);
        },
        err => {
          console.error('Error fetching bookings:', err);
          setLoading(false);
        },
      );

    return () => unsub();
  }, []);

  // ── Bookings I already sent an offer on (realtime) ──
  useEffect(() => {
    const uid = auth().currentUser?.uid;
    if (!uid) return;

    const unsub = firestore()
      .collection('offers')
      .where('owner_id', '==', uid)
      .onSnapshot(
        snap => {
          const ids = new Set<string>();
          snap.docs.forEach(d => {
            const o: any = d.data() || {};
            if (o.booking_id && HIDE_IF_MY_OFFER_STATUS.includes(o.status || 'pending')) {
              ids.add(o.booking_id);
            }
          });
          setOfferedIds(ids);
        },
        err => console.warn('my offers listener:', err),
      );

    return () => unsub();
  }, []);

  // ── Search + filters ──
  const filteredBookings = useMemo(() => {
    let list = bookings.filter(b => !offeredIds.has(b.id));

    if (searchQuery.trim()) {
      const t = norm(searchQuery);
      list = list.filter(
        b =>
          norm(b.pickup_location).includes(t) ||
          norm(b.dropoff_location).includes(t) ||
          norm(b.goods_type).includes(t),
      );
    }
    if (activeFilters.pickupLocation) {
      const t = norm(activeFilters.pickupLocation);
      list = list.filter(b => norm(b.pickup_location).includes(t));
    }
    if (activeFilters.dropoffLocation) {
      const t = norm(activeFilters.dropoffLocation);
      list = list.filter(b => norm(b.dropoff_location).includes(t));
    }
    if (activeFilters.truckType) {
      list = list.filter(b => b.truck_type_needed === activeFilters.truckType);
    }
    if (activeFilters.minBudget) {
      list = list.filter(b => (b.budget || 0) >= activeFilters.minBudget!);
    }
    if (activeFilters.maxBudget) {
      list = list.filter(b => (b.budget || Infinity) <= activeFilters.maxBudget!);
    }
    return list;
  }, [bookings, offeredIds, searchQuery, activeFilters]);

  // Truck type chips come from the loaded bookings
  const truckTypes = useMemo(
    () => Array.from(new Set(bookings.map(b => b.truck_type_needed).filter(Boolean))),
    [bookings],
  );

  const hasActiveFilters = Object.keys(activeFilters).length > 0;

  const openFilters = () => {
    setFPickup(activeFilters.pickupLocation || '');
    setFDropoff(activeFilters.dropoffLocation || '');
    setFTruck(activeFilters.truckType || '');
    setFMin(activeFilters.minBudget ? String(activeFilters.minBudget) : '');
    setFMax(activeFilters.maxBudget ? String(activeFilters.maxBudget) : '');
    setShowFilters(true);
  };

  const applyFilters = () => {
    const f: Filters = {};
    if (fPickup.trim()) f.pickupLocation = fPickup.trim();
    if (fDropoff.trim()) f.dropoffLocation = fDropoff.trim();
    if (fTruck) f.truckType = fTruck;
    const min = parseInt(fMin.replace(/[^0-9]/g, ''), 10);
    const max = parseInt(fMax.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(min) && min > 0) f.minBudget = min;
    if (!isNaN(max) && max > 0) f.maxBudget = max;
    setActiveFilters(f);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFPickup(''); setFDropoff(''); setFTruck(''); setFMin(''); setFMax('');
    setActiveFilters({});
    setShowFilters(false);
  };

  const handleSendOfferToCompany = (bookingId: string) =>
    navigation.navigate('SendOfferCompany', { bookingId });

  const handleAssignToDriver = (bookingId: string) =>
    navigation.navigate('SendOfferDriver', { bookingId });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Bookings</Text>
        <Text style={styles.loadingSubtitle}>Please wait...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Header */}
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
            <Text style={styles.headerTitle}>Available Bookings</Text>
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Search + filter */}
        <View style={styles.searchRow}>
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={20} color={C.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by city or goods..."
              placeholderTextColor={C.textMuted}
              selectionColor={C.neonGreen}
            />
            {!!searchQuery && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={C.textMuted} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={[styles.filterBtn, hasActiveFilters && styles.filterBtnActive]}
            onPress={openFilters}
          >
            <Ionicons
              name="filter"
              size={22}
              color={hasActiveFilters ? C.bg : C.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.countText}>
          <Text style={styles.countNum}>{filteredBookings.length}</Text> bookings found
        </Text>

        {/* List */}
        {filteredBookings.length === 0 ? (
          <View style={styles.emptyBlock}>
            <View style={styles.emptyIconWrap}>
              <MaterialCommunityIcons name="package-variant" size={28} color={C.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>
              {searchQuery || hasActiveFilters
                ? 'No bookings match your search'
                : 'No available bookings at the moment'}
            </Text>
            <Text style={styles.emptySub}>Check back later for new loads.</Text>
          </View>
        ) : (
          filteredBookings.map(booking => (
            <View key={booking.id} style={styles.card}>
              <Text style={styles.route}>
                {booking.pickup_location} → {booking.dropoff_location}
              </Text>

              <View style={styles.metaRow}>
                <Ionicons name="calendar-outline" size={16} color={C.textMuted} />
                <Text style={styles.metaText}>Pickup: {formatDate(booking.pickup_date)}</Text>
              </View>
              <View style={styles.metaRow}>
                <Ionicons name="cube-outline" size={16} color={C.textMuted} />
                <Text style={styles.metaText}>{booking.goods_type}, {booking.weight} tons</Text>
              </View>
              <View style={styles.metaRow}>
                <MaterialCommunityIcons name="truck-outline" size={16} color={C.textMuted} />
                <Text style={styles.metaText}>
                  Truck needed: {booking.truck_type_needed || 'Any'}
                  {booking.body_type ? ` • ${booking.body_type}` : ''}
                </Text>
              </View>
              {!!booking.budget && (
                <View style={styles.metaRow}>
                  <Ionicons name="cash-outline" size={16} color={C.neonGreen} />
                  <Text style={styles.budgetText}>Budget: PKR {booking.budget.toLocaleString()}</Text>
                </View>
              )}

              <View style={styles.postedRow}>
                <Ionicons name="business-outline" size={13} color={C.textMuted} />
                <Text style={styles.postedText}>Posted by: {booking.company_name}</Text>
              </View>

              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.btn} onPress={() => handleSendOfferToCompany(booking.id)}>
                  <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.btnGrad}>
                    <Ionicons name="business-outline" size={15} color="#fff" />
                    <Text style={styles.btnText}>Send to Company</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btn} onPress={() => handleAssignToDriver(booking.id)}>
                  <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.btnGrad}>
                    <Ionicons name="person-outline" size={15} color={C.bg} />
                    <Text style={styles.btnTextDark}>Assign to Driver</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              <Text style={styles.helper}>
                Send to Company: Quote price to company • Assign to Driver: Directly assign to your driver
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* Filter modal */}
      <Modal visible={showFilters} transparent animationType="slide" onRequestClose={() => setShowFilters(false)}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Filter Bookings</Text>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Pickup Location</Text>
                <TextInput
                  style={styles.inputField}
                  value={fPickup}
                  onChangeText={setFPickup}
                  placeholder="e.g. Karachi"
                  placeholderTextColor={C.textMuted}
                  selectionColor={C.neonGreen}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Dropoff Location</Text>
                <TextInput
                  style={styles.inputField}
                  value={fDropoff}
                  onChangeText={setFDropoff}
                  placeholder="e.g. Lahore"
                  placeholderTextColor={C.textMuted}
                  selectionColor={C.neonGreen}
                />
              </View>

              {truckTypes.length > 0 && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Truck Type</Text>
                  <View style={styles.chipsWrap}>
                    {truckTypes.map(t => {
                      const active = fTruck === t;
                      return (
                        <TouchableOpacity
                          key={t}
                          style={[styles.chip, active && styles.chipActive]}
                          onPress={() => setFTruck(active ? '' : t)}
                        >
                          <Text style={[styles.chipText, active && styles.chipTextActive]}>{t}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              <View style={[styles.inputGroup, styles.budgetRow]}>
                <View style={[styles.budgetCol, { marginRight: 6 }]}>
                  <Text style={styles.inputLabel}>Min Budget (PKR)</Text>
                  <TextInput
                    style={styles.inputField}
                    value={fMin}
                    onChangeText={setFMin}
                    placeholder="0"
                    placeholderTextColor={C.textMuted}
                    keyboardType="numeric"
                    selectionColor={C.neonGreen}
                  />
                </View>
                <View style={[styles.budgetCol, { marginLeft: 6 }]}>
                  <Text style={styles.inputLabel}>Max Budget (PKR)</Text>
                  <TextInput
                    style={styles.inputField}
                    value={fMax}
                    onChangeText={setFMax}
                    placeholder="Any"
                    placeholderTextColor={C.textMuted}
                    keyboardType="numeric"
                    selectionColor={C.neonGreen}
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={clearFilters}>
                <Text style={styles.cancelBtnText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={applyFilters}>
                <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.saveBtnGrad}>
                  <Text style={styles.saveBtnText}>Apply Filters</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default AvailableBookings;
