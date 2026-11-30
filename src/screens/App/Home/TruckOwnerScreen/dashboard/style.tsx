// OwnerDashboard/styles.ts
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
  red: '#EF4444',
  yellow: '#FBBF24',
  muted: '#2E4D66',
  blue: '#3B82F6',
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  loading: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },

  // Header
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
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexGrow: 0,
    flexShrink: 0,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderRadius: 20,
    backgroundColor: 'rgba(77,217,255,0.08)',
    borderColor: 'rgba(77,217,255,0.25)',
    gap: 6,
  },
  chipDot: { width: 5, height: 5, borderRadius: 3 },
  chipText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5, color: C.accent },
  greet: { fontSize: 11, color: C.textDim, marginTop: 6 },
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

  // Hero Banner
  heroBannerWrapper: {
    marginHorizontal: 16,
    marginTop: 16,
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
  quoteDots: { flexDirection: 'row', position: 'absolute', bottom: 10, alignSelf: 'center', gap: 6 },
  quoteDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(77,217,255,0.25)' },
  quoteDotActive: { backgroundColor: C.accent, width: 16 },

  // Horizontal scroll stat cards
  scrollStatsRow: {
    paddingHorizontal: 16,
    gap: 10,
    paddingBottom: 4,
  },
  scrollStatCard: {
    width: 128,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.12)',
  },
  scrollStatValue: {
    fontSize: 20,
    fontWeight: '900',
    color: C.text,
    marginTop: 8,
  },
  scrollStatLabel: {
    fontSize: 10,
    color: C.textSub,
    marginTop: 3,
  },

  // Profit Card
  profitCard: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,229,160,0.25)',
  },
  profitTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  profitIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(0,229,160,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profitLabel: { fontSize: 11, color: C.textSub },
  profitValue: { fontSize: 21, fontWeight: '900', color: C.green, marginTop: 2 },
  profitBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,229,160,0.15)',
    gap: 20,
  },
  profitSubLabel: { fontSize: 10, color: C.textMuted },
  profitSubValue: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  profitDivider: { width: 1, height: 28, backgroundColor: 'rgba(77,217,255,0.15)' },

  // Section Header
  sec: { paddingHorizontal: 16, marginTop: 20 },
  secHdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  secTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  secLine: { width: 16, height: 2, borderRadius: 2, backgroundColor: C.accent },
  secTitle: { fontSize: 12, fontWeight: '800', color: C.textSub, letterSpacing: 0.3 },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 15, backgroundColor: 'rgba(77,217,255,0.08)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.20)' },
  secAction: { fontSize: 10, fontWeight: '700', color: C.accent },

  // Quick actions grid
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  quickTile: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.12)',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quickTileIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickTileLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: C.text,
    textAlign: 'center',
  },

  // Wide action buttons (My Offers / Driver Requests)
  wideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  wideBtnIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wideBtnLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    color: C.text,
  },
  wideBtnBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginRight: 4,
  },
  wideBtnBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: C.bg,
  },

  // Booking Card (recent available bookings)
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
  bCardIco: { width: 40, height: 40, borderRadius: 12, margin: 12, justifyContent: 'center', alignItems: 'center' },
  bCardBody: { flex: 1, paddingVertical: 12, paddingRight: 8 },
  bCardRoute: { fontSize: 13, fontWeight: '700', color: C.text },
  bCardSub: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  bCardRight: { paddingRight: 12, paddingVertical: 12, alignItems: 'flex-end', gap: 6 },
  bCardPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  bCardPrice: { fontSize: 12, fontWeight: '700', color: C.green },
  bCardOwnerRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3, flexWrap: 'wrap' },
  bCardOwner: { fontSize: 11, color: C.textSub },

  // Badge
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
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

  // Empty state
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
});

export default styles;