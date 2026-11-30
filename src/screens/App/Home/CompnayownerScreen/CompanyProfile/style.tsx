// CompanyProfile/style.ts
import { StyleSheet, Platform, Dimensions } from 'react-native';

const { width: SW } = Dimensions.get('window');

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  text: '#E8F4FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textSub: '#6BBEE0',
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',
  accent: '#4DD9FF',
  accent2: '#6BBEE0',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  neonPurple: '#6BBEE0',
  orange: '#F97316',
  red: '#EF4444',
  yellow: '#FBBF24',
  star: '#FBBF24',
  muted: '#2E4D66',
};

const styles = StyleSheet.create({
  // ── Layout ─────────────────────────────────────────────────────────────────
  container: { flex: 1, backgroundColor: C.bg },

  // ── Loading ────────────────────────────────────────────────────────────────
  loadingContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingTitle: { fontSize: 18, fontWeight: '700', color: C.textPrimary, marginTop: 8 },
  loadingSubtitle: { fontSize: 13, color: C.textMuted },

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
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.4 },
  notifBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  notifRedDot: {
    position: 'absolute', top: 8, right: 8,
    width: 7, height: 7, borderRadius: 3.5,
    backgroundColor: '#EF4444',
    borderWidth: 1, borderColor: C.bg,
  },
  headerLine: { height: 1.5, width: '100%', opacity: 0.6 },

  // ── Pulse dot ──────────────────────────────────────────────────────────────
  pulseDotContainer: { width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  pulseDotOuter: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: C.neonGreen, opacity: 0.3 },
  pulseDotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.neonGreen },

  // ── Scroll ──────────────────────────────────────────────────────────────────
  scrollContent: { paddingBottom: 52 },

  // ── Hero ───────────────────────────────────────────────────────────────────
  heroSection: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  avatarGlow: {
    position: 'absolute',
    top: 27, 
    width: 115, 
    height: 115,
    borderRadius: 90,
  },
  avatarRing: {
    width: 108,
    height: 108,
    borderRadius: 54,
    padding: 3,
    backgroundColor: C.bg,
    borderWidth: 2,
    borderColor: 'rgba(0,229,160,0.35)',
    marginBottom: 14,
  },
  avatarGradient: {
    width: 100, height: 100, borderRadius: 50,
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  avatarText: { fontSize: 38, fontWeight: '800', color: '#0A0A12' },
  cameraChip: {
    position: 'absolute',
    bottom: 12,
    right: -2,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: C.neonGreen,
    borderWidth: 2, borderColor: C.bg,
    justifyContent: 'center', alignItems: 'center',
  },
  ownerName: { fontSize: 22, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3, marginBottom: 10 },
  ratingPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: C.surface,
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1, borderColor: C.border,
    marginBottom: 10,
  },
  ratingDivider: { width: 1, height: 14, backgroundColor: C.border, marginHorizontal: 2 },
  ratingValue: { fontSize: 13, fontWeight: '700', color: C.star },
  ratingCount: { fontSize: 11, color: C.textMuted },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
  memberText: { fontSize: 12, color: C.textMuted },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(0,229,160,0.08)',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1, borderColor: 'rgba(0,229,160,0.2)',
  },
  verifiedText: { fontSize: 11, fontWeight: '600', color: C.neonGreen },

  // ── Stats ──────────────────────────────────────────────────────────────────
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 12 },
  statCard: {
    flex: 1, backgroundColor: C.card,
    borderRadius: 16, padding: 14,
    alignItems: 'center',
    borderWidth: 1, borderColor: C.border, gap: 6,
  },
  statIconBg: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, color: C.textMuted, fontWeight: '500' },

  // ── Section card ───────────────────────────────────────────────────────────
  sectionCard: {
    backgroundColor: C.card,
    borderRadius: 18,
    marginHorizontal: 16, marginBottom: 12,
    padding: 16,
    borderWidth: 1, borderColor: C.border,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: 'rgba(0,229,160,0.1)',
    justifyContent: 'center', alignItems: 'center',
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.textSecondary, flex: 1, letterSpacing: 0.3 },

  // Info rows
  infoRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  infoIconWrap: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: C.textMuted, marginBottom: 2 },
  infoValue: { fontSize: 14, color: C.textPrimary, fontWeight: '500' },

  // ── Menu ───────────────────────────────────────────────────────────────────
  menuContainer: { paddingHorizontal: 16, gap: 8, marginBottom: 4 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.card,
    padding: 14, borderRadius: 16,
    borderWidth: 1, borderColor: C.border,
  },
  menuIconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  menuText: { flex: 1, fontSize: 15, fontWeight: '600', color: C.textPrimary },

  // Notif badge
  notifCountBadge: {
    backgroundColor: 'rgba(77,217,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(77,217,255,0.3)',
    borderRadius: 8,
    paddingHorizontal: 7, paddingVertical: 2,
  },
  notifCountText: { fontSize: 11, fontWeight: '700', color: C.accent },

  // Notif dropdown
  notifDropdown: {
    backgroundColor: C.surface,
    borderRadius: 14, padding: 4,
    borderWidth: 1, borderColor: C.border,
    marginTop: 4,
  },
  notifItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 12, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  notifDot: { width: 7, height: 7, borderRadius: 3.5 },
  notifTitle: { fontSize: 13, color: C.textPrimary, fontWeight: '500' },
  notifTime: { fontSize: 10, color: C.textMuted, marginTop: 2 },

  // ── Footer ─────────────────────────────────────────────────────────────────
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, paddingVertical: 20, marginTop: 4,
  },
  footerText: { fontSize: 11, color: C.textMuted, letterSpacing: 0.3 },

  // ── Modals ─────────────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)', // Darker overlay to match theme
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: C.border,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  editModal: {
    backgroundColor: C.surface,
    borderRadius: 24,
    padding: 20,
    margin: 16,
    maxHeight: '88%',
    borderWidth: 1,
    borderColor: C.border,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.border,
    alignSelf: 'center',
    marginBottom: 18,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.textPrimary,
    textAlign: 'center',
    marginBottom: 18,
  },

  // Sheet options
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  sheetOptionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetOptionText: {
    flex: 1,
    fontSize: 15,
    color: C.textPrimary,
    fontWeight: '500',
  },
  sheetCancelBtn: {
    marginTop: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  sheetCancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: C.textSecondary,
  },

  // Inputs
  inputGroup: { marginBottom: 14 },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: C.textSecondary,
    marginBottom: 7,
    letterSpacing: 0.2,
  },
  inputField: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: C.textPrimary,
  },
  textArea: { height: 80, textAlignVertical: 'top' },

  // Modal buttons
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 18 },
  cancelBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 14,
    borderRadius: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  cancelBtnText: {
    color: C.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  saveBtn: { flex: 1, borderRadius: 13, overflow: 'hidden' },
  saveBtnGrad: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#0D1B35',
    fontSize: 14,
    fontWeight: '800',
  },
});

export default styles;