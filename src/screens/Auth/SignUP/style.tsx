// screens/auth/SignUp/styles.ts
import { StyleSheet } from 'react-native'
import { AppFontsFamily, AppFontSize, HP, WP } from '../../../shared/exporter'

// Theme Colors (Matching Login Screen)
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
  purple: '#6BBEE0',
  star: '#FBBF24',
  orange: '#F97316',
  red: '#EF4444',
  muted: '#2E4D66',
};

const styles = StyleSheet.create({

  bg: {
    flex: 1,
    minHeight: HP('100'),
    backgroundColor: C.bg,
    paddingHorizontal: WP('7'),
    paddingBottom: WP('10'),
    overflow: 'hidden',
  },

  // ── Tag pill ──────────────────────────────────────
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(77,217,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.25)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
    marginTop: WP('22'),
    marginBottom: WP('5'),
  },

  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.accent,
  },

  tagText: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 11,
    color: C.accent,
    letterSpacing: 1.2,
  },

  // ── Heading ───────────────────────────────────────
  h1: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.mainheading,
    color: C.textPrimary,
    lineHeight: AppFontSize.mainheading * 1.15,
    letterSpacing: -0.5,
    marginBottom: WP('2'),
  },

  sub: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 12,
    color: C.textMuted,
    letterSpacing: 0.2,
    marginBottom: WP('8'),
  },

  // ── Field / Card ─────────────────────────────────────────
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: WP('4'),
    height: HP('7'),
  },

  cardTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  iconStyle: {
    fontSize: 24,
    marginRight: WP('3'),
  },

  inputIconTxt: {
    fontSize: AppFontSize.TITLE2,
    color: C.textSecondary,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    flex: 1,
  },

  selectedCard: {
    backgroundColor: 'rgba(77,217,255,0.08)',
    borderColor: C.accent,
    borderWidth: 2,
  },

  selectedText: {
    color: C.textPrimary,
  },

  checkMark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkMarkText: {
    color: C.bg,
    fontSize: 14,
    fontWeight: 'bold',
  },

  // ── CTA button ────────────────────────────────────
  btnWrap: {
    borderRadius: 12,
    marginTop: WP('10'),
    marginBottom: WP('7'),
  },

  btn: {
    width: '100%',
    paddingVertical: HP('2'),
    backgroundColor: 'rgba(13,27,53,0.85)',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },

  btnActive: {
    backgroundColor: C.accent,
    borderColor: C.accent,
  },

  buttonDisabled: {
    opacity: 0.5,
  },

  btnTxt: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.TITLE2,
    color: C.textPrimary,
    letterSpacing: 0.5,
  },

  // Active button text color
  btnActiveText: {
    color: C.bg,
  },

  // ── Sign up ───────────────────────────────────────
  signupRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: WP('5'),
  },

  signupTxt: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 11,
    color: C.textMuted,
    letterSpacing: 0.3,
  },

  signupLink: {
    color: C.accent,
    textDecorationLine: 'underline',
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 11,
  },
})

export default styles