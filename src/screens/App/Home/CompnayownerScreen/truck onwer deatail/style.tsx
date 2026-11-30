// src/screens/App/Home/CompanyownerScreen/TruckOwnersList/style.ts
import { StyleSheet, Platform, Dimensions } from 'react-native';

const { width: SW } = Dimensions.get('window');

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  borderLight: 'rgba(77,217,255,0.08)',
  text: '#E8F4FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',
  accent: '#4DD9FF',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  neonBlue: '#4DD9FF',
  purple: '#6BBEE0',
  star: '#FBBF24',
  orange: '#F97316',
  red: '#EF4444',
  muted: '#2E4D66',
};

const styles = StyleSheet.create({
  // Container
  container: { flex: 1, backgroundColor: C.bg },

  // Loading
  loadingContainer: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  loadingInner: { alignItems: 'center', gap: 12 },
  loadingTitle: { fontSize: 18, fontWeight: '700', color: C.textPrimary, marginTop: 8 },
  loadingSubtitle: { fontSize: 13, color: C.textMuted },

  // Header
  headerWrapper: { zIndex: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 54 : 44, paddingBottom: 14 },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backBtnInner: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: C.border, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: C.textPrimary, letterSpacing: 0.4 },
  headerCountBadge: { backgroundColor: 'rgba(77,217,255,0.15)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.3)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  headerCountText: { fontSize: 11, fontWeight: '700', color: C.accent },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 5, width: 60, justifyContent: 'flex-end' },
  liveLabel: { fontSize: 10, fontWeight: '800', color: C.neonGreen, letterSpacing: 1 },
  headerLine: { height: 1.5, width: '100%', opacity: 0.6 },

  // Pulse Dot
  pulseDotContainer: { width: 14, height: 14, justifyContent: 'center', alignItems: 'center' },
  pulseDotOuter: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: C.neonGreen, opacity: 0.3 },
  pulseDotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.neonGreen },

  // Scroll
  scrollContent: { paddingBottom: 80 },

  // Search
  searchWrapper: { paddingHorizontal: 16, paddingTop: 16 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 2, borderWidth: 1.5, borderColor: 'rgba(77,217,255,0.25)', gap: 10 },
  searchInput: { flex: 1, paddingVertical: 13, fontSize: 14, color: C.textPrimary },
  clearBtn: { padding: 4 },

  // Sort Chips
  sortRow: { marginTop: 12 },
  sortRowContent: { paddingHorizontal: 16, gap: 10 },
  sortChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.surface, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24, borderWidth: 1.5, borderColor: 'rgba(77,217,255,0.15)' },
  sortChipActive: { backgroundColor: C.accent + '1A', borderColor: C.accent },
  sortChipText: { fontSize: 13, fontWeight: '600', color: C.textMuted },
  sortChipTextActive: { color: C.accent },

  // Stats Bar
  statsBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  statsLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statsLabel: { fontSize: 12, color: C.textMuted },
  statsValue: { fontSize: 13, fontWeight: '700', color: C.accent },
  clearAllBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(77,217,255,0.15)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.3)' },
  clearAllText: { fontSize: 11, fontWeight: '600', color: C.accent },

  // Empty State
  emptyState: { alignItems: 'center', paddingTop: 64, paddingBottom: 40, gap: 12 },
  emptyIconWrapper: { width: 80, height: 80, borderRadius: 40, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: C.textSecondary },
  emptySubtitle: { fontSize: 13, color: C.textMuted },
  emptyBtn: { marginTop: 8, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, backgroundColor: 'rgba(77,217,255,0.1)', borderWidth: 1, borderColor: 'rgba(77,217,255,0.3)' },
  emptyBtnText: { fontSize: 13, fontWeight: '700', color: C.accent },

  // Card List
  cardList: { paddingHorizontal: 16, paddingTop: 12, gap: 14 },

  // Card
  ownerCard: { backgroundColor: C.card, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  topAccentBar: { height: 3, width: '100%' },
  cardInner: { flexDirection: 'row', gap: 14, padding: 16 },

  // Avatar
  avatarWrapper: { position: 'relative' },
  avatarGradient: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImage: { width: 56, height: 56, borderRadius: 16 },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#fff' },
  crownBadge: { position: 'absolute', top: -4, right: -4, width: 20, height: 20, borderRadius: 10, backgroundColor: C.neonGreen, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: C.bg },
  crownEmoji: { fontSize: 10 },

  // Owner Info
  ownerInfo: { flex: 1, gap: 8 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  ownerName: { fontSize: 16, fontWeight: '700', color: C.textPrimary, flexShrink: 1 },
  ratingBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 0.5 },
  ratingBadgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },

  // Stars Row
  starsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ratingValue: { fontSize: 12, color: C.textMuted },

  // Stats Row Card
  statsRowCard: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  statChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statChipText: { fontSize: 11, color: C.textMuted },
  zeroTripsText: { color: C.orange, fontWeight: '600' },

  // Details Row
  detailsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  locationChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(77,217,255,0.08)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(77,217,255,0.2)' },
  locationText: { fontSize: 11, color: C.accent, fontWeight: '500' },
  callChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(0,229,160,0.08)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(0,229,160,0.2)' },
  callText: { fontSize: 11, color: C.neonGreen, fontWeight: '500' },

  // Profile Hint
  profileHint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 6 },
  profileHintText: { fontSize: 11, fontWeight: '600', color: C.accent },

  // Footer
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 20, marginTop: 8, borderTopWidth: 1, borderTopColor: 'rgba(77,217,255,0.1)', marginBottom: 50 },
  footerText: { fontSize: 11, color: C.textMuted },
});

export default styles;