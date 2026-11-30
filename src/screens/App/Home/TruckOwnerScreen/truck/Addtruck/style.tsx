// AddTruck/style.ts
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
  // ── Layout ─────────────────────────────────────────────────────────────────
  container: { flex: 1, backgroundColor: C.bg },

  // ── Loading ────────────────────────────────────────────────────────────────
  loadingContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingTitle: { fontSize: 14, color: C.textMuted, marginTop: 4 },

  // ── Header ─────────────────────────────────────────────────────────────────
  headerWrapper: {
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 54 : 44,
    paddingBottom: 14,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: C.border,
    justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3 },
  headerLine: { height: 1.5, width: '100%', opacity: 0.6 },

  // ── Scroll ─────────────────────────────────────────────────────────────────
  scrollContent: { padding: 16, paddingBottom: 40 },

  // ── Info banner ───────────────────────────────────────────────────────────
  infoBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(77,217,255,0.08)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.20)',
    borderRadius: 14, padding: 12, marginBottom: 18,
  },
  infoBannerIcon: {
    width: 30, height: 30, borderRadius: 10,
    backgroundColor: 'rgba(77,217,255,0.12)', justifyContent: 'center', alignItems: 'center',
  },
  infoBannerText: { fontSize: 12, fontWeight: '700', color: C.textSecondary, flex: 1 },

  // ── Fields ─────────────────────────────────────────────────────────────────
  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: C.textSecondary, marginBottom: 8 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.card, borderWidth: 1, borderColor: 'rgba(77,217,255,0.15)',
    borderRadius: 13, paddingHorizontal: 14, paddingVertical: 13,
  },
  inputIcon: { marginRight: 2 },
  inputField: { flex: 1, fontSize: 14, color: C.textPrimary, padding: 0 },

  row2: { flexDirection: 'row', gap: 12 },

  colorDot: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  },
  colorDotFill: { width: '100%', height: '100%', backgroundColor: C.accent },

  // ── Note ──────────────────────────────────────────────────────────────────
  noteCard: {
    backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14, padding: 14, marginTop: 4, marginBottom: 20,
  },
  noteText: { fontSize: 12, color: C.textMuted, lineHeight: 18 },

  // ── Buttons ───────────────────────────────────────────────────────────────
  btnRow: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', paddingVertical: 15,
    borderRadius: 13, alignItems: 'center', borderWidth: 1, borderColor: C.border,
  },
  cancelBtnText: { color: C.textSecondary, fontSize: 14, fontWeight: '700' },
  saveBtn: { flex: 1, borderRadius: 13, overflow: 'hidden' },
  saveBtnGrad: { paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#0D1B35', fontSize: 14, fontWeight: '800', letterSpacing: 0.3 },

  // ── Bottom sheet modal ────────────────────────────────────────────────────
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  bottomSheet: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 26, borderTopRightRadius: 26,
    padding: 20, borderWidth: 1, borderColor: C.border,
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: C.border, alignSelf: 'center', marginBottom: 18 },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: C.textPrimary, textAlign: 'center', marginBottom: 14 },
  sheetOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  sheetOptionIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  sheetOptionText: { fontSize: 14, fontWeight: '700', color: C.textPrimary },
  sheetOptionSub: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  sheetCancelBtn: {
    marginTop: 14, paddingVertical: 14, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14,
    borderWidth: 1, borderColor: C.border,
  },
  sheetCancelText: { fontSize: 14, fontWeight: '700', color: C.textSecondary },
});

export default styles;