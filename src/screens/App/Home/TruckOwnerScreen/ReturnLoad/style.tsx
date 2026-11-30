// ReturnLoads/style.tsx
import { StyleSheet, Platform, StatusBar } from 'react-native';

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
  purple: '#A78BFA',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
};

const TOP = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  loadingContainer: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  loadingTitle: { color: C.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 14 },
  loadingSubtitle: { color: C.textMuted, fontSize: 12, marginTop: 4 },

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
  gradCard: { borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: C.border },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 9, backgroundColor: `${C.neonGreen}15`,
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  sectionTitle: { color: C.neonBlue, fontSize: 15, fontWeight: '700' },

  // Driver select
  driverItem: {
    backgroundColor: C.surface, borderRadius: 14, padding: 12, marginBottom: 10,
    borderWidth: 1.5, borderColor: C.border,
  },
  driverItemActive: { borderColor: C.neonGreen, backgroundColor: `${C.neonGreen}12` },
  driverRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  driverName: { color: C.textPrimary, fontSize: 15, fontWeight: '700' },
  driverLocRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  driverLocText: { color: C.textSecondary, fontSize: 12, marginLeft: 5 },
  driverRight: { alignItems: 'flex-end' },
  driverTrips: { color: C.textMuted, fontSize: 11 },
  driverStatus: { fontSize: 11, fontWeight: '700', marginTop: 4, textTransform: 'capitalize' },

  // Selected driver card
  selRow: { flexDirection: 'row', alignItems: 'center' },
  selIcon: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: `${C.neonGreen}22`,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  selLabel: { color: C.textSecondary, fontSize: 12 },
  selName: { color: C.textPrimary, fontSize: 18, fontWeight: '800' },
  selLoc: { color: C.neonGreen, fontSize: 12, marginTop: 2 },
  selNote: {
    color: C.textSecondary, fontSize: 12, marginTop: 12, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: C.border, lineHeight: 18,
  },
  selNoteBold: { color: C.textPrimary, fontWeight: '800' },
  selNoteSmall: { color: C.textMuted, fontSize: 11, marginTop: 4 },

  // Search
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.card,
    borderWidth: 1.5, borderColor: C.border, borderRadius: 14, paddingHorizontal: 12, marginBottom: 10,
  },
  searchInput: { flex: 1, color: C.textPrimary, paddingVertical: 12, paddingHorizontal: 8, fontSize: 14 },
  searchHint: { color: C.textSecondary, fontSize: 12, marginBottom: 10 },
  bold: { color: C.textPrimary, fontWeight: '800' },

  countText: { color: C.textSecondary, fontSize: 14, marginBottom: 12 },
  countNum: { color: C.neonGreen, fontSize: 18, fontWeight: '800' },

  // Load card
  loadTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  loadRoute: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 },
  loadRouteText: { color: C.textPrimary, fontSize: 15, fontWeight: '800', marginLeft: 6, flexShrink: 1 },
  tag: { backgroundColor: `${C.green}20`, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  tagText: { color: C.green, fontSize: 10, fontWeight: '800' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  metaText: { color: C.textSecondary, fontSize: 13, marginLeft: 8 },
  budgetText: { color: C.neonGreen, fontSize: 13, fontWeight: '800', marginLeft: 8 },
  loadFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 6, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border,
  },
  postedBy: { color: C.textMuted, fontSize: 12, flex: 1, paddingRight: 8 },
  offerBtn: { borderRadius: 12, overflow: 'hidden' },
  offerBtnGrad: { paddingHorizontal: 14, paddingVertical: 9 },
  offerBtnText: { color: C.bg, fontWeight: '800', fontSize: 12 },

  // Empty states
  emptyBlock: { alignItems: 'center', paddingVertical: 24 },
  emptyIconWrap: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  emptySub: { color: C.textMuted, fontSize: 12, textAlign: 'center', lineHeight: 18 },
  emptyBtn: {
    marginTop: 14, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12,
    borderWidth: 1, borderColor: C.neonBlue,
  },
  emptyBtnFill: { backgroundColor: C.accent, borderColor: C.accent },
  emptyBtnText: { color: C.neonBlue, fontWeight: '700', fontSize: 13 },
  emptyBtnTextFill: { color: '#fff' },

  loadsLoader: { paddingVertical: 30, alignItems: 'center' },
});