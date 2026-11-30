// OwnerTripDetails/style.ts
import { StyleSheet, Platform, StatusBar } from 'react-native';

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
  purple: '#A78BFA',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
};

const TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  // Loading / empty
  loadingContainer: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  loadingTitle: { color: C.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 14 },
  loadingSubtitle: { color: C.textMuted, fontSize: 12, marginTop: 4 },
  backHomeBtn: {
    marginTop: 16, backgroundColor: C.accent, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12,
  },
  backHomeText: { color: '#fff', fontWeight: '700' },

  // Header
  headerWrapper: { backgroundColor: C.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: TOP + 12, paddingBottom: 12, paddingHorizontal: 14,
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

  // Generic card
  sectionCard: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border,
    padding: 14, marginBottom: 14,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionHeaderBetween: { justifyContent: 'space-between' },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 9, backgroundColor: `${C.neonGreen}15`,
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  sectionTitle: { color: C.neonBlue, fontSize: 15, fontWeight: '700' },

  // Map
  mapCard: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border,
    overflow: 'hidden', marginBottom: 14,
  },
  map: { height: 240, width: '100%' },
  mapPlaceholder: { height: 160, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface },
  mapPlaceholderText: { color: C.textMuted, fontSize: 13 },
  mapFooter: { padding: 10, borderTopWidth: 1, borderTopColor: C.border, alignItems: 'center' },
  mapFooterText: { fontSize: 12, fontWeight: '600' },
  driverMarker: {
    backgroundColor: C.neonGreen, width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.bg,
  },

  // Route hero
  routeCard: { borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: C.border },
  routeRow: { flexDirection: 'row', alignItems: 'center' },
  routeCol: { flex: 1 },
  routeColRight: { flex: 1, alignItems: 'flex-end' },
  routeLabel: { color: C.textSecondary, fontSize: 11, marginBottom: 2 },
  routeCity: { color: C.textPrimary, fontSize: 15, fontWeight: '700' },
  routeArrow: { marginHorizontal: 8 },
  routeMetaRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border,
  },
  routeMetaItem: { flexDirection: 'row', alignItems: 'center' },
  routeMetaText: { color: C.textSecondary, fontSize: 13, marginLeft: 6 },
  routePrice: { color: C.neonGreen, fontSize: 14, fontWeight: '800', marginLeft: 6 },
  infoBanner: { marginTop: 10, borderRadius: 12, padding: 10 },
  infoBannerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoBannerLabel: { color: C.textPrimary, fontSize: 12 },
  infoBannerValue: { color: C.textPrimary, fontSize: 12, fontWeight: '800' },

  // Status
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  statusLabel: { color: C.textMuted, fontSize: 12 },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 20, marginTop: 6, alignSelf: 'flex-start', maxWidth: 210,
  },
  statusPillText: { fontSize: 12, fontWeight: '700', marginLeft: 6, flexShrink: 1 },
  companyWrap: { alignItems: 'flex-end', maxWidth: 120 },
  companyName: { color: C.textPrimary, fontSize: 14, fontWeight: '700', marginTop: 4 },
  statusExtra: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border },
  statusExtraRow: { flexDirection: 'row', alignItems: 'center' },
  statusExtraText: { color: C.textSecondary, fontSize: 12, marginLeft: 6 },
  statusExtraSub: { color: C.textMuted, fontSize: 11, marginTop: 4 },

  // Timeline
  timelineItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  timelineIcon: {
    width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  timelineTitle: { color: C.textPrimary, fontSize: 14, fontWeight: '700' },
  timelineSub: { color: C.textSecondary, fontSize: 12, marginTop: 2 },
  timelineMeta: { color: C.textMuted, fontSize: 11, marginTop: 3 },

  // Driver / truck
  innerBox: { backgroundColor: C.surface, borderRadius: 14, padding: 12, marginBottom: 10 },
  driverRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  driverLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  driverAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: `${C.accent}20`,
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  smallLabel: { color: C.textMuted, fontSize: 11 },
  bigValue: { color: C.textPrimary, fontSize: 16, fontWeight: '700' },
  subValue: { color: C.textSecondary, fontSize: 12, marginTop: 2 },
  callChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.neonGreen,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 18,
  },
  callChipText: { color: C.bg, fontWeight: '800', fontSize: 12, marginLeft: 4 },

  // Expenses
  addBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: `${C.neonBlue}20`,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: `${C.neonBlue}55`,
  },
  addBtnText: { color: C.neonBlue, fontWeight: '800', fontSize: 12, marginLeft: 4 },
  emptyText: { color: C.textMuted, textAlign: 'center', paddingVertical: 16, fontSize: 13 },
  expenseRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: C.surface, borderRadius: 12, padding: 10, marginBottom: 8,
  },
  expenseLeft: { flex: 1, paddingRight: 8 },
  expenseType: { color: C.textPrimary, fontSize: 13, fontWeight: '700' },
  expenseMeta: { color: C.textMuted, fontSize: 11, marginTop: 2 },
  expenseDesc: { color: C.textSecondary, fontSize: 11, marginTop: 3 },
  expenseAmount: { color: C.red, fontWeight: '800', fontSize: 13 },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: C.border,
  },
  totalLabel: { color: C.textPrimary, fontWeight: '700', fontSize: 14 },
  totalValue: { color: C.red, fontWeight: '800', fontSize: 14 },

  // Financial
  finRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  finRowBorder: { paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: C.border },
  finLabel: { color: C.textSecondary, fontSize: 13, flex: 1, paddingRight: 8 },
  finValue: { fontSize: 13, fontWeight: '700' },
  profitBox: { marginTop: 6, paddingTop: 12, borderTopWidth: 2, borderTopColor: `${C.neonGreen}55` },
  profitLabel: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  profitValue: { fontSize: 20, fontWeight: '900' },
  finNote: { color: C.textMuted, fontSize: 11, marginTop: 6 },

  // Rate button
  rateBtn: { borderRadius: 16, overflow: 'hidden', marginBottom: 14 },
  rateBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  rateBtnText: { color: C.bg, fontWeight: '800', fontSize: 15, marginLeft: 8 },
  ratedBox: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: `${C.purple}20`, borderRadius: 16, paddingVertical: 12, marginBottom: 14,
  },
  ratedText: { color: C.purple, fontWeight: '700', marginLeft: 8 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 18 },
  ratingModal: {
    backgroundColor: C.card, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: C.border,
  },
  modalTitle: { color: C.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: 14, textAlign: 'center' },
  starsPick: { flexDirection: 'row', justifyContent: 'center', marginBottom: 14 },
  starBtn: { marginHorizontal: 4 },
  feedbackInput: {
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12,
    color: C.textPrimary, padding: 12, minHeight: 80, textAlignVertical: 'top', marginBottom: 14,
  },
  modalBtns: { flexDirection: 'row' },
  cancelBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', marginRight: 8,
  },
  cancelBtnText: { color: C.textSecondary, fontWeight: '700' },
  saveBtn: { flex: 1, borderRadius: 12, overflow: 'hidden', marginLeft: 8 },
  saveBtnGrad: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: C.bg, fontWeight: '800' },
});