// dashboard/styles.ts
import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  text: '#E8F4FF',
  textSub: '#6BBEE0',
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',
  accent: '#4DD9FF',
  accent2: '#6BBEE0',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  orange: '#F97316',
  red: '#EF4444',
  yellow: '#FBBF24',
  muted: '#2E4D66',
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  loading: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },

  // Header Styles
  hdr: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(77,217,255,0.10)',
  },
  chipGradient: { borderRadius: 20, marginBottom: 8, alignSelf: 'flex-start' },
chip: {
  flexDirection: 'row',
  alignItems: 'center',

  alignSelf: 'flex-start', // ADD
  flexGrow: 0,             // ADD
  flexShrink: 0,           // ADD

  paddingHorizontal: 12,
  paddingVertical: 4,

  borderWidth: 1,
  borderRadius: 20,

  backgroundColor: 'rgba(77,217,255,0.08)',
  borderColor: 'rgba(77,217,255,0.25)',
},
  chipDot: { width: 5, height: 5, borderRadius: 3 },
  chipText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5, color: C.accent },
  greet: { fontSize: 11, color: C.textDim, marginTop: 0 },
  uname: { fontSize: 22, fontWeight: '900', color: C.text, letterSpacing: -0.5, marginTop: 0 },
  emailRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  emailTxt: { fontSize: 10, color: C.textMuted },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: 'rgba(77,217,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.20)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 0,
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.5,
  },

  // Stats Cards Container
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginTop: 8,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  statCardInner: {
    padding: 10,
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.12)',
    backgroundColor: 'rgba(77,217,255,0.05)',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: C.text,
    marginTop: 6,
  },
  statLabel: {
    fontSize: 9,
    color: C.textSub,
    marginTop: 3,
  },

  // Company Stats Section
  companyStatsContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 5,
    borderRadius: 20,
    overflow: 'hidden',
  },
  companyStatsGradient: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.15)',
    backgroundColor: 'rgba(77,217,255,0.04)',
  },
  companyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(77,217,255,0.08)',
  },
  companyIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(77,217,255,0.10)',
  },
  companyName: {
    fontSize: 16,
    fontWeight: '800',
    color: C.text,
  },
  companySlogan: {
    fontSize: 10,
    color: C.textSub,
    marginTop: 2,
  },
  statsMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(77,217,255,0.08)',
  },
  statMainItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statMainIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(77,217,255,0.08)',
  },
  statMainValue: {
    fontSize: 20,
    fontWeight: '900',
    color: C.text,
  },
  statMainLabel: {
    fontSize: 10,
    color: C.textSub,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 35,
    backgroundColor: 'rgba(77,217,255,0.12)',
    marginHorizontal: 8,
  },
  statsPerformanceRow: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(77,217,255,0.08)',
    gap: 12,
  },
  statPerformanceItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(77,217,255,0.04)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.10)',
  },
  statPerformanceIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(77,217,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  statPerformanceValue: {
    fontSize: 16,
    fontWeight: '800',
    color: C.text,
    marginBottom: 2,
  },
  statPerformanceLabel: {
    fontSize: 9,
    color: C.textSub,
    marginBottom: 6,
  },
  progressBar: {
    height: 2,
    borderRadius: 1,
    marginTop: 4,
  },
  revenueTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 4,
  },
  trendText: {
    fontSize: 9,
    fontWeight: '600',
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
  },
  quickActionBtn: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  quickActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(77,217,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.20)',
  },
  quickActionText: {
    fontSize: 11,
    fontWeight: '600',
    color: C.accent,
  },

  // Hero Banner Styles
 heroBannerWrapper: {
  marginHorizontal: 16,
  marginTop: 16, // 8 se increase karo
  marginBottom: 12,
  borderRadius: 24,
  overflow: 'hidden',
},
  heroBanner: {
  height: 210,
  borderRadius: 24,
  overflow: 'hidden',
  elevation: 0,
  shadowOpacity: 0,
  backgroundColor: 'transparent',
},
  heroBannerImage: { borderRadius: 24 },
  heroOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  rotatingGlow: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(77,217,255,0.12)', top: -50, right: -50 },
  heroContent: { flex: 1, padding: 20, justifyContent: 'center' },
  heroBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 12, backgroundColor: 'rgba(77,217,255,0.15)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.30)' },
  heroBadgeDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6, backgroundColor: C.accent },
  heroBadgeText: { color: C.accent, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  heroQuote: { color: C.text, fontSize: 24, fontWeight: '900', marginBottom: 6 },
  heroSubQuote: { color: C.textSub, fontSize: 13, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  statItemCard: { flex: 1, padding: 8, borderRadius: 12, alignItems: 'center', backgroundColor: 'rgba(77,217,255,0.08)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.15)' },
  statItemValue: { color: C.text, fontSize: 18, fontWeight: '800' },
  statItemLabel: { color: C.textSub, fontSize: 9, marginTop: 2 },
  quoteDots: { flexDirection: 'row', position: 'absolute', bottom: 10, alignSelf: 'center', gap: 6 },
  quoteDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(77,217,255,0.25)' },
  quoteDotActive: { backgroundColor: C.accent, width: 16 },

  // Post CTA Button Styles
  cta: {
    backgroundColor: 'rgba(77,217,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.20)',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  ctaLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ctaIconBox: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(77,217,255,0.10)' },
  ctaTitle: { fontSize: 14, fontWeight: '800', color: C.text },
  ctaSub: { fontSize: 10, color: C.textMuted, marginTop: 2 },
  shimmer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },

  // Section Header Styles
  sec: { paddingHorizontal: 16, marginTop: 20 },
  secHdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  secTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  secLine: { width: 16, height: 2, borderRadius: 2, backgroundColor: C.accent },
  secTitle: { fontSize: 12, fontWeight: '800', color: C.textSub, letterSpacing: 0.3 },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 15, backgroundColor: 'rgba(77,217,255,0.08)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.20)' },
  secAction: { fontSize: 10, fontWeight: '700', color: C.accent },

  // Booking Card Styles
  bCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.12)',
    borderLeftWidth: 3,
    borderRadius: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bCardGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: '100%' },
  bCardIco: { width: 40, height: 40, borderRadius: 12, margin: 12, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(77,217,255,0.08)' },
  bCardBody: { flex: 1, paddingVertical: 12, paddingRight: 8 },
  bCardRoute: { fontSize: 13, fontWeight: '700', color: C.text },
  bCardSub: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  bCardRight: { paddingRight: 12, paddingVertical: 12, alignItems: 'flex-end', gap: 6 },

  // Price and Details Styles
  bCardPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  bCardPrice: { fontSize: 12, fontWeight: '700', color: C.green },
  bCardOwnerRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3, flexWrap: 'wrap' },
  bCardOwner: { fontSize: 11, color: C.textSub },
  bCardTruck: { fontSize: 10, color: C.cyan },
  bCardDriverRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  bCardDriver: { fontSize: 10, color: C.textMuted },
  bCardDateRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  bCardDate: { fontSize: 9, color: C.textMuted },

  // Badge Styles
  badgeGradient: { borderRadius: 8, overflow: 'hidden' },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: 'rgba(77,217,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.20)',
  },
  badgeTxt: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.3,
    color: C.accent,
  },

  // Empty State Styles
  emptyState: {
    backgroundColor: 'rgba(77,217,255,0.04)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.10)',
  },
  emptyStateText: {
    color: C.textMuted,
    fontSize: 14,
    marginBottom: 8,
  },
  emptyStateLink: {
    color: C.accent,
    fontSize: 13,
    fontWeight: '600',
  },
});

export default styles;
