// DriverOffers/style.tsx
import { Platform, StyleSheet } from 'react-native';

// Theme Colors (Matching Dashboard)
export const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  cardSolid: '#162545',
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
  safeArea: { flex: 1, backgroundColor: C.bg },

  centerContainer: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  centerTitle: { color: C.textPrimary, fontSize: 17, fontWeight: '700', marginTop: 14 },
  centerSub: { color: C.textMuted, fontSize: 13, marginTop: 4 },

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
  headerTitle: { flex: 1, textAlign: 'center', color: C.textPrimary, fontSize: 20, fontWeight: '800' },
  headerSpacer: { width: 42 },
  headerLine: { height: 2 },

  scrollContent: { padding: 16, paddingBottom: 40 },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.border,
    paddingVertical: 12, alignItems: 'center',
  },
  statValue: { fontSize: 24, fontWeight: '900' },
  statLabel: { fontSize: 11, color: C.textMuted, marginTop: 2 },

  // Tabs
  tabsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12,
    borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface,
  },
  tabLabel: { color: C.textSecondary, fontSize: 13, fontWeight: '700' },
  tabCount: {
    marginLeft: 6, minWidth: 20, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center',
  },
  tabCountText: { color: C.textSecondary, fontSize: 11, fontWeight: '800' },

  // Offer card
  card: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, borderLeftWidth: 4,
    padding: 14, marginBottom: 12, overflow: 'hidden',
  },
  cardGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 60 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  route: { color: C.textPrimary, fontSize: 16, fontWeight: '800' },
  ownerName: { color: C.textSecondary, fontSize: 12, marginTop: 3 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
  statusText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },

  metaWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', width: '50%', marginBottom: 6 },
  metaItemFull: { width: '100%' },
  metaText: { color: C.textSecondary, fontSize: 12, marginLeft: 6, flex: 1 },

  payBox: {
    backgroundColor: `${C.green}14`, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: `${C.green}40`, marginBottom: 12,
  },
  payLabel: { color: C.textSecondary, fontSize: 11 },
  payValue: { color: C.green, fontSize: 24, fontWeight: '900', marginTop: 2 },

  payRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10,
    borderTopWidth: 1, borderTopColor: C.border, marginBottom: 4,
  },
  payRowLabel: { color: C.textSecondary, fontSize: 13 },
  payRowValue: { color: C.green, fontSize: 15, fontWeight: '800' },

  // Buttons
  btnRow: { flexDirection: 'row', gap: 8 },
  btn: { flex: 1, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  btnOutline: { borderWidth: 1, borderColor: `${C.neonBlue}66`, backgroundColor: `${C.neonBlue}10` },
  btnOutlineText: { color: C.neonBlue, fontWeight: '800', fontSize: 12, marginLeft: 4 },
  btnAccept: { backgroundColor: C.neonGreen },
  btnAcceptText: { color: C.bg, fontWeight: '800', fontSize: 12, marginLeft: 4 },
  btnReject: { borderWidth: 1, borderColor: `${C.red}66`, backgroundColor: `${C.red}12` },
  btnRejectText: { color: C.red, fontWeight: '800', fontSize: 12, marginLeft: 4 },
  btnFull: { borderRadius: 12, overflow: 'hidden', marginTop: 10 },
  btnFullGrad: { paddingVertical: 13, alignItems: 'center' },
  btnFullText: { color: C.bg, fontWeight: '900', fontSize: 13, letterSpacing: 0.4 },
  disabled: { opacity: 0.5 },

  // Empty
  emptyBlock: {
    alignItems: 'center', paddingVertical: 38, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border,
  },
  emptyIconWrap: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700' },
  emptySub: { color: C.textMuted, fontSize: 12, marginTop: 4, textAlign: 'center', paddingHorizontal: 24 },

  // Details sheet
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: C.cardSolid, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18,
    borderWidth: 1, borderColor: C.border, maxHeight: '88%',
  },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.border, marginBottom: 12 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sheetTitle: { color: C.textPrimary, fontSize: 18, fontWeight: '800' },
  routeBox: { backgroundColor: `${C.accent}14`, borderRadius: 14, padding: 12, marginBottom: 14 },
  routeRow: { flexDirection: 'row', alignItems: 'center' },
  routeCol: { flex: 1 },
  routeColRight: { flex: 1, alignItems: 'flex-end' },
  routeLabel: { color: C.textSecondary, fontSize: 10, marginBottom: 2 },
  routeCity: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
  fieldBlock: { marginBottom: 12 },
  fieldLabel: { color: C.textMuted, fontSize: 11, marginBottom: 2 },
  fieldValue: { color: C.textPrimary, fontSize: 14, fontWeight: '700' },
  messageBox: { backgroundColor: C.surface, borderRadius: 12, padding: 12 },
  messageText: { color: C.textSecondary, fontSize: 13, fontStyle: 'italic' },
});
