// OwnerProfile/style.ts
import { StyleSheet, Platform } from 'react-native';

export const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  text: '#E8F4FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textSub: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  red: '#EF4444',
  yellow: '#FBBF24',
  star: '#FBBF24',
  orange: '#F97316',
  blue: '#3B82F6',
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
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3 },
  headerLine: { height: 1.5, width: '100%', opacity: 0.6 },
  headerSpacer: { width: 40 },
  notifBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },

  // ── Pulse dot ──────────────────────────────────────────────────────────────
  pulseDotContainer: { width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  pulseDotOuter: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: C.neonGreen, opacity: 0.3 },
  pulseDotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.neonGreen },

  // ── Scroll ─────────────────────────────────────────────────────────────────
  scrollContent: { paddingBottom: 40 },

  // ── Hero ───────────────────────────────────────────────────────────────────
  heroSection: { alignItems: 'center', paddingTop: 32, paddingBottom: 24, paddingHorizontal: 16 },
  heroTextWrap: { alignItems: 'center' },
  avatarRing: {
    width: 108, height: 108, borderRadius: 54, padding: 3,
    backgroundColor: C.bg, borderWidth: 2, borderColor: 'rgba(0,229,160,0.35)',
    marginBottom: 14,
  },
  avatarGradient: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  avatarText: { fontSize: 38, fontWeight: '800', color: '#0A0A12' },
  cameraChip: {
    position: 'absolute', bottom: 16, right: 2,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: C.neonGreen, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: C.bg,
  },
  ownerName: { fontSize: 22, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.3, marginBottom: 10 },
  ratingPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1, borderColor: C.border, marginBottom: 10,
  },
  ratingDivider: { width: 1, height: 14, backgroundColor: C.border, marginHorizontal: 2 },
  ratingValue: { fontSize: 13, fontWeight: '700', color: C.star },
  ratingCount: { fontSize: 11, color: C.textMuted },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },
  memberText: { fontSize: 12, color: C.textMuted },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(0,229,160,0.1)', borderWidth: 1, borderColor: 'rgba(0,229,160,0.25)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  verifiedText: { fontSize: 11, fontWeight: '700', color: C.neonGreen },

  // ── Stars ──────────────────────────────────────────────────────────────────
  starsRow: { flexDirection: 'row', gap: 2 },

  // ── Stats row ──────────────────────────────────────────────────────────────
  statsRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 12 },
  statCard: {
    flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 14,
    alignItems: 'center', borderWidth: 1, borderColor: C.border, gap: 6,
  },
  statIconBg: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, color: C.textMuted, fontWeight: '500', textAlign: 'center' },

  // ── Section card ───────────────────────────────────────────────────────────
  sectionCard: {
    backgroundColor: C.card, borderRadius: 18,
    marginHorizontal: 16, marginBottom: 12, padding: 16,
    borderWidth: 1, borderColor: C.border,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionHeaderBetween: { justifyContent: 'space-between' },
  sectionHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionHeaderLeftFlex: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  sectionIconWrap: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: 'rgba(0,229,160,0.1)', justifyContent: 'center', alignItems: 'center',
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.textSecondary, letterSpacing: 0.3 },

  // Info rows
  infoRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  infoIconWrap: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: C.textMuted, marginBottom: 2 },
  infoValue: { fontSize: 14, color: C.textPrimary, fontWeight: '500' },
  callChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: C.neonGreen, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
  },
  callChipText: { fontSize: 11, fontWeight: '800', color: C.bg },

  // ── Rating summary ────────────────────────────────────────────────────────
  ratingSummaryRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ratingBigBox: { alignItems: 'center', gap: 4 },
  ratingBigValue: { fontSize: 34, fontWeight: '900', color: C.textPrimary },
  ratingBigSub: { fontSize: 10, color: C.textMuted, marginTop: 2 },
  distColumn: { flex: 1, gap: 5 },
  distRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  distLabel: { fontSize: 11, color: C.textMuted, width: 22 },
  distTrack: {
    flex: 1, height: 6, borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.06)', overflow: 'hidden',
  },
  distFill: { height: '100%', borderRadius: 3, backgroundColor: C.star },
  distCount: { fontSize: 11, color: C.textMuted, width: 18, textAlign: 'right' },

  // ── Reviews ───────────────────────────────────────────────────────────────
  countPill: {
    backgroundColor: 'rgba(0,229,160,0.12)', borderWidth: 1, borderColor: 'rgba(0,229,160,0.25)',
    borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2,
  },
  countPillText: { fontSize: 10, fontWeight: '700', color: C.neonGreen },
  viewAllText: { fontSize: 11, fontWeight: '700', color: C.accent },
  reviewList: { gap: 14 },
  reviewItem: {
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', paddingBottom: 12,
  },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  reviewCompany: { fontSize: 13, fontWeight: '700', color: C.textPrimary },
  reviewRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  reviewRatingNum: { fontSize: 10, color: C.textMuted },
  reviewDate: { fontSize: 10, color: C.textMuted },
  reviewComment: { fontSize: 12, color: C.textSecondary, marginTop: 8, lineHeight: 18 },

  // ── Empty state ───────────────────────────────────────────────────────────
  emptyBlock: { alignItems: 'center', paddingVertical: 20 },
  emptyIconWrap: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center', marginBottom: 10,
  },
  emptyTitle: { fontSize: 13, color: C.textMuted, fontWeight: '600' },
  emptySub: { fontSize: 11, color: C.textMuted, textAlign: 'center', marginTop: 4, paddingHorizontal: 20 },

  // ── Fleet ─────────────────────────────────────────────────────────────────
  truckList: { gap: 8 },
  truckRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: 'rgba(77,217,255,0.08)',
  },
  truckNumber: { fontSize: 13, fontWeight: '700', color: C.textPrimary },
  truckMeta: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  truckBody: { fontSize: 10, color: C.textMuted },

  // ── Menu ───────────────────────────────────────────────────────────────────
  menuContainer: { paddingHorizontal: 16, gap: 8, marginBottom: 4 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.card, padding: 14, borderRadius: 16,
    borderWidth: 1, borderColor: C.border,
  },
  menuIconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  menuText: { flex: 1, fontSize: 15, fontWeight: '600', color: C.textPrimary },
  menuTextDanger: { color: C.red },

  // ── Note ──────────────────────────────────────────────────────────────────
  noteCard: {
    marginHorizontal: 16, marginBottom: 12, padding: 14, borderRadius: 14,
    backgroundColor: 'rgba(77,217,255,0.06)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.2)',
  },
  noteText: { fontSize: 12, color: C.textSecondary, textAlign: 'center' },

  // ── Footer ─────────────────────────────────────────────────────────────────
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, paddingVertical: 20, marginTop: 4,
  },
  footerText: { fontSize: 11, color: C.textMuted, letterSpacing: 0.3 },

  // ── Modal ─────────────────────────────────────────────────────────────────
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  editModal: {
    backgroundColor: C.surface, borderRadius: 24, padding: 20, margin: 16,
    maxHeight: '90%', borderWidth: 1, borderColor: C.border,
  },
  modalScrollContent: { paddingBottom: 20 },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: C.border, alignSelf: 'center', marginBottom: 18 },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: C.textPrimary, textAlign: 'center', marginBottom: 18 },

  // Image picker bottom sheet
  bottomSheet: {
    backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, borderWidth: 1, borderColor: C.border,
  },
  sheetOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  sheetOptionIcon: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  sheetOptionText: { flex: 1, fontSize: 14, fontWeight: '600', color: C.textPrimary },
  sheetCancelBtn: {
    marginTop: 14, paddingVertical: 14, borderRadius: 13, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: C.border,
  },
  sheetCancelText: { color: C.textSecondary, fontSize: 14, fontWeight: '600' },

  // Inputs
  inputGroup: { marginBottom: 14 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: C.textSecondary, marginBottom: 7, letterSpacing: 0.2 },
  inputField: {
    backgroundColor: C.card, borderWidth: 1, borderColor: 'rgba(77,217,255,0.12)',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: C.textPrimary,
  },
  inputDisabled: { opacity: 0.55 },
  textArea: { height: 80, textAlignVertical: 'top' },

  // Show password toggle
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  toggleText: { color: C.textSecondary, fontSize: 13 },

  // Notification settings rows
  notifRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  notifIcon: {
    width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(77,217,255,0.09)',
  },
  notifTextWrap: { flex: 1 },
  notifLabel: { color: C.textPrimary, fontSize: 14, fontWeight: '600' },
  notifSub: { color: C.textMuted, fontSize: 12, marginTop: 2 },
  notifLinkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 16 },
  notifLinkText: { color: C.textSecondary, fontSize: 13 },

  // Modal buttons
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: 18 },
  cancelBtn: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', paddingVertical: 14,
    borderRadius: 13, alignItems: 'center', borderWidth: 1, borderColor: C.border,
  },
  cancelBtnText: { color: C.textSecondary, fontSize: 14, fontWeight: '600' },
  saveBtn: { flex: 1, borderRadius: 13, overflow: 'hidden' },
  saveBtnGrad: { paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#0D1B35', fontSize: 14, fontWeight: '800' },
});

export default styles;