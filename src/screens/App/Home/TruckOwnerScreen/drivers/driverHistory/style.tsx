
import { StyleSheet } from 'react-native';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: '#142642',
  border: 'rgba(77,217,255,0.15)',
  text: '#E8F4FF',
  secondary: '#6BBEE0',
  muted: '#7190A8',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  red: '#FF6B7A',
  yellow: '#FBBF24',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  header: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#14203F',
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#22304E',
    borderWidth: 1,
    borderColor: C.border,
  },

  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: C.text,
    fontSize: 17,
    fontWeight: '800',
    marginHorizontal: 10,
  },

  headerSpacer: {
    width: 38,
  },

  headerLine: {
    height: 2,
    backgroundColor: C.cyan,
    opacity: 0.85,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 35,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  loadingText: {
    color: C.secondary,
    marginTop: 15,
    fontSize: 14,
  },

  errorText: {
    color: C.text,
    textAlign: 'center',
    marginTop: 14,
    fontSize: 15,
    lineHeight: 23,
  },

  backAction: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.cyan,
    marginTop: 20,
  },

  backActionText: {
    color: C.cyan,
    fontWeight: '700',
  },

  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    marginBottom: 24,
  },

  driverAvatar: {
    width: 53,
    height: 53,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4DD9FF20',
    borderWidth: 1,
    borderColor: '#4DD9FF55',
  },

  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: C.cyan,
  },

  driverDetails: {
    flex: 1,
    marginLeft: 13,
  },

  driverName: {
    color: C.text,
    fontSize: 17,
    fontWeight: '800',
  },

  driverSubtitle: {
    color: C.muted,
    fontSize: 12,
    marginTop: 5,
  },

  sectionTitle: {
    color: C.text,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 13,
  },

  statsContainer: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 27,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 4,
    borderRadius: 16,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },

  tripStatIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    backgroundColor: '#4DD9FF18',
  },

  profitStatIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    backgroundColor: '#00E5A018',
  },

  ratingStatIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    backgroundColor: '#FBBF2418',
  },

  statNumber: {
    color: C.text,
    fontSize: 19,
    fontWeight: '900',
  },

  statLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 3,
  },

  sectionSubtitle: {
    color: C.muted,
    fontSize: 12,
    marginTop: -7,
    marginBottom: 14,
  },

  emptyCard: {
    alignItems: 'center',
    paddingVertical: 35,
    paddingHorizontal: 20,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
  },

  emptyTitle: {
    color: C.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 14,
  },

  emptySubtitle: {
    color: C.muted,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },

  tripCard: {
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: C.border,
  },

  tripTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  tripIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4DD9FF18',
  },

  tripTitleContainer: {
    flex: 1,
    marginLeft: 11,
    marginRight: 6,
  },

  tripNumber: {
    color: C.cyan,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 5,
  },

  tripRoute: {
    color: C.text,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 20,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 14,
    gap: 8,
  },

  dateText: {
    flex: 1,
    color: C.secondary,
    fontSize: 11,
  },

  financialGrid: {
    flexDirection: 'row',
    backgroundColor: C.bg,
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 4,
  },

  financialItem: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },

  financialLabel: {
    color: C.muted,
    fontSize: 10,
    marginBottom: 7,
  },

  financialValue: {
    fontSize: 13,
    fontWeight: '800',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 13,
    gap: 7,
  },

  ratingText: {
    color: C.yellow,
    fontSize: 12,
    fontWeight: '700',
  },

  viewDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 12,
    marginTop: 13,
    gap: 6,
  },

  viewDetailsText: {
    color: C.cyan,
    fontSize: 12,
    fontWeight: '700',
  },
});

export default styles;