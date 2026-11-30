// OwnerOfferDetails/style.tsx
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
  primaryBtn: { borderRadius: 12, overflow: 'hidden', marginTop: 22 },
  primaryBtnGrad: { paddingHorizontal: 28, paddingVertical: 12 },
  primaryBtnText: { fontSize: 14, fontWeight: '800', color: C.bg },

  // Header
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

  // Cards
  sectionCard: {
    backgroundColor: C.card, borderRadius: 18, marginBottom: 12, padding: 16,
    borderWidth: 1, borderColor: C.border,
  },
  statusCard: { borderLeftWidth: 4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: `${C.neonGreen}1A`,
    justifyContent: 'center', alignItems: 'center',
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.textSecondary, letterSpacing: 0.3 },

  // Status + price
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  smallLabel: { fontSize: 11, color: C.textMuted, marginBottom: 6 },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 12, borderWidth: 1, alignSelf: 'flex-start',
  },
  statusText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
  bigPrice: { fontSize: 24, fontWeight: '900', color: C.orange },
  priceNote: { fontSize: 10, color: C.textMuted, textAlign: 'right', marginTop: 2 },

  // Route
  routeItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 },
  routeDot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  routeConnector: { width: 2, height: 14, backgroundColor: C.border, marginLeft: 13, marginTop: -6, marginBottom: 6 },

  // Rows
  fieldLabel: { fontSize: 11, color: C.textMuted, marginBottom: 2 },
  fieldValue: { fontSize: 14, color: C.textPrimary, fontWeight: '600' },
  fieldBlock: { marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  gridItem: { width: '50%', paddingHorizontal: 6, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  callBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: `${C.green}1A`,
    borderWidth: 1, borderColor: `${C.green}55`, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
  },
  callBtnText: { color: C.green, fontSize: 12, fontWeight: '800' },

  proposedPrice: { fontSize: 26, fontWeight: '900', color: C.green },
  messageBox: { backgroundColor: C.surface, borderRadius: 12, padding: 12, marginTop: 4 },
  messageText: { fontSize: 13, color: C.textSecondary, fontStyle: 'italic' },
  descText: { fontSize: 13, color: C.textSecondary, lineHeight: 19 },

  // Actions
  actionsRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  dangerBtn: {
    flex: 1, borderRadius: 14, paddingVertical: 15, alignItems: 'center', justifyContent: 'center',
    backgroundColor: `${C.red}1A`, borderWidth: 1, borderColor: C.red,
  },
  dangerText: { fontSize: 14, fontWeight: '800', color: C.red },
  primaryAction: { borderRadius: 14, overflow: 'hidden', marginBottom: 10 },
  primaryActionGrad: { paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  primaryActionText: { fontSize: 14, fontWeight: '900', color: C.bg },
  outlineAction: {
    borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surface, marginBottom: 10,
  },
  outlineActionText: { fontSize: 14, fontWeight: '700', color: C.textSecondary },
  hintText: { fontSize: 12, color: C.star, textAlign: 'center', marginTop: 2 },
  disabled: { opacity: 0.5 },

  rejectedCard: {
    backgroundColor: `${C.red}12`, borderRadius: 16, borderWidth: 1, borderColor: `${C.red}55`, padding: 16,
  },
  rejectedText: { color: C.red, textAlign: 'center', fontSize: 13, lineHeight: 19 },
});
