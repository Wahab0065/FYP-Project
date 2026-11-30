// TruckDetails/style.ts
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

  // ── Not found ─────────────────────────────────────────────────────────────
  notFoundBlock: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14, paddingHorizontal: 30 },
  notFoundText: { fontSize: 15, color: C.red, fontWeight: '700' },
  notFoundBtn: { paddingHorizontal: 22, paddingVertical: 13, borderRadius: 13 },
  notFoundBtnText: { fontSize: 13, fontWeight: '800', color: '#0D1B35' },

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
  scrollContent: { padding: 16, paddingBottom: 40 },

  // ── Hero ──────────────────────────────────────────────────────────────────
  heroCard: {
    borderRadius: 20, padding: 18, marginBottom: 14,
    borderWidth: 1, borderColor: 'rgba(77,217,255,0.25)',
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIconWrap: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: 'rgba(77,217,255,0.15)', justifyContent: 'center', alignItems: 'center',
  },
  heroLabel: { fontSize: 11, color: C.textSecondary },
  heroValue: { fontSize: 22, fontWeight: '900', color: C.textPrimary, marginTop: 2 },

  // ── Section card ──────────────────────────────────────────────────────────
  sectionCard: {
    backgroundColor: C.card, borderRadius: 18, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: C.border,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: C.textPrimary, marginBottom: 12 },

  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  infoLabel: { fontSize: 12, color: C.textMuted },
  infoValue: { fontSize: 13, fontWeight: '700', color: C.textPrimary },

  // ── Driver ────────────────────────────────────────────────────────────────
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  driverIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,229,160,0.12)', justifyContent: 'center', alignItems: 'center',
  },
  driverName: { fontSize: 15, fontWeight: '800', color: C.textPrimary },
  driverPhoneRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  driverPhone: { fontSize: 12, color: C.textMuted },
  callBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: C.neonGreen, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
  },
  callBtnText: { fontSize: 12, fontWeight: '800', color: C.bg },

  // ── Current trip ──────────────────────────────────────────────────────────
  tripCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(77,217,255,0.08)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.25)',
    borderRadius: 16, padding: 14, marginBottom: 12,
  },
  tripLabel: { fontSize: 12, fontWeight: '800', color: C.accent },
  tripSub: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  trackBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 11 },
  trackBtnText: { fontSize: 12, fontWeight: '800', color: '#0D1B35' },

  // ── Actions ───────────────────────────────────────────────────────────────
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 6 },
  editBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: C.border,
  },
  editBtnText: { fontSize: 13, fontWeight: '700', color: C.textSecondary },
  backListBtn: { paddingVertical: 14, borderRadius: 13, alignItems: 'center' },
  backListBtnText: { fontSize: 13, fontWeight: '800', color: '#0D1B35' },

  // ── Badge ─────────────────────────────────────────────────────────────────
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9, borderWidth: 1 },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },
});

export default styles;