import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Modal,
  Alert, ActivityIndicator, StatusBar, Platform, KeyboardAvoidingView, Linking,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import QRCode from 'react-native-qrcode-svg';
import Clipboard from '@react-native-clipboard/clipboard';
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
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

// 👉 Replace with your real activation page / deep link base
const ACTIVATION_BASE_URL = 'https://yourapp.com/driver/activate';

const EXPERIENCE_OPTIONS = ['0-1 years', '1-3 years', '3-5 years', '5-10 years', '10+ years'];

interface FormData {
  name: string;
  phone: string;
  license: string;
  experience: string;
  address: string;
}

interface DriverInfo {
  name: string;
  phone: string;
  password: string;
  link: string;
  shortLink: string;
}

// ── Minimal base64 encoder (Hermes has no btoa) ───────────────────────
const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const base64Encode = (input: string): string => {
  let output = '';
  let i = 0;
  while (i < input.length) {
    const c1 = input.charCodeAt(i++);
    const c2 = i < input.length ? input.charCodeAt(i++) : NaN;
    const c3 = i < input.length ? input.charCodeAt(i++) : NaN;
    const e1 = c1 >> 2;
    const e2 = ((c1 & 3) << 4) | (isNaN(c2) ? 0 : c2 >> 4);
    const e3 = isNaN(c2) ? 64 : (((c2 & 15) << 2) | (isNaN(c3) ? 0 : c3 >> 6));
    const e4 = isNaN(c3) ? 64 : c3 & 63;
    output += BASE64_CHARS[e1] + BASE64_CHARS[e2] + BASE64_CHARS[e3] + BASE64_CHARS[e4];
  }
  return output;
};

const FieldLabel: React.FC<{ label: string; required?: boolean }> = ({ label, required }) => (
  <Text style={styles.fieldLabel}>
    {label}{required ? <Text style={{ color: C.red }}> *</Text> : null}
  </Text>
);

const AddDriver: React.FC = () => {
  const navigation = useNavigation();
  const ownerId = auth().currentUser?.uid || '';

  const [loading, setLoading] = useState(false);
  const [driverAdded, setDriverAdded] = useState(false);
  const [driverInfo, setDriverInfo] = useState<DriverInfo | null>(null);
  const [showExpModal, setShowExpModal] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    name: '', phone: '', license: '', experience: '', address: '',
  });

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 8; i++) password += chars.charAt(Math.floor(Math.random() * chars.length));
    return password;
  };

  const formatPhoneForWhatsApp = (phone: string) => {
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = '92' + cleaned.substring(1);
    if (!cleaned.startsWith('92')) cleaned = '92' + cleaned;
    return cleaned;
  };

  const cleanToken = (token: string) =>
    token.replace(/[+/=]/g, (m) => (m === '+' ? '-' : m === '/' ? '_' : ''));

  const shortenUrl = async (longUrl: string): Promise<string> => {
    try {
      const response = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`);
      const shortUrl = await response.text();
      return shortUrl && shortUrl.startsWith('http') ? shortUrl : longUrl;
    } catch (error) {
      console.error('URL shortening failed:', error);
      return longUrl;
    }
  };

  const sendWhatsAppInvite = async (phone: string, name: string, password: string, link: string, shortLink: string) => {
    const formattedPhone = formatPhoneForWhatsApp(phone);
    const finalLink = shortLink || link;

    const message = `*🚛 DRIVER INVITATION*

Hello *${name}*,

You have been added as a driver!

*📱 Your Details:*
Phone: ${phone}
Password: ${password}

*🔗 ACTIVATION LINK:*

${finalLink}

*⚠️ IMPORTANT:*
1. *TAP* the blue link above to activate
2. If link doesn't open, *COPY* the link
3. Paste in your browser and open

After activation, set your new password and start driving!

*Truck Booking System*`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappLink = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

    try {
      await Linking.openURL(whatsappLink);
    } catch (error) {
      Alert.alert('Error', 'Could not open WhatsApp. Is it installed?');
    }
  };

  const handleSubmit = async () => {
    if (!ownerId) {
      Alert.alert('Error', 'Please login first');
      return;
    }
    if (!formData.name || !formData.phone || !formData.license || !formData.experience) {
      Alert.alert('Missing fields', 'Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const tempPassword = generatePassword();
      const driverEmail = `${formData.phone.replace(/\D/g, '')}@driver.truckbook.com`;

      const userCredential = await auth().createUserWithEmailAndPassword(driverEmail, tempPassword);
      const driverUid = userCredential.user.uid;

      const rawToken = `${driverUid}:${Date.now()}:${ownerId}`;
      const encodedToken = base64Encode(rawToken);
      const cleanInviteToken = cleanToken(encodedToken);

      const driverData = {
        uid: driverUid,
        owner_id: ownerId,
        name: formData.name,
        phone: formData.phone,
        license_number: formData.license,
        experience: formData.experience,
        address: formData.address,
        role: 'driver',
        status: 'pending_activation',
        created_at: firestore.FieldValue.serverTimestamp(),
        email: driverEmail,
        invite_token: cleanInviteToken,
        invite_sent: false,
        temp_password: tempPassword,
      };

      await firestore().collection('drivers').doc(driverUid).set(driverData);

      const encodedPhone = encodeURIComponent(formData.phone);
      const originalLink = `${ACTIVATION_BASE_URL}?token=${cleanInviteToken}&phone=${encodedPhone}`;
      const shortLink = await shortenUrl(originalLink);

      setDriverInfo({
        name: formData.name,
        phone: formData.phone,
        password: tempPassword,
        link: originalLink,
        shortLink,
      });

      await sendWhatsAppInvite(formData.phone, formData.name, tempPassword, originalLink, shortLink);

      await firestore().collection('drivers').doc(driverUid).update({
        invite_sent: true,
        invite_sent_at: firestore.FieldValue.serverTimestamp(),
        invite_link: originalLink,
        short_link: shortLink,
      });

      setDriverAdded(true);
    } catch (error: any) {
      console.error('Error adding driver:', error);
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Error', 'Driver with this phone number already exists');
      } else {
        Alert.alert('Error', `❌ Failed to add driver: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const resendInvite = () => {
    if (driverInfo) {
      sendWhatsAppInvite(driverInfo.phone, driverInfo.name, driverInfo.password, driverInfo.link, driverInfo.shortLink);
    }
  };

  const copyLinkToClipboard = () => {
    if (driverInfo) {
      Clipboard.setString(driverInfo.shortLink || driverInfo.link);
      Alert.alert('Copied', 'Link copied! Share with driver');
    }
  };

  // ── Success screen ────────────────────────────────────────────────
  if (driverAdded && driverInfo) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />

        <View style={styles.headerWrapper}>
          <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <View style={styles.backBtnInner}>
                <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
              </View>
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Add Driver</Text>
            </View>
            <View style={{ width: 40 }} />
          </LinearGradient>
          <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.successCard}>
            <LinearGradient colors={[C.neonGreen, C.accent]} style={styles.successIconRing}>
              <Ionicons name="checkmark" size={36} color="#0D1B35" />
            </LinearGradient>
            <Text style={styles.successTitle}>Driver Added Successfully! 🎉</Text>
            <Text style={styles.successSub}>WhatsApp invitation sent to {driverInfo.phone}</Text>

            {/* QR Code */}
            <View style={styles.qrCard}>
              <View style={styles.qrHeaderRow}>
                <Ionicons name="qr-code-outline" size={16} color={C.textSecondary} />
                <Text style={styles.qrHeaderText}>Scan QR Code</Text>
              </View>
              <View style={styles.qrWrap}>
                <QRCode value={driverInfo.link} size={160} backgroundColor="#fff" color="#000" />
              </View>
              <Text style={styles.qrHint}>Driver can scan with phone camera to open link</Text>
            </View>

            {/* Details */}
            <View style={styles.detailsCard}>
              <Text style={styles.detailsTitle}>📱 Driver Details:</Text>
              <Text style={styles.detailsLine}>Name: {driverInfo.name}</Text>
              <Text style={styles.detailsLine}>Phone: {driverInfo.phone}</Text>
              <Text style={styles.detailsLine}>Password: {driverInfo.password}</Text>

              <View style={styles.linkBlock}>
                <Text style={styles.linkLabel}>🔗 Activation Link (Shortened):</Text>
                <View style={styles.linkBox}>
                  <Text style={styles.linkText} numberOfLines={2}>{driverInfo.shortLink || driverInfo.link}</Text>
                </View>
                <Text style={styles.linkHint}>👆 Driver needs to TAP this link in WhatsApp</Text>
              </View>
            </View>

            {/* Actions */}
            <TouchableOpacity onPress={resendInvite} style={{ width: '100%' }}>
              <LinearGradient colors={[C.neonGreen, '#00B87E']} style={styles.actionBtn}>
                <Feather name="send" size={16} color="#0D1B35" />
                <Text style={styles.actionBtnText}>Resend WhatsApp</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtnOutline} onPress={copyLinkToClipboard}>
              <Feather name="copy" size={16} color={C.textSecondary} />
              <Text style={styles.actionBtnOutlineText}>Copy Short Link</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtnOutline} onPress={() => navigation.navigate('MyDrivers' as never)}>
              <Text style={styles.actionBtnOutlineText}>View Drivers List</Text>
            </TouchableOpacity>

            {/* Instructions */}
            <View style={styles.instructCard}>
              <Text style={styles.instructTitle}>📌 How to activate:</Text>
              <Text style={styles.instructLine}>1. Open WhatsApp message</Text>
              <Text style={styles.instructLine}>2. TAP the blue link above</Text>
              <Text style={styles.instructLine}>3. If link doesn't open, COPY and paste in browser</Text>
              <Text style={styles.instructLine}>4. Set new password and start driving!</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ── Form screen ───────────────────────────────────────────────────
  const selectedExp = formData.experience;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <View style={styles.headerWrapper}>
        <LinearGradient colors={[C.bg, C.surface]} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <View style={styles.backBtnInner}>
              <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
            </View>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Add New Driver</Text>
          </View>
          <View style={{ width: 40 }} />
        </LinearGradient>
        <LinearGradient colors={[C.neonGreen, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.infoBanner}>
            <View style={styles.infoBannerIcon}>
              <Ionicons name="logo-whatsapp" size={16} color={C.neonGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoBannerTitle}>WhatsApp Invitation</Text>
              <Text style={styles.infoBannerText}>
                Driver will receive a WhatsApp message with a clickable activation link.
              </Text>
            </View>
          </View>

          {/* Name */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="Full Name" required />
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.inputField}
                value={formData.name}
                onChangeText={(t) => setFormData(prev => ({ ...prev, name: t }))}
                placeholder="Enter driver name"
                placeholderTextColor={C.textMuted}
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="WhatsApp Number" required />
            <View style={styles.inputWrap}>
              <Ionicons name="call-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.inputField}
                value={formData.phone}
                onChangeText={(t) => setFormData(prev => ({ ...prev, phone: t }))}
                placeholder="03XX-XXXXXXX"
                placeholderTextColor={C.textMuted}
                keyboardType="phone-pad"
                selectionColor={C.neonGreen}
              />
            </View>
            <Text style={styles.fieldHint}>✓ WhatsApp invitation with clickable link will be sent</Text>
          </View>

          {/* License */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="License Number" required />
            <View style={styles.inputWrap}>
              <Ionicons name="card-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.inputField}
                value={formData.license}
                onChangeText={(t) => setFormData(prev => ({ ...prev, license: t }))}
                placeholder="Enter license number"
                placeholderTextColor={C.textMuted}
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          {/* Experience */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="Experience (Years)" required />
            <TouchableOpacity style={styles.inputWrap} onPress={() => setShowExpModal(true)}>
              <MaterialCommunityIcons name="briefcase-outline" size={18} color={C.textMuted} style={styles.inputIcon} />
              <Text style={[styles.inputField, !selectedExp && { color: C.textMuted }]}>
                {selectedExp || 'Select experience'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={C.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Address */}
          <View style={styles.fieldGroup}>
            <FieldLabel label="Address" />
            <View style={[styles.inputWrap, { alignItems: 'flex-start', paddingVertical: 12 }]}>
              <Ionicons name="location-outline" size={18} color={C.textMuted} style={[styles.inputIcon, { marginTop: 2 }]} />
              <TextInput
                style={[styles.inputField, { height: 70, textAlignVertical: 'top' }]}
                value={formData.address}
                onChangeText={(t) => setFormData(prev => ({ ...prev, address: t }))}
                placeholder="Enter address"
                placeholderTextColor={C.textMuted}
                multiline
                numberOfLines={3}
                selectionColor={C.neonGreen}
              />
            </View>
          </View>

          <TouchableOpacity onPress={handleSubmit} disabled={loading}>
            <LinearGradient colors={[C.accent, C.neonBlue]} style={styles.submitBtn}>
              {loading ? (
                <ActivityIndicator size="small" color="#0D1B35" />
              ) : (
                <>
                  <Feather name="send" size={18} color="#0D1B35" />
                  <Text style={styles.submitBtnText}>ADD DRIVER & SEND INVITE</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Experience Modal */}
      <Modal visible={showExpModal} transparent animationType="fade" onRequestClose={() => setShowExpModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Select Experience</Text>
            {EXPERIENCE_OPTIONS.map(exp => (
              <TouchableOpacity
                key={exp}
                style={styles.sheetOption}
                onPress={() => { setFormData(prev => ({ ...prev, experience: exp })); setShowExpModal(false); }}
              >
                <Text style={styles.sheetOptionText}>{exp}</Text>
                {formData.experience === exp && <Ionicons name="checkmark-circle" size={20} color={C.neonGreen} />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.sheetCancelBtn} onPress={() => setShowExpModal(false)}>
              <Text style={styles.sheetCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default AddDriver;
