// SendOfferToCompany/style.tsx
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
  errorTitle: { color: C.red, fontSize: 16, fontWeight: '700', marginTop: 12 },
  backHomeBtn: {
    marginTop: 16, backgroundColor: C.accent, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12,
  },
  backHomeText: { color: '#fff', fontWeight: '700' },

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
  headerTitle: { color: C.textPrimary, fontSize: 17, fontWeight: '700' },
  headerSpacer: { width: 40 },
  headerLine: { height: 2 },

  scrollContent: { padding: 14, paddingBottom: 40 },

  // Booking summary
  summaryCard: { borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: C.border },
  routeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  routeCol: { flex: 1 },
  routeColRight: { flex: 1, alignItems: 'flex-end' },
  routeLabel: { color: C.textSecondary, fontSize: 11, marginBottom: 2 },
  routeCity: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  routeArrow: { marginHorizontal: 8 },
  summaryText: { color: C.textSecondary, fontSize: 13, marginTop: 4 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  summaryRowText: { color: C.textSecondary, fontSize: 13, marginLeft: 6 },
  budgetText: { color: C.neonGreen, fontSize: 13, fontWeight: '800', marginTop: 6 },

  // Info banners
  infoCard: { flexDirection: 'row', borderRadius: 16, padding: 12, marginBottom: 14, borderWidth: 1 },
  infoGreen: { backgroundColor: `${C.neonGreen}12`, borderColor: `${C.neonGreen}55` },
  infoYellow: { backgroundColor: `${C.star}12`, borderColor: `${C.star}55` },
  infoBody: { flex: 1, marginLeft: 10 },
  infoTitle: { fontSize: 14, fontWeight: '800' },
  infoText: { color: C.textSecondary, fontSize: 12, marginTop: 3, lineHeight: 17 },
  infoBold: { color: C.textPrimary, fontWeight: '800' },
  infoSmall: { color: C.textMuted, fontSize: 11, marginTop: 6 },

  // Form cards
  card: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border,
    padding: 14, marginBottom: 14,
  },
  label: { color: C.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  hint: { color: C.neonBlue, fontSize: 11, marginBottom: 10 },
  budgetHint: { color: C.textMuted, fontSize: 12, marginTop: 8 },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface,
    borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 12,
  },
  inputWrapTop: { alignItems: 'flex-start', paddingTop: 12 },
  input: { flex: 1, color: C.textPrimary, paddingVertical: 12, paddingHorizontal: 8, fontSize: 15 },
  textArea: { minHeight: 90, textAlignVertical: 'top', paddingTop: 0 },

  // Truck list
  truckItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 14,
    padding: 12, marginBottom: 10, borderWidth: 1.5, borderColor: C.border,
  },
  truckItemActive: { borderColor: C.neonGreen, backgroundColor: `${C.neonGreen}12` },
  truckIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: `${C.accent}22`,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  truckNumber: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  truckMeta: { color: C.textSecondary, fontSize: 12, marginTop: 2 },
  errorText: { color: C.red, fontSize: 13, marginTop: 4, lineHeight: 19 },

  selectedBox: {
    marginTop: 4, padding: 12, borderRadius: 12, backgroundColor: `${C.neonGreen}12`,
    borderWidth: 1, borderColor: `${C.neonGreen}55`,
  },
  selectedTitle: { color: C.neonGreen, fontSize: 13, fontWeight: '800' },
  selectedMeta: { color: C.textSecondary, fontSize: 12, marginTop: 3 },
  selectedNote: { color: C.neonGreen, fontSize: 11, marginTop: 4 },

  // Offer summary
  offerCard: {
    backgroundColor: `${C.accent}18`, borderRadius: 18, borderWidth: 1, borderColor: `${C.accent}55`,
    padding: 14, marginBottom: 14,
  },
  offerTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '800', marginBottom: 10 },
  offerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  offerLabel: { color: C.textSecondary, fontSize: 13 },
  offerPrice: { color: C.neonBlue, fontSize: 15, fontWeight: '800' },
  offerValue: { color: C.textPrimary, fontSize: 13, fontWeight: '700' },
  offerNote: { color: C.neonGreen, fontSize: 11, marginTop: 4 },

  // Buttons
  btnRow: { flexDirection: 'row' },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  cancelBtnText: { color: C.textSecondary, fontWeight: '700' },
  submitBtn: { flex: 2, borderRadius: 14, overflow: 'hidden', marginLeft: 8 },
  submitGrad: { paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: C.bg, fontWeight: '800', fontSize: 13 },
  disabled: { opacity: 0.45 },

  // ── Shared with SendOfferToDriver ──
  infoLine: { color: C.textSecondary, fontSize: 12, marginTop: 5 },

  payCard: {
    backgroundColor: `${C.orange}14`, borderRadius: 18, borderWidth: 1, borderColor: `${C.orange}55`,
    padding: 14, marginBottom: 14,
  },
  inputWrapOrange: { borderColor: `${C.orange}88` },

  item: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 14,
    padding: 12, marginBottom: 10, borderWidth: 1.5, borderColor: C.border,
  },
  itemActive: { borderColor: C.neonGreen, backgroundColor: `${C.neonGreen}12` },
  itemIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: `${C.accent}22`,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  itemIconDriver: { backgroundColor: `${C.neonGreen}22`, borderRadius: 20 },
  itemTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  itemMeta: { color: C.textSecondary, fontSize: 12, marginTop: 2 },
  emptyText: { color: C.red, fontSize: 13, lineHeight: 19 },

  summaryBox: {
    backgroundColor: `${C.accent}18`, borderRadius: 18, borderWidth: 1, borderColor: `${C.accent}55`,
    padding: 14, marginBottom: 14,
  },
  summaryTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '800', marginBottom: 10 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  sumLabel: { color: C.textSecondary, fontSize: 13 },
  sumValue: { color: C.textPrimary, fontSize: 13, fontWeight: '700', flex: 1, textAlign: 'right', marginLeft: 12 },
  sumPay: { color: C.orange, fontSize: 14, fontWeight: '800' },
  sumNote: {
    color: C.neonGreen, fontSize: 11, marginTop: 6, paddingTop: 8,
    borderTopWidth: 1, borderTopColor: C.border,
  },
});
