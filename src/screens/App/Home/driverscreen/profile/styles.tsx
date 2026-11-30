// DriverProfile/style.tsx
import { Platform, StyleSheet } from 'react-native';

// Theme Colors (Matching Dashboard)
export const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: '#162545',
  border: 'rgba(77,217,255,0.15)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  green: '#00E5A0',
  orange: '#F97316',
  red: '#EF4444',
  star: '#FBBF24',
};

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  centerContainer: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  centerTitle: { color: C.textPrimary, fontSize: 17, fontWeight: '800', marginTop: 14, textAlign: 'center' },
  centerSub: { color: C.textSecondary, fontSize: 13, marginTop: 6, textAlign: 'center' },
  errorIcon: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: `${C.red}1A`, alignItems: 'center', justifyContent: 'center',
  },
  primaryBtn: { borderRadius: 12, overflow: 'hidden', marginTop: 20 },
  primaryBtnGrad: { paddingHorizontal: 28, paddingVertical: 12 },
  primaryBtnText: { color: C.bg, fontWeight: '800', fontSize: 14 },

  // Header
  headerWrapper: {
    backgroundColor: C.bg,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 14, paddingHorizontal: 16 },
  backBtn: { width: 42 },
  backBtnInner: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { flex: 1, textAlign: 'center', color: C.textPrimary, fontSize: 19, fontWeight: '800' },
  headerSpacer: { width: 42 },
  headerLine: { height: 2 },

  scrollContent: { padding: 16, paddingBottom: 40 },

  // Language
  langRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 12 },
  langBox: { flexDirection: 'row', backgroundColor: C.card, borderRadius: 12, padding: 3, borderWidth: 1, borderColor: C.border },
  langBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 9 },
  langBtnActive: { backgroundColor: `${C.neonGreen}26` },
  langText: { color: C.textSecondary, fontSize: 12, fontWeight: '800' },
  langTextActive: { color: C.neonGreen },

  // Hero
  hero: { borderRadius: 22, paddingVertical: 24, alignItems: 'center', borderWidth: 1, borderColor: C.border, marginBottom: 14 },
  avatarRing: {
    width: 100, height: 100, borderRadius: 50, padding: 3, backgroundColor: `${C.neonGreen}40`, marginBottom: 12,
  },
  avatarGrad: { flex: 1, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.bg, fontSize: 40, fontWeight: '900' },
  heroName: { color: C.textPrimary, fontSize: 24, fontWeight: '900' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  ratingText: { color: C.textPrimary, fontSize: 14, fontWeight: '800', marginLeft: 5 },
  statusPill: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 5, borderRadius: 14, borderWidth: 1 },
  statusPillText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },

  // Cards
  sectionCard: {
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 18, borderWidth: 1, borderColor: C.border,
    padding: 16, marginBottom: 12,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: `${C.neonGreen}1A`,
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  sectionTitle: { color: C.textSecondary, fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },

  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  infoIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  infoLabel: { color: C.textMuted, fontSize: 11 },
  infoValue: { color: C.textPrimary, fontSize: 14, fontWeight: '600', marginTop: 1 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  gridItem: { width: '50%', paddingHorizontal: 6, marginBottom: 14 },
  gridLabel: { color: C.textMuted, fontSize: 11, marginBottom: 2 },
  gridValue: { color: C.textPrimary, fontSize: 14, fontWeight: '700' },

  statsRow: { flexDirection: 'row' },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 26, fontWeight: '900' },
  statLabel: { color: C.textMuted, fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: C.border, marginVertical: 4 },

  // Menu
  menuItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 16,
    borderWidth: 1, borderColor: C.border, padding: 12, marginBottom: 10,
  },
  menuIconBg: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuText: { flex: 1, color: C.textPrimary, fontSize: 15, fontWeight: '700' },
  menuTextDanger: { color: C.red },

  // Actions
  requestBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 4 },
  requestGrad: { flexDirection: 'row', paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  requestText: { color: C.bg, fontSize: 14, fontWeight: '900', marginLeft: 8 },
  outlineBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1,
    borderColor: C.border, backgroundColor: C.surface, paddingVertical: 14, marginTop: 10,
  },
  outlineBtnText: { color: C.textSecondary, fontSize: 14, fontWeight: '700', marginLeft: 8 },
  disabled: { opacity: 0.5 },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18,
    borderWidth: 1, borderColor: C.border, maxHeight: '88%',
  },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.border, marginBottom: 12 },
  sheetTitle: { color: C.textPrimary, fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 14 },
  inputGroup: { marginBottom: 14 },
  inputLabel: { color: C.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 6 },
  inputField: {
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, color: C.textPrimary,
    paddingHorizontal: 12, paddingVertical: 11, fontSize: 14,
  },
  toggleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  toggleText: { color: C.textSecondary, fontSize: 13, marginLeft: 8 },
  modalBtns: { flexDirection: 'row', marginTop: 6 },
  cancelBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: C.border, alignItems: 'center', marginRight: 8,
  },
  cancelBtnText: { color: C.textSecondary, fontWeight: '700' },
  saveBtn: { flex: 1, borderRadius: 12, overflow: 'hidden', marginLeft: 8 },
  saveBtnGrad: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: C.bg, fontWeight: '800' },
});