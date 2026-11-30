
import { StyleSheet } from 'react-native';

export const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  cardSolid: '#162545',
  border: 'rgba(77,217,255,0.15)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  cyan: '#4DD9FF',
  green: '#00E5A0',
  neonGreen: '#00E5A0',
  red: '#EF4444',
  yellow: '#FBBF24',
  orange: '#F97316',
  blue: '#3B82F6',
  muted: '#2E4D66',
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  header: {
    backgroundColor: C.bg,
    alignItems: 'center',
    paddingBottom: 0,
  },
  headerTitle: {
    color: C.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    paddingBottom: 14,
  },
  headerLine: {
    height: 2,
    width: '100%',
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  centerTitle: {
    color: C.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 16,
    textAlign: 'center',
  },
  centerSub: {
    color: C.textSecondary,
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 19,
  },
  bigIcon: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },

  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
  primaryBtn: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryBtnGrad: {
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  primaryBtnText: {
    color: C.bg,
    fontWeight: '800',
    fontSize: 13,
  },
  outlineBtn: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: C.surface,
  },
  outlineBtnText: {
    color: C.textSecondary,
    fontWeight: '700',
    fontSize: 13,
  },

  scroll: {
    padding: 18,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.border,
    padding: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${C.green}1A`,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    color: C.textPrimary,
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: C.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 19,
  },

  label: {
    color: C.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 4,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  inputDisabled: {
    opacity: 0.7,
  },
  input: {
    flex: 1,
    color: C.textPrimary,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 15,
  },

  infoBox: {
    backgroundColor: `${C.accent}12`,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: `${C.accent}33`,
    padding: 14,
    marginBottom: 18,
  },
  infoTitle: {
    color: C.accent,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  infoText: {
    color: C.textSecondary,
    fontSize: 12,
    marginLeft: 8,
  },

  submit: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 4,
  },
  submitGrad: {
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: C.bg,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
});
