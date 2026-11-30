// AddExpense/style.tsx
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

  centerContainer: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  centerTitle: { color: C.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 14 },
  centerSub: { color: C.textMuted, fontSize: 12, marginTop: 4 },
  backHomeBtn: {
    marginTop: 16, backgroundColor: C.accent, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12,
  },
  backHomeText: { color: C.bg, fontWeight: '800' },

  // Header
  headerWrapper: {
    backgroundColor: C.bg,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingBottom: 14, paddingHorizontal: 16,
  },
  backBtn: { width: 42 },
  backBtnInner: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { color: C.textPrimary, fontSize: 19, fontWeight: '800' },
  headerSpacer: { width: 42 },
  headerLine: { height: 2 },

  scrollContent: { padding: 16, paddingBottom: 40 },

  // Trip info
  tripCard: { borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: C.border },
  tripRoute: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  tripMeta: { color: C.textSecondary, fontSize: 12, marginTop: 4 },
  tripStatus: { color: C.neonGreen, fontWeight: '800', textTransform: 'capitalize' },

  // Limits banner
  limitCard: {
    flexDirection: 'row', borderRadius: 16, padding: 12, marginBottom: 18, borderWidth: 1,
    backgroundColor: `${C.star}12`, borderColor: `${C.star}55`,
  },
  limitBody: { flex: 1, marginLeft: 10 },
  limitTitle: { color: C.star, fontSize: 13, fontWeight: '800' },
  limitText: { color: C.textSecondary, fontSize: 12, marginTop: 2 },

  // Form
  group: { marginBottom: 18 },
  label: { color: C.textPrimary, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  helper: { color: C.textMuted, fontSize: 11, marginTop: 6 },
  helperAccent: { color: C.neonBlue, fontSize: 12, marginTop: 8, fontWeight: '600' },

  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 13, paddingVertical: 9, borderRadius: 16, borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surface, marginRight: 8, marginBottom: 8,
  },
  chipActive: { backgroundColor: `${C.neonGreen}22`, borderColor: C.neonGreen },
  chipText: { color: C.textSecondary, fontSize: 13, fontWeight: '700' },
  chipTextActive: { color: C.neonGreen },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderWidth: 1.5,
    borderColor: C.border, borderRadius: 14, paddingHorizontal: 12,
  },
  inputWrapError: { borderColor: C.red },
  inputWrapTop: { alignItems: 'flex-start', paddingTop: 12 },
  input: { flex: 1, color: C.textPrimary, paddingVertical: 12, paddingHorizontal: 8, fontSize: 15 },
  textArea: { minHeight: 80, textAlignVertical: 'top', paddingTop: 0 },

  errorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  errorText: { color: C.red, fontSize: 12, marginLeft: 5, flex: 1 },

  dateQuickRow: { flexDirection: 'row', marginTop: 8 },
  dateQuick: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surface, marginRight: 8,
  },
  dateQuickActive: { borderColor: C.neonGreen, backgroundColor: `${C.neonGreen}18` },
  dateQuickText: { color: C.textSecondary, fontSize: 12, fontWeight: '700' },
  dateQuickTextActive: { color: C.neonGreen },

  saveBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 6 },
  saveGrad: { paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: C.bg, fontSize: 15, fontWeight: '900', letterSpacing: 0.4 },
  disabled: { opacity: 0.45 },
});
