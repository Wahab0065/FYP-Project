// AddDriver/style.ts
import { StyleSheet, Platform } from 'react-native';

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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  // ── Header ─────────────────────────────────────────────────────────────────
  headerWrapper: {
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 54 : 44, paddingBottom: 14,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: C.border,
    justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3 },
  headerLine: { height: 1.5, width: '100%', opacity: 0.6 },

  // ── Scroll ─────────────────────────────────────────────────────────────────
  scrollContent: { padding: 16, paddingBottom: 40 },

  // ── Info banner ───────────────────────────────────────────────────────────
  infoBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: 'rgba(0,229,160,0.08)', borderWidth: 1, borderColor: 'rgba(0,229,160,0.20)',
    borderRadius: 14, padding: 12, marginBottom: 18,
  },
  infoBannerIcon: {
    width: 30, height: 30, borderRadius: 10, marginTop: 1,
    backgroundColor: 'rgba(0,229,160,0.12)', justifyContent: 'center', alignItems: 'center',
  },
  infoBannerTitle: { fontSize: 12, fontWeight: '800', color: C.neonGreen },
  infoBannerText: { fontSize: 11, color: C.textSecondary, marginTop: 2, lineHeight: 16 },

  // ── Fields ─────────────────────────────────────────────────────────────────
  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: C.textSecondary, marginBottom: 8 },
  fieldHint: { fontSize: 10, color: C.neonGreen, marginTop: 6 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.card, borderWidth: 1, borderColor: 'rgba(77,217,255,0.15)',
    borderRadius: 13, paddingHorizontal: 14, paddingVertical: 13,
  },
  inputIcon: { marginRight: 2 },
  inputField: { flex: 1, fontSize: 14, color: C.textPrimary, padding: 0 },

  // ── Submit button ─────────────────────────────────────────────────────────
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 16, borderRadius: 14, marginTop: 6,
  },
  submitBtnText: { fontSize: 13, fontWeight: '800', color: '#0D1B35', letterSpacing: 0.4 },

  // ── Bottom sheet modal ────────────────────────────────────────────────────
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  bottomSheet: {
    backgroundColor: C.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    padding: 20, borderWidth: 1, borderColor: C.border, paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: C.border, alignSelf: 'center', marginBottom: 18 },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: C.textPrimary, textAlign: 'center', marginBottom: 14 },
  sheetOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  sheetOptionText: { fontSize: 14, color: C.textPrimary, fontWeight: '500' },
  sheetCancelBtn: {
    marginTop: 16, paddingVertical: 14, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, borderWidth: 1, borderColor: C.border,
  },
  sheetCancelText: { fontSize: 15, fontWeight: '700', color: C.textSecondary },

  // ── Success screen ────────────────────────────────────────────────────────
  successCard: {
    backgroundColor: 'rgba(0,229,160,0.05)', borderWidth: 1, borderColor: 'rgba(0,229,160,0.2)',
    borderRadius: 22, padding: 20, alignItems: 'center',
  },
  successIconRing: {
    width: 76, height: 76, borderRadius: 38, justifyContent: 'center', alignItems: 'center', marginBottom: 14,
  },
  successTitle: { fontSize: 18, fontWeight: '900', color: C.neonGreen, textAlign: 'center', marginBottom: 6 },
  successSub: { fontSize: 12, color: C.textSecondary, textAlign: 'center', marginBottom: 18 },

  // QR
  qrCard: {
    width: '100%', backgroundColor: C.surface, borderRadius: 16, padding: 16,
    alignItems: 'center', marginBottom: 14, borderWidth: 1, borderColor: C.border,
  },
  qrHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  qrHeaderText: { fontSize: 12, fontWeight: '700', color: C.textSecondary },
  qrWrap: { backgroundColor: '#fff', padding: 10, borderRadius: 12 },
  qrHint: { fontSize: 10, color: C.textMuted, marginTop: 10, textAlign: 'center' },

  // Details
  detailsCard: {
    width: '100%', backgroundColor: C.surface, borderRadius: 16, padding: 16,
    marginBottom: 14, borderWidth: 1, borderColor: C.border,
  },
  detailsTitle: { fontSize: 13, fontWeight: '800', color: C.textPrimary, marginBottom: 8 },
  detailsLine: { fontSize: 12, color: C.textSecondary, marginTop: 2 },
  linkBlock: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  linkLabel: { fontSize: 12, fontWeight: '700', color: C.textPrimary, marginBottom: 6 },
  linkBox: {
    backgroundColor: 'rgba(77,217,255,0.08)', borderRadius: 10, padding: 10,
    borderWidth: 1, borderColor: 'rgba(77,217,255,0.2)', marginBottom: 6,
  },
  linkText: { fontSize: 11, color: C.accent, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  linkHint: { fontSize: 10, color: C.textMuted },

  // Action buttons
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: 13, width: '100%', marginBottom: 10,
  },
  actionBtnText: { fontSize: 13, fontWeight: '800', color: '#0D1B35' },
  actionBtnOutline: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: 13, width: '100%', marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: C.border,
  },
  actionBtnOutlineText: { fontSize: 13, fontWeight: '700', color: C.textSecondary },

  // Instructions
  instructCard: {
    width: '100%', backgroundColor: 'rgba(251,191,36,0.08)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.25)',
    borderRadius: 14, padding: 14, marginTop: 6,
  },
  instructTitle: { fontSize: 11, fontWeight: '800', color: C.yellow, marginBottom: 6 },
  instructLine: { fontSize: 11, color: '#E8D9B0', marginTop: 3, lineHeight: 16 },
});

export default styles;