// DriverDashboard/style.tsx
import { StyleSheet } from 'react-native';

// Theme Colors - same as Owner / Company dashboards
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
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  red: '#EF4444',
  yellow: '#FBBF24',
  orange: '#F97316',
  blue: '#3B82F6',
  muted: '#2E4D66',
};

export default StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  loading: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: C.textSecondary, marginTop: 10, fontSize: 13 },

  // Error state
  errorWrap: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorIcon: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: `${C.red}1A`,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  errorText: { color: C.textPrimary, fontSize: 15, fontWeight: '700', textAlign: 'center', marginBottom: 18 },
  errorBtns: { flexDirection: 'row', gap: 10 },
  primaryBtn: { borderRadius: 12, overflow: 'hidden' },
  primaryBtnGrad: { paddingHorizontal: 24, paddingVertical: 12 },
  primaryBtnText: { color: C.bg, fontWeight: '800', fontSize: 14 },
  outlineBtn: {
    borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: C.surface,
  },
  outlineBtnText: { color: C.textSecondary, fontWeight: '700', fontSize: 14 },

  // Header
  hdr: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  chip: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 14, backgroundColor: `${C.accent}14`, borderWidth: 1, borderColor: `${C.accent}40`, marginBottom: 8,
  },
  chipDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  chipText: { color: C.accent, fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  greet: { color: C.textSecondary, fontSize: 13 },
  uname: { color: C.textPrimary, fontSize: 24, fontWeight: '900', marginTop: 1 },
  emailRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  emailTxt: { color: C.textMuted, fontSize: 11, marginLeft: 5 },
  bellBtn: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: C.cardSolid, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute', top: 8, right: 9, minWidth: 14, height: 14, borderRadius: 7, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },

  // Language switch
  langRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 10 },
  langBox: {
    flexDirection: 'row', backgroundColor: C.cardSolid, borderRadius: 12, padding: 3, borderWidth: 1, borderColor: C.border,
  },
  langBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 9 },
  langBtnActive: { backgroundColor: `${C.neonGreen}26` },
  langText: { color: C.textSecondary, fontSize: 12, fontWeight: '800' },
  langTextActive: { color: C.neonGreen },
  refreshBtn: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
    borderWidth: 1, borderColor: `${C.accent}40`, backgroundColor: `${C.accent}10`,
  },
  refreshText: { color: C.accent, fontSize: 12, fontWeight: '700', marginLeft: 6 },

  // Hero banner
  heroBannerWrapper: { marginHorizontal: 16, marginTop: 12, borderRadius: 20, overflow: 'hidden' },
  heroBanner: { height: 130, justifyContent: 'flex-end' },
  heroBannerImage: { borderRadius: 20 },
  heroOverlay: { ...StyleSheet.absoluteFillObject },
  heroContent: { padding: 14 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 10, backgroundColor: 'rgba(13,27,53,0.6)', marginBottom: 6,
  },
  heroBadgeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.neonGreen, marginRight: 5 },
  heroBadgeText: { color: C.textPrimary, fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  heroQuote: { color: '#fff', fontSize: 17, fontWeight: '900' },
  heroSubQuote: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  quoteDots: { position: 'absolute', right: 12, bottom: 12, flexDirection: 'row' },
  quoteDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)', marginLeft: 4 },
  quoteDotActive: { width: 14, backgroundColor: C.neonGreen },

  // Stats row
  scrollStatsRow: { paddingHorizontal: 16, paddingTop: 14, gap: 10 },
  scrollStatCard: {
    width: 112, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.border, alignItems: 'flex-start',
  },
  scrollStatValue: { color: C.textPrimary, fontSize: 22, fontWeight: '900', marginTop: 8 },
  scrollStatLabel: { color: C.textSecondary, fontSize: 11, marginTop: 2 },

  // Status card
  statusCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 16, marginTop: 12,
    borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.border, backgroundColor: C.card,
  },
  statusLabel: { color: C.textSecondary, fontSize: 12 },
  statusValue: { fontSize: 20, fontWeight: '900', marginTop: 2 },
  toggle: { width: 58, height: 30, borderRadius: 15, justifyContent: 'center', paddingHorizontal: 3, backgroundColor: C.muted },
  toggleOn: { backgroundColor: `${C.neonGreen}55` },
  toggleKnob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#7A8FA6' },
  toggleKnobOn: { backgroundColor: C.neonGreen, alignSelf: 'flex-end' },

  // Sections
  sec: { paddingHorizontal: 16, marginTop: 18 },
  secHdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  secTitleRow: { flexDirection: 'row', alignItems: 'center' },
  secLine: { width: 3, height: 14, borderRadius: 2, marginRight: 8 },
  secTitle: { color: C.textPrimary, fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
  actionBtn: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  secAction: { fontSize: 11, fontWeight: '800' },

  // Current assignment
  currentCard: { borderRadius: 20, padding: 16, borderWidth: 1, borderColor: `${C.accent}55` },
  currentTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  currentTitleRow: { flexDirection: 'row', alignItems: 'center' },
  currentIcon: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: `${C.accent}26`, alignItems: 'center',
    justifyContent: 'center', marginRight: 10,
  },
  currentTitle: { color: C.textPrimary, fontSize: 16, fontWeight: '900' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: 1 },
  statusPillText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  routeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  routeCol: { flex: 1 },
  routeColRight: { flex: 1, alignItems: 'flex-end' },
  routeLabel: { color: C.textSecondary, fontSize: 10, marginBottom: 2 },
  routeCity: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
  routeArrow: { marginHorizontal: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  metaText: { color: C.textSecondary, fontSize: 12, marginLeft: 8, flex: 1 },
  metaPrice: { color: C.neonGreen, fontSize: 13, fontWeight: '800', marginLeft: 8 },
  viewBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 10 },
  viewBtnGrad: { paddingVertical: 13, alignItems: 'center' },
  viewBtnText: { color: C.bg, fontSize: 13, fontWeight: '900', letterSpacing: 0.4 },

  // No trip
  noTrip: {
    alignItems: 'center', paddingVertical: 28, borderRadius: 20, borderWidth: 1, borderColor: C.border,
    backgroundColor: C.card,
  },
  noTripIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.surface, alignItems: 'center',
    justifyContent: 'center', marginBottom: 10,
  },
  noTripTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '800' },
  noTripSub: { color: C.textMuted, fontSize: 12, marginTop: 3 },

  // Quick actions
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  quickTile: {
    borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.card,
    alignItems: 'flex-start',
  },
  quickTileDisabled: { opacity: 0.4 },
  quickTileIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  quickTileLabel: { color: C.textPrimary, fontSize: 13, fontWeight: '700' },

  // Upcoming
  bCard: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 18, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: C.border, borderLeftWidth: 4, backgroundColor: C.card, overflow: 'hidden',
  },
  bCardGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 50 },
  bCardIco: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  bCardBody: { flex: 1 },
  bCardRoute: { color: C.textPrimary, fontSize: 14, fontWeight: '800' },
  bCardSub: { color: C.textSecondary, fontSize: 11, marginTop: 3 },
  bCardPrice: { color: C.neonGreen, fontSize: 12, fontWeight: '800', marginTop: 3 },
  badge: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  badgeTxt: { fontSize: 9, fontWeight: '800', letterSpacing: 0.4 },

  emptyState: {
    alignItems: 'center', paddingVertical: 26, borderRadius: 18, borderWidth: 1, borderColor: C.border,
    backgroundColor: C.card,
  },
  emptyStateText: { color: C.textMuted, fontSize: 13, marginTop: 8 },
});
