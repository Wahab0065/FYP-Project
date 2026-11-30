// AvailableBookings/style.tsx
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

  // Search row
  searchRow: { flexDirection: 'row', marginBottom: 12 },
  searchWrap: {
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: C.card,
    borderWidth: 1.5, borderColor: C.border, borderRadius: 14, paddingHorizontal: 12,
  },
  searchInput: { flex: 1, color: C.textPrimary, paddingVertical: 12, paddingHorizontal: 8, fontSize: 14 },
  filterBtn: {
    width: 48, marginLeft: 10, borderRadius: 14, borderWidth: 1.5, borderColor: C.border,
    backgroundColor: C.card, alignItems: 'center', justifyContent: 'center',
  },
  filterBtnActive: { backgroundColor: C.neonGreen, borderColor: C.neonGreen },

  countText: { color: C.textSecondary, fontSize: 14, marginBottom: 12 },
  countNum: { color: C.neonGreen, fontSize: 18, fontWeight: '800' },

  // Booking card
  card: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border,
    padding: 14, marginBottom: 14,
  },
  route: { color: C.textPrimary, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  metaText: { color: C.textSecondary, fontSize: 13, marginLeft: 8, flex: 1 },
  budgetText: { color: C.neonGreen, fontSize: 13, fontWeight: '800', marginLeft: 8 },
  postedRow: {
    marginTop: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border,
    flexDirection: 'row', alignItems: 'center',
  },
  postedText: { color: C.textMuted, fontSize: 12, marginLeft: 6 },

  btnRow: { flexDirection: 'row', marginTop: 12 },
  btn: { flex: 1, borderRadius: 12, overflow: 'hidden', marginHorizontal: 4 },
  btnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 12, marginLeft: 5 },
  btnTextDark: { color: C.bg, fontWeight: '800', fontSize: 12, marginLeft: 5 },
  helper: { color: C.textMuted, fontSize: 10, textAlign: 'center', marginTop: 10, lineHeight: 15 },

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

  // Filter modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 18, borderWidth: 1, borderColor: C.border, maxHeight: '85%',
  },
  sheetHandle: {
    alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.border, marginBottom: 12,
  },
  sheetTitle: { color: C.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: 14, textAlign: 'center' },
  inputGroup: { marginBottom: 14 },
  inputLabel: { color: C.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 6 },
  inputField: {
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12,
    color: C.textPrimary, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14,
  },
  budgetRow: { flexDirection: 'row' },
  budgetCol: { flex: 1 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surface, marginRight: 8, marginBottom: 8,
  },
  chipActive: { backgroundColor: `${C.neonGreen}20`, borderColor: C.neonGreen },
  chipText: { color: C.textSecondary, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: C.neonGreen },

  modalBtns: { flexDirection: 'row', marginTop: 6 },
  cancelBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', marginRight: 8,
  },
  cancelBtnText: { color: C.textSecondary, fontWeight: '700' },
  saveBtn: { flex: 1, borderRadius: 12, overflow: 'hidden', marginLeft: 8 },
  saveBtnGrad: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: C.bg, fontWeight: '800' },
});
