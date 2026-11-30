// DriverExpense/style.tsx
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
  purple: '#A78BFA',
  blue: '#3B82F6',
};

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  centerContainer: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  centerTitle: { color: C.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 14 },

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

  // Trip card
  tripCard: { borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: C.border },
  tripLabel: { color: C.textSecondary, fontSize: 11, marginBottom: 4 },
  tripRoute: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  tripPrice: { color: C.neonGreen, fontSize: 12, fontWeight: '700', marginTop: 5 },

  // Cards
  sectionCard: {
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 18, borderWidth: 1, borderColor: C.border,
    padding: 16, marginBottom: 14,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: `${C.neonGreen}1A`,
    alignItems: 'center', justifyContent: 'center', marginHorizontal: 8,
  },
  sectionTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },

  // Type grid
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  typeCell: { width: '25%', paddingHorizontal: 4, marginBottom: 8 },
  typeBtn: {
    alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 14, borderWidth: 1.5,
    borderColor: C.border, backgroundColor: C.surface,
  },
  typeName: { fontSize: 11, fontWeight: '700', marginTop: 5, color: C.textSecondary },
  limitHint: { color: C.neonBlue, fontSize: 12, fontWeight: '600', marginTop: 4 },

  // Amount
  amountLabel: { color: C.textSecondary, fontSize: 12, marginBottom: 8 },
  amountInput: {
    backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 14, color: C.textPrimary,
    fontSize: 32, fontWeight: '900', textAlign: 'center', paddingVertical: 14,
  },
  amountInputError: { borderColor: C.red },
  errorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  errorText: { color: C.red, fontSize: 12, marginHorizontal: 5, flex: 1 },

  quickRow: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 16 },
  quickBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surface,
  },
  quickBtnActive: { borderColor: C.neonGreen, backgroundColor: `${C.neonGreen}18` },
  quickText: { color: C.textSecondary, fontSize: 13, fontWeight: '800' },
  quickTextActive: { color: C.neonGreen },

  descInput: {
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, color: C.textPrimary,
    paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, marginBottom: 16,
  },

  saveBtn: { borderRadius: 14, overflow: 'hidden' },
  saveGrad: { flexDirection: 'row', paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: C.bg, fontSize: 14, fontWeight: '900', letterSpacing: 0.4, marginHorizontal: 8 },
  disabled: { opacity: 0.45 },

  // Recent
  recentRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.surface,
    borderRadius: 14, padding: 12, marginBottom: 8,
  },
  recentName: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
  recentDesc: { color: C.textSecondary, fontSize: 11, marginTop: 2 },
  recentDate: { color: C.textMuted, fontSize: 11, marginTop: 2 },
  recentAmount: { color: C.red, fontSize: 15, fontWeight: '900' },
  emptyRecent: { color: C.textMuted, fontSize: 13, textAlign: 'center', paddingVertical: 8 },
});
