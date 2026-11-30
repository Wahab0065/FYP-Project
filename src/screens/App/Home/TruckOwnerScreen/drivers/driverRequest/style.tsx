// DriverRequests/style.tsx
import { StyleSheet } from 'react-native';

// Same theme as Owner Dashboard
export const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: '#162545',
  border: 'rgba(77,217,255,0.15)',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  accent: '#3B82F6',
  green: '#00E5A0',
  red: '#EF4444',
  orange: '#F97316',
  star: '#FBBF24',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
};

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  loadingContainer: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  loadingTitle: { color: C.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 14 },
  loadingSubtitle: { color: C.textMuted, fontSize: 12, marginTop: 4 },

  // Header
  headerWrapper: { backgroundColor: C.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingBottom: 12, paddingHorizontal: 14,
  },
  backBtn: { width: 40 },
  backBtnInner: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: C.card,
    borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { color: C.textPrimary, fontSize: 18, fontWeight: '700' },
  headerSpacer: { width: 40 },
  headerLine: { height: 2 },

  scrollContent: { padding: 14, paddingBottom: 40 },

  // Info banner
  infoCard: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 18, padding: 14,
    marginBottom: 14, borderWidth: 1, borderColor: `${C.orange}55`,
  },
  infoIcon: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: `${C.orange}25`,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  infoTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  infoSub: { color: C.orange, fontSize: 12, marginTop: 2 },

  // Request card
  card: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border,
    padding: 14, marginBottom: 14,
  },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  avatarText: { color: C.bg, fontSize: 22, fontWeight: '900' },
  driverName: { color: C.textPrimary, fontSize: 17, fontWeight: '800' },
  appliedText: { color: C.textMuted, fontSize: 11, marginTop: 3 },

  detailsBox: { marginTop: 12, backgroundColor: C.surface, borderRadius: 14, padding: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  detailRowLast: { marginBottom: 0 },
  detailText: { color: C.textSecondary, fontSize: 13, marginLeft: 10, flex: 1 },

  messageBox: {
    marginTop: 10, backgroundColor: `${C.neonBlue}10`, borderRadius: 12, padding: 10,
    borderLeftWidth: 3, borderLeftColor: C.neonBlue,
  },
  messageText: { color: C.textSecondary, fontSize: 12, fontStyle: 'italic', lineHeight: 18 },

  // Buttons
  btnRow: { flexDirection: 'row', marginTop: 14 },
  btn: {
    flex: 1, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', marginHorizontal: 4,
  },
  btnOutline: { borderWidth: 1, borderColor: `${C.neonBlue}66`, backgroundColor: `${C.neonBlue}10` },
  btnOutlineText: { color: C.neonBlue, fontWeight: '800', fontSize: 12, marginLeft: 4 },
  btnAccept: { backgroundColor: C.neonGreen },
  btnAcceptText: { color: C.bg, fontWeight: '800', fontSize: 12, marginLeft: 4 },
  btnReject: { borderWidth: 1, borderColor: `${C.red}66`, backgroundColor: `${C.red}12` },
  btnRejectText: { color: C.red, fontWeight: '800', fontSize: 12, marginLeft: 4 },
  btnDisabled: { opacity: 0.5 },

  // Empty
  emptyBlock: {
    alignItems: 'center', paddingVertical: 34, backgroundColor: C.card, borderRadius: 18,
    borderWidth: 1, borderColor: C.border,
  },
  emptyIconWrap: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  emptySub: { color: C.textMuted, fontSize: 12, textAlign: 'center', paddingHorizontal: 20 },
});
