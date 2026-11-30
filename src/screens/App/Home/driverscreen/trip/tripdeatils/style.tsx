// DriverTripDetails/style.tsx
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

  // Route
  routeCard: { borderRadius: 18, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  routeTitle: { color: C.textSecondary, fontSize: 12, marginBottom: 8 },
  routeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  routeCol: { flex: 1 },
  routeColRight: { flex: 1, alignItems: 'flex-end' },
  routeLabel: { color: C.textSecondary, fontSize: 10, marginBottom: 2 },
  routeCity: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
  routeArrow: { marginHorizontal: 8 },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  dateText: { color: C.textSecondary, fontSize: 12, marginHorizontal: 6 },

  // Cards
  sectionCard: {
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 18, borderWidth: 1, borderColor: C.border,
    padding: 16, marginBottom: 12,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: `${C.neonGreen}1A`,
    alignItems: 'center', justifyContent: 'center', marginHorizontal: 8,
  },
  sectionTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '800', flexShrink: 1 },

  // Status box
  statusBox: { borderRadius: 14, padding: 12, borderWidth: 1, marginBottom: 14 },
  statusMain: { fontSize: 14, fontWeight: '800' },
  statusSub: { color: C.textSecondary, fontSize: 12, marginTop: 3 },
  trackingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  trackingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.neonGreen, marginHorizontal: 5 },
  trackingText: { color: C.neonGreen, fontSize: 11, fontWeight: '700' },

  actionBtn: { borderRadius: 14, overflow: 'hidden', marginBottom: 10 },
  actionGrad: { flexDirection: 'row', paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  actionText: { color: C.bg, fontSize: 14, fontWeight: '900', letterSpacing: 0.4, marginHorizontal: 8 },
  disabled: { opacity: 0.5 },

  // Info
  infoBlock: { marginBottom: 14 },
  infoLabel: { color: C.textMuted, fontSize: 11, marginBottom: 3 },
  infoValue: { color: C.textPrimary, fontSize: 14, fontWeight: '700' },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 12 },
  goodsRow: { flexDirection: 'row', alignItems: 'center' },
  goodsIcon: { marginHorizontal: 10 },

  payLabel: { color: C.textSecondary, fontSize: 12, marginBottom: 4 },
  payValue: { color: C.green, fontSize: 30, fontWeight: '900' },
  payNote: { color: C.textMuted, fontSize: 11, marginTop: 6, lineHeight: 16 },

  contactRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  callBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.neonGreen, paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 14,
  },
  callText: { color: C.bg, fontWeight: '800', fontSize: 12, marginHorizontal: 5 },

  // Expenses
  addBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: `${C.neonBlue}20`, paddingHorizontal: 12,
    paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: `${C.neonBlue}55`,
  },
  addBtnText: { color: C.neonBlue, fontWeight: '800', fontSize: 11, marginHorizontal: 4 },
  emptyText: { color: C.textMuted, textAlign: 'center', paddingVertical: 14, fontSize: 13 },
  expenseRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.surface,
    borderRadius: 12, padding: 10, marginBottom: 8,
  },
  expenseType: { color: C.textPrimary, fontSize: 13, fontWeight: '700' },
  expenseDesc: { color: C.textSecondary, fontSize: 11, marginTop: 2 },
  expenseAmount: { color: C.red, fontWeight: '800', fontSize: 13 },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border,
  },
  totalLabel: { color: C.textSecondary, fontSize: 13 },
  totalValue: { color: C.red, fontWeight: '800', fontSize: 14 },
  noteBox: {
    flexDirection: 'row', alignItems: 'flex-start', backgroundColor: `${C.accent}12`, borderRadius: 12, padding: 10, marginTop: 12,
  },
  noteText: { flex: 1, color: C.textSecondary, fontSize: 11, marginHorizontal: 8, lineHeight: 16 },

  reportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  reportText: { color: C.red, fontWeight: '800', fontSize: 14, marginHorizontal: 8 },
});
