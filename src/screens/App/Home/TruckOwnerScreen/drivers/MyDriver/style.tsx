// MyDrivers/style.ts
import { StyleSheet, Platform } from 'react-native';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  neonGreen: '#00E5A0',
  yellow: '#FBBF24',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 54 : 44, paddingBottom: 14,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: C.border,
    justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3 },
  headerLine: { height: 1.5, width: '100%', opacity: 0.6 },

  scrollContent: { padding: 16, paddingBottom: 100 },

  // ── Top row ───────────────────────────────────────────────────────────────
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  totalText: { fontSize: 13, color: C.textSecondary },
  totalCount: { fontSize: 18, fontWeight: '900', color: C.textPrimary },
  subCounts: { fontSize: 11, color: C.neonGreen, marginTop: 2 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12 },
  addBtnText: { fontSize: 11, fontWeight: '800', color: '#0D1B35', letterSpacing: 0.3 },

  // ── Driver card ───────────────────────────────────────────────────────────
  driverCard: { backgroundColor: C.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.border },
  driverTop: { flexDirection: 'row', gap: 12 },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: 'rgba(0,229,160,0.12)', borderWidth: 1, borderColor: 'rgba(0,229,160,0.3)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '900', color: C.neonGreen },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' },
  driverName: { fontSize: 16, fontWeight: '800', color: C.textPrimary, flexShrink: 1 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  infoText: { fontSize: 12, color: C.textSecondary },
  metaText: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  currentTrip: { fontSize: 11, fontWeight: '700', color: C.accent, marginTop: 6 },

  historyBtn: {
    marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)',
  },
  historyBtnText: { fontSize: 12, fontWeight: '700', color: C.accent },

  // ── Badge ─────────────────────────────────────────────────────────────────
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1 },
  badgeText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.3 },

  // ── Empty state ───────────────────────────────────────────────────────────
  emptyState: {
    backgroundColor: 'rgba(77,217,255,0.04)', borderRadius: 16, padding: 28, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(77,217,255,0.10)', marginTop: 8,
  },
  emptyStateText: { color: C.textMuted, fontSize: 14, marginTop: 10, marginBottom: 14 },
  emptyStateBtn: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 12, borderWidth: 1, borderColor: C.accent },
  emptyStateBtnText: { fontSize: 12, fontWeight: '700', color: C.accent },

  // ── Info card ─────────────────────────────────────────────────────────────
  infoCard: {
    marginTop: 20, padding: 14, borderRadius: 14,
    backgroundColor: 'rgba(77,217,255,0.06)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.2)',
  },
  infoCardTitle: { fontSize: 12, fontWeight: '800', color: C.textPrimary, marginBottom: 4 },
  infoCardText: { fontSize: 11, color: C.textMuted, lineHeight: 16 },
});

export default styles;