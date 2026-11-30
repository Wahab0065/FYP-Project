// MyTrucks/style.ts
import { StyleSheet, Platform } from 'react-native';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  text: '#E8F4FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  neonBlue: '#4DD9FF',
  neonGreen: '#00E5A0',
  green: '#00E5A0',
  red: '#EF4444',
  yellow: '#FBBF24',
};

const styles = StyleSheet.create({
  // ── Layout ─────────────────────────────────────────────────────────────────
  container: { flex: 1, backgroundColor: C.bg },

  // ── Loading ────────────────────────────────────────────────────────────────
  loadingContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingTitle: { fontSize: 14, color: C.textMuted, marginTop: 4 },

  // ── Header ─────────────────────────────────────────────────────────────────
  headerWrapper: {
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
    paddingTop: Platform.OS === 'ios' ? 54 : 44,
    paddingBottom: 14,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: C.border,
    justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3 },
  headerLine: { height: 1.5, width: '100%', opacity: 0.6 },

  // ── Scroll ─────────────────────────────────────────────────────────────────
  scrollContent: { padding: 16, paddingBottom: 100 },

  // ── Top row (total + add) ────────────────────────────────────────────────
  topRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14,
  },
  totalText: { fontSize: 13, color: C.textSecondary },
  totalCount: { fontSize: 18, fontWeight: '900', color: C.textPrimary },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12,
  },
  addBtnText: { fontSize: 11, fontWeight: '800', color: '#0D1B35', letterSpacing: 0.3 },

  // ── Filter chips ──────────────────────────────────────────────────────────
  filterRow: { gap: 8, paddingBottom: 16 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.15)',
  },
  filterChipActive: { backgroundColor: 'rgba(77,217,255,0.15)', borderColor: C.accent },
  filterChipText: { fontSize: 12, fontWeight: '600', color: C.textMuted },
  filterChipTextActive: { color: C.accent, fontWeight: '800' },

  // ── Truck card ────────────────────────────────────────────────────────────
  truckCard: {
    backgroundColor: C.card, borderRadius: 18, padding: 14,
    borderWidth: 1, borderColor: C.border,
  },
  truckCardTop: { flexDirection: 'row' },
  truckNumRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  truckNumber: { fontSize: 17, fontWeight: '900', color: C.textPrimary },
  truckInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  truckInfoText: { fontSize: 12, color: C.textSecondary },
  truckModel: { fontSize: 11, color: C.textMuted, marginTop: 4 },

  truckBtnRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  truckBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 12,
    alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(77,217,255,0.20)',
  },
  truckBtnText: { fontSize: 12, fontWeight: '700', color: C.textSecondary },

  // ── Badge ─────────────────────────────────────────────────────────────────
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  badgeText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.3 },

  // ── Empty state ───────────────────────────────────────────────────────────
  emptyState: {
    backgroundColor: 'rgba(77,217,255,0.04)', borderRadius: 16, padding: 28,
    alignItems: 'center', borderWidth: 1, borderColor: 'rgba(77,217,255,0.10)', marginTop: 8,
  },
  emptyStateText: { color: C.textMuted, fontSize: 14, marginTop: 10, marginBottom: 14 },
  emptyStateBtn: {
    paddingHorizontal: 18, paddingVertical: 11, borderRadius: 12,
    borderWidth: 1, borderColor: C.accent,
  },
  emptyStateBtnText: { fontSize: 12, fontWeight: '700', color: C.accent },
});

export default styles;