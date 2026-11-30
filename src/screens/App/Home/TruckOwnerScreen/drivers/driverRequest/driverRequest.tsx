// DriverRequests/index.tsx

import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StatusBar, Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import styles, { C } from './style';

const OWNERS_COL = 'truckowners';

interface HiringRequest {
  id: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  driverLicense: string;
  driverCurrentCity: string;
  driverExperience: number | string;
  message?: string;
  createdAt?: Date;
}

// Works with both `exists` (property) and `exists()` (method) versions of RN Firebase
const docExists = (d: any): boolean =>
  typeof d?.exists === 'function' ? d.exists() : !!d?.exists;

const DriverRequests: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const ownerId = auth().currentUser?.uid || '';

  const [requests, setRequests] = useState<HiringRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // ── Realtime pending requests ──
  useEffect(() => {
    if (!ownerId) {
      setLoading(false);
      return;
    }

    const unsub = firestore()
      .collection('driver_hiring_requests')
      .where('ownerId', '==', ownerId)
      .where('status', '==', 'pending')
      .onSnapshot(
        snap => {
          const list: HiringRequest[] = snap.docs.map(d => {
            const data: any = d.data();
            return {
              id: d.id,
              driverId: data.driverId,
              driverName: data.driverName || 'Unknown Driver',
              driverPhone: data.driverPhone || 'N/A',
              driverLicense: data.driverLicense || 'N/A',
              driverCurrentCity: data.driverCurrentCity || 'N/A',
              driverExperience: data.driverExperience ?? 0,
              message: data.message,
              createdAt: data.createdAt?.toDate?.(),
            };
          });
          list.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
          setRequests(list);
          setLoading(false);
        },
        err => {
          console.error('Error loading requests:', err);
          setLoading(false);
        },
      );

    return () => unsub();
  }, [ownerId]);

  // Find the driver document (drivers first, then users)
  const getDriverRef = async (driverId: string) => {
    for (const col of ['drivers', 'users']) {
      const ref = firestore().collection(col).doc(driverId);
      const snap = await ref.get();
      if (docExists(snap)) return ref;
    }
    return null;
  };

  const sendNotification = async (
    userId: string,
    type: string,
    title: string,
    message: string,
    relatedId: string,
  ) => {
    try {
      await firestore().collection('notifications').add({
        user_id: userId,
        type,
        title,
        message,
        related_id: relatedId,
        read: false,
        created_at: firestore.FieldValue.serverTimestamp(),
      });
    } catch (e) {
      console.error('notification failed:', e);
    }
  };

  const getOwnerName = async (): Promise<string> => {
    try {
      const snap = await firestore().collection(OWNERS_COL).doc(ownerId).get();
      const d: any = snap.data();
      return d?.name || d?.owner_name || auth().currentUser?.displayName || 'Owner';
    } catch {
      return auth().currentUser?.displayName || 'Owner';
    }
  };

  // ── Accept ──
  const handleAccept = async (request: HiringRequest) => {
    setProcessingId(request.id);
    try {
      const ownerName = await getOwnerName();
      const driverRef = await getDriverRef(request.driverId);
      if (!driverRef) {
        Alert.alert('Error', 'Driver account not found in Firebase.');
        return;
      }

      const batch = firestore().batch();

      batch.update(firestore().collection('driver_hiring_requests').doc(request.id), {
        status: 'accepted',
        respondedAt: firestore.FieldValue.serverTimestamp(),
      });

      // Both field name conventions for compatibility
      batch.update(driverRef, {
        ownerId,
        owner_id: ownerId,
        ownerName,
        owner_name: ownerName,
        status: 'available',
        isApproved: true,
        appliedToOwnerId: null,
        approvedAt: firestore.FieldValue.serverTimestamp(),
      });

      await batch.commit();

      await sendNotification(
        request.driverId,
        'offer-accepted',
        'Request Accepted! 🎉',
        `${ownerName} has accepted your request to join their fleet. You can now accept trips!`,
        request.id,
      );

      Alert.alert('Success', `${request.driverName} has been added to your fleet`, [
        { text: 'View Drivers', onPress: () => navigation.navigate('MyDrivers') },
        { text: 'OK', style: 'cancel' },
      ]);
    } catch (error: any) {
      console.error('Error accepting request:', error);
      Alert.alert('Error', `Failed to accept request: ${error?.message || ''}`);
    } finally {
      setProcessingId(null);
    }
  };

  // ── Reject ──
  const rejectRequest = async (request: HiringRequest) => {
    setProcessingId(request.id);
    try {
      const ownerName = await getOwnerName();
      const driverRef = await getDriverRef(request.driverId);

      const batch = firestore().batch();
      batch.update(firestore().collection('driver_hiring_requests').doc(request.id), {
        status: 'rejected',
        respondedAt: firestore.FieldValue.serverTimestamp(),
      });
      if (driverRef) {
        batch.update(driverRef, { status: 'pending-owner', appliedToOwnerId: null });
      }
      await batch.commit();

      await sendNotification(
        request.driverId,
        'offer-rejected',
        'Request Update',
        `${ownerName} has not accepted your request at this time. You can continue looking for other owners.`,
        request.id,
      );
    } catch (error: any) {
      console.error('Error rejecting request:', error);
      Alert.alert('Error', 'Failed to reject request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = (request: HiringRequest) => {
    Alert.alert('Reject Request', `Reject request from ${request.driverName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reject', style: 'destructive', onPress: () => rejectRequest(request) },
    ]);
  };

  const handleViewProfile = (driverId: string) => {
    navigation.navigate('DriverHistory', { id: driverId });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.neonGreen} />
        <Text style={styles.loadingTitle}>Loading Requests</Text>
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
            <Text style={styles.headerTitle}>Driver Requests</Text>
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Info banner */}
        <LinearGradient colors={[`${C.orange}25`, `${C.orange}08`]} style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons name="person-add-outline" size={22} color={C.orange} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoTitle}>Pending Driver Requests</Text>
            <Text style={styles.infoSub}>
              {requests.length} driver{requests.length !== 1 ? 's' : ''} want
              {requests.length === 1 ? 's' : ''} to join your fleet
            </Text>
          </View>
        </LinearGradient>

        {requests.length === 0 ? (
          <View style={styles.emptyBlock}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="person-add-outline" size={28} color={C.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No pending requests</Text>
            <Text style={styles.emptySub}>Drivers will appear here when they send requests</Text>
          </View>
        ) : (
          requests.map(request => {
            const busy = processingId === request.id;
            return (
              <View key={request.id} style={styles.card}>
                <View style={styles.topRow}>
                  <LinearGradient colors={[C.neonGreen, C.neonBlue]} style={styles.avatar}>
                    <Text style={styles.avatarText}>{request.driverName.charAt(0).toUpperCase()}</Text>
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.driverName}>{request.driverName}</Text>
                    <Text style={styles.appliedText}>
                      Applied: {request.createdAt ? request.createdAt.toLocaleDateString('en-PK') : 'N/A'}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailsBox}>
                  <View style={styles.detailRow}>
                    <Ionicons name="call-outline" size={15} color={C.textMuted} />
                    <Text style={styles.detailText}>{request.driverPhone}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="document-text-outline" size={15} color={C.textMuted} />
                    <Text style={styles.detailText}>License: {request.driverLicense}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Ionicons name="location-outline" size={15} color={C.textMuted} />
                    <Text style={styles.detailText}>City: {request.driverCurrentCity}</Text>
                  </View>
                  <View style={[styles.detailRow, styles.detailRowLast]}>
                    <Ionicons name="star-outline" size={15} color={C.textMuted} />
                    <Text style={styles.detailText}>Experience: {request.driverExperience} years</Text>
                  </View>
                </View>

                {!!request.message && (
                  <View style={styles.messageBox}>
                    <Text style={styles.messageText}>"{request.message}"</Text>
                  </View>
                )}

                <View style={styles.btnRow}>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnOutline]}
                    onPress={() => handleViewProfile(request.driverId)}
                  >
                    <Ionicons name="eye-outline" size={15} color={C.neonBlue} />
                    <Text style={styles.btnOutlineText}>Profile</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btn, styles.btnAccept, busy && styles.btnDisabled]}
                    onPress={() => handleAccept(request)}
                    disabled={busy}
                  >
                    {busy ? (
                      <ActivityIndicator size="small" color={C.bg} />
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={16} color={C.bg} />
                        <Text style={styles.btnAcceptText}>Accept</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.btn, styles.btnReject, busy && styles.btnDisabled]}
                    onPress={() => handleReject(request)}
                    disabled={busy}
                  >
                    <Ionicons name="close-circle-outline" size={16} color={C.red} />
                    <Text style={styles.btnRejectText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

export default DriverRequests;
