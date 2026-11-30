// screens/company/MyBookings.style.ts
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
  safeArea: { 
    flex: 1, 
    backgroundColor: C.bg 
  },
  
  loadingContainer: { 
    flex: 1, 
    backgroundColor: C.bg, 
    justifyContent: 'center', 
    alignItems: 'center', 
    gap: 12 
  },
  loadingTitle: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: C.textPrimary, 
    marginTop: 8 
  },
  loadingSubtitle: { 
    fontSize: 13, 
    color: C.textMuted 
  },
  
  headerWrapper: {
    backgroundColor: C.bg,
    zIndex: 10,
    ...Platform.select({
      ios: { 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 4 }, 
        shadowOpacity: 0.5, 
        shadowRadius: 12 
      },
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
  backBtn: { 
    width: 42, 
    height: 42, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  backBtnInner: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtn: { 
    width: 42, 
    height: 42, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  headerTitle: { 
    fontSize: 20, 
    fontWeight: '800', 
    color: C.textPrimary, 
    flex: 1, 
    textAlign: 'center' 
  },
  headerLine: { 
    height: 2, 
    width: '100%' 
  },
  
  scrollContent: { 
    paddingBottom: 40, 
    paddingTop: 8 
  },
  
  searchContainer: { 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    backgroundColor: C.bg 
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 46,
    gap: 8,
  },
  searchInput: { 
    flex: 1, 
    fontSize: 15, 
    color: C.textPrimary, 
    paddingVertical: 10 
  },
  
  tabsContainer: { 
    marginTop: 8,
    marginBottom: 4,
  },
  tabsScrollContent: { 
    paddingHorizontal: 16, 
    paddingVertical: 4,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 30,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  tabButtonActive: {
    backgroundColor: C.neonGreen,
    borderColor: C.neonGreen,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: C.textSecondary,
  },
  tabLabelActive: {
    color: C.bg,
  },
  tabCount: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 14,
    minWidth: 26,
    alignItems: 'center',
  },
  tabCountActive: {
    backgroundColor: 'rgba(10,10,18,0.2)',
  },
  tabCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: C.textSecondary,
  },
  tabCountTextActive: {
    color: C.bg,
  },
  
  bookingsList: { 
    paddingHorizontal: 16, 
    gap: 12, 
    marginTop: 12 
  },
  bookingCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
  },
  locationRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10,
    marginBottom: 14,
  },
  locationItem: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10,
  },
  locationDotPickup: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,229,160,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationDotDropoff: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(107,190,224,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationText: { 
    fontSize: 13, 
    fontWeight: '600', 
    color: C.textPrimary, 
    flex: 1,
  },
  
  cardDetails: { 
    gap: 8, 
    marginBottom: 12,
  },
  detailRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10,
  },
  detailText: { 
    fontSize: 13, 
    color: C.textSecondary,
    flex: 1,
  },
  
  cardFooter: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10, 
    flexWrap: 'wrap',
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 24,
  },
  statusText: { 
    fontSize: 12, 
    fontWeight: '600',
  },
  
  emptyContainer: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 60, 
    paddingHorizontal: 32 
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: C.textSecondary, 
    textAlign: 'center', 
    marginBottom: 16 
  },
  emptyButton: { 
    borderRadius: 12, 
    overflow: 'hidden' 
  },
  emptyButtonGradient: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    paddingHorizontal: 20, 
    paddingVertical: 12 
  },
  emptyButtonText: { 
    fontSize: 14, 
    fontWeight: '700', 
    color: C.bg 
  },
  
  footer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 7, 
    paddingVertical: 20, 
    marginTop: 20 
  },
  footerText: { 
    fontSize: 11, 
    color: C.textMuted, 
    letterSpacing: 0.3 
  },
  
  pulseDotContainer: { 
    width: 14, 
    height: 14, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  pulseDotOuter: { 
    position: 'absolute', 
    width: 10, 
    height: 10, 
    borderRadius: 5, 
    backgroundColor: C.neonGreen, 
    opacity: 0.3 
  },
  pulseDotInner: { 
    width: 6, 
    height: 6, 
    borderRadius: 3, 
    backgroundColor: C.neonGreen 
  },
});

export default styles;