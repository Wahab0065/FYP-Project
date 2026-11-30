import { StyleSheet } from 'react-native';
import { AppFontsFamily, AppFontSize, HP, WP } from '../../../shared/exporter';
import C from '../../../components/primitive/colorList';

const styles = StyleSheet.create({

  keyboardView: {
    flex: 1,
    backgroundColor: C.bg,
  },

  scrollContent: {
    flexGrow: 1,
  },

  bg: {
    flex: 1,
    minHeight: HP('100'),
    backgroundColor: C.bg,
    paddingHorizontal: WP('7'),
    paddingBottom: WP('4'),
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
    backgroundColor: '#4DD9FF',
  },

  tagText: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 11,
    color: '#4DD9FF',
    letterSpacing: 1.2,
  },

  // ── Heading ───────────────────────────────────────
  h1: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.mainheading,
    color: '#E8F4FF',
    lineHeight: AppFontSize.mainheading * 1.15,
    letterSpacing: -0.5,
    marginBottom: WP('2'),
  },

  h1Muted: {
    color: '#5A8AAA',
  },

  sub: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 12,
    color: '#4A6B84',
    letterSpacing: 0.2,
    marginBottom: WP('8'),
  },

  // ── Field ─────────────────────────────────────────
  fieldWrap: {
    marginBottom: WP('4'),
  },

  fLabel: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 10,
    color: '#4A6B84',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: WP('2'),
  },

  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.15)',
    borderRadius: 12,
    paddingHorizontal: WP('4'),
    height: HP('7'),
  },

  inputIconTxt: {
    fontSize: 15,
    color: 'rgba(77,217,255,0.6)',
    marginRight: WP('2'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  inp: {
    flex: 1,
    height: HP('7'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.TITLE3,
    color: '#E8F4FF',
  },

  eyeBtn: {
    padding: 6,
  },

  eyeTxt: {
    fontSize: 14,
    color: '#4A6B84',
  },

  // ── Forgot ────────────────────────────────────────
  forgotRow: {
    alignItems: 'flex-end',
    marginBottom: WP('7'),
    marginTop: WP('1'),
  },

  forgotTxt: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 11,
    color: '#4D7EA0',
    letterSpacing: 0.3,
  },

  // ── CTA Button ────────────────────────────────────
  btnWrap: {
    borderRadius: 12,
    marginBottom: WP('5'),
  },

  btn: {
    width: '100%',
    paddingVertical: HP('1.8'),
    backgroundColor: 'rgba(13,27,53,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(77,217,255,0.45)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  btnShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 80,
    height: '100%',
    backgroundColor: 'rgba(77,217,255,0.10)',
    transform: [{ skewX: '-20deg' }],
  },

  btnTxt: {
    fontFamily: AppFontsFamily.Poppins_Bold,
    fontSize: AppFontSize.TITLE3,
    color: '#4DD9FF',
    letterSpacing: 0.8,
  },

  // ── Sign up ───────────────────────────────────────
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: WP('5'),
  },

  signupTxt: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 11,
    color: '#4A6B84',
    letterSpacing: 0.3,
  },

  signupLink: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 11,
    color: '#6BBEE0',
    textDecorationLine: 'underline',
  },

  // ── Bottom Wave ───────────────────────────────────
  bottomWrap: {
    marginTop: 'auto',
    paddingTop: WP('3'),
  },

  verRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: WP('2'),
  },

  verDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(77,217,255,0.3)',
  },

  verTxt: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 9,
    color: '#2E4D66',
    letterSpacing: 1,
  },

  // ── Error ─────────────────────────────────────────
  errorText: {
    color: '#ff4d4d',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255,77,77,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,77,77,0.25)',
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    letterSpacing: 0.3,
  },
});

export default styles;
