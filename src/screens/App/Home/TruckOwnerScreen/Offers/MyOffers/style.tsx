// MyOffers/style.tsx
import { Platform, StyleSheet } from 'react-native';

// Theme Colors (Matching Dashboard)
export const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  orange: '#F97316',
  red: '#EF4444',
  star: '#FBBF24',
};

export default StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },

  centerContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  centerTitle: { fontSize: 17, fontWeight: '700', color: C.textPrimary, marginTop: 14 },
  centerSub: { fontSize: 13, color: C.textMuted, marginTop: 4 },

  headerWrapper: {
    backgroundColor: C.bg,
    zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    minHeight: 60,
  },
  backBtn: { width: 42, height: 42, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: C.border, justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: C.textPrimary, flex: 1, textAlign: 'center' },
  headerRightPlaceholder: { width: 42 },
  headerLine: { height: 2, width: '100%' },

  scrollContent: { padding: 16, paddingBottom: 40 },

  // Summary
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
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface,
  },
  tabLabel: { color: C.textSecondary, fontSize: 13, fontWeight: '700' },
  tabCount: {
    marginLeft: 6, minWidth: 20, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center',
  },
  tabCountText: { color: C.textSecondary, fontSize: 11, fontWeight: '800' },

  // Offer card
  offerCard: {
    backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border,
    borderLeftWidth: 4, padding: 14, marginBottom: 12, overflow: 'hidden',
  },
  cardGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 60 },
  route: { fontSize: 16, fontWeight: '800', color: C.textPrimary, marginBottom: 6 },
  price: { fontSize: 22, fontWeight: '900', color: C.green, marginBottom: 10 },
  priceSub: { fontSize: 11, fontWeight: '600', color: C.textMuted },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 },
  infoText: { fontSize: 12, color: C.textSecondary, flex: 1 },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 12, borderWidth: 1,
  },
  statusText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  typePill: {
    flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 10, backgroundColor: `${C.accent}1A`,
  },
  typeText: { fontSize: 10, color: C.accent, fontWeight: '700' },

  // Empty
  emptyBlock: {
    alignItems: 'center', paddingVertical: 40, backgroundColor: C.card, borderRadius: 18,
    borderWidth: 1, borderColor: C.border,
  },
  emptyIconWrap: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { color: C.textPrimary, fontSize: 15, fontWeight: '700' },
  emptyLinkBtn: { marginTop: 12 },
  emptyLink: { color: C.accent, fontWeight: '700', fontSize: 13 },
});
