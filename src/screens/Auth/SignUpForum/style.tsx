// screens/auth/companyOwnerForum/styles.ts
import { StyleSheet } from 'react-native';
import { AppFontsFamily, AppFontSize, HP, WP } from '../../../shared/exporter';

// Theme Colors (Matching Dashboard)
const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.15)',
  borderLight: 'rgba(77,217,255,0.08)',
  text: '#E8F4FF',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textSub: '#6BBEE0',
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

  // ── Layout ────────────────────────────────────────
  bg: {
    flex: 1,
    minHeight: HP('100'),
    backgroundColor: C.bg,
    paddingHorizontal: WP('7'),
    paddingBottom: WP('12'),
    overflow: 'hidden',
  },

  // ── Header ────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: WP('14'),
    marginBottom: WP('6'),
  },

  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backBtnText: {
    fontSize: 18,
    color: C.textPrimary,
  },

  // ── Tag Pill (same as login) ───────────────────────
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
    marginBottom: WP('4'),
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
    letterSpacing: 0.5,
  },

  // ── Heading ───────────────────────────────────────
  h1: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.mainheading,
    color: C.textPrimary,
    lineHeight: AppFontSize.mainheading * 1.15,
    letterSpacing: -0.5,
    marginBottom: WP('1'),
  },

  h1Muted: {
    color: C.textMuted,
  },

  sub: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 12,
    color: C.textMuted,
    letterSpacing: 0.2,
    marginBottom: WP('6'),
  },

  // ── Field Label ───────────────────────────────────
  textStyle: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 10,
    color: C.textSecondary,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: WP('4'),
    marginBottom: WP('2'),
  },

  // ── Text Input ────────────────────────────────────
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

  inputAnimWrapper: {
    borderRadius: 12,
    marginBottom: WP('1'),
  },

  input: {
    flex: 1,
    height: HP('7'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.TITLE3,
    color: C.textPrimary,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: WP('4'),
  },

  inputIconTxt: {
    fontSize: 15,
    color: C.textMuted,
    marginRight: WP('2'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  inp: {
    flex: 1,
    height: HP('7'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.TITLE3,
    color: C.textPrimary,
  },

  // ── Picker ────────────────────────────────────────
  pickerBox: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    overflow: 'hidden',
    height: HP('7'),
    justifyContent: 'center',
  },

  picker: {
    height: HP('7'),
    color: C.textPrimary,
  },

  // ── Password ──────────────────────────────────────
  passwordBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: WP('4'),
    height: HP('7'),
  },

  passwordInput: {
    flex: 1,
    height: HP('7'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.TITLE3,
    color: C.textPrimary,
  },

  eyeBtn: {
    padding: 6,
  },

  eyeTxt: {
    fontSize: 14,
    color: C.textMuted,
  },

  // ── Strength Bar ──────────────────────────────────
  barOuter: {
    height: 4,
    borderRadius: 10,
    backgroundColor: C.surface,
    marginTop: WP('2'),
    overflow: 'hidden',
  },

  barFill: {
    height: '100%',
    borderRadius: 10,
  },

  // ── Input error state ─────────────────────────────
  inputBoxError: {
    borderColor: C.red,
  },

  errorSmall: {
    marginTop: 5,
    fontSize: 10,
    color: C.red,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    letterSpacing: 0.2,
  },

  successSmall: {
    marginTop: 5,
    fontSize: 10,
    color: C.green,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    letterSpacing: 0.2,
  },

  // ── Error ─────────────────────────────────────────
  errorText: {
    color: C.red,
    marginTop: WP('3'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 12,
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  // ── CTA Button ────────────────────────────────────
  btnWrap: {
    borderRadius: 12,
    marginTop: WP('7'),
    marginBottom: WP('4'),
  },

  button: {
    width: '100%',
    paddingVertical: HP('2'),
    backgroundColor: C.accent,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.TITLE2,
    color: C.bg,
    letterSpacing: 0.5,
  },

  // ── Success Modal ─────────────────────────────────
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalBox: {
    width: WP('78'),
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: WP('7'),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
    elevation: 20,
  },

  checkIcon: {
    fontSize: 44,
    color: C.accent,
    marginBottom: WP('3'),
  },

  successTitle: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.TITLE1,
    color: C.textPrimary,
    marginBottom: WP('1'),
    letterSpacing: -0.3,
  },

  successMsg: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 12,
    color: C.textMuted,
    marginBottom: WP('6'),
    letterSpacing: 0.3,
  },

  okButton: {
    backgroundColor: C.accent,
    paddingVertical: HP('1.5'),
    paddingHorizontal: WP('10'),
    borderRadius: 12,
  },

  okText: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: AppFontSize.TITLE2,
    color: C.bg,
    letterSpacing: 0.5,
  },

  // ── Terms & Conditions ─────────────────────────────────
  termsContainer: {
    marginTop: WP('4'),
    marginBottom: WP('2'),
  },

  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },

  termsText: {
    fontFamily: AppFontsFamily.Poppins_Regular,
    fontSize: 12,
    color: C.textMuted,
    flex: 1,
    lineHeight: 18,
  },

  linkText: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    color: C.accent,
    textDecorationLine: 'underline',
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  // ✅ ADD THESE NEW STYLES

  // ── Loading Indicator ─────────────────────────────────
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(13,27,53,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },

  loadingBox: {
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: WP('6'),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },

  loadingText: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 14,
    color: C.textPrimary,
    marginTop: WP('3'),
    letterSpacing: 0.3,
  },

  // ── ScrollView Container ──────────────────────────────
  scrollContent: {
    flexGrow: 1,
  },

  // ── Keyboard Avoidance ────────────────────────────────
  keyboardView: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // ── Focused Input Style ───────────────────────────────
  inputFocused: {
    borderColor: C.accent,
    borderWidth: 2,
  },

  // ── Picker Item Style ─────────────────────────────────
  pickerItem: {
    color: C.textPrimary,
    fontSize: AppFontSize.TITLE3,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  // ── Dropdown Icon Style ───────────────────────────────
  dropdownIcon: {
    color: C.textMuted,
  },

  // ── Success Alert Style ───────────────────────────────
  successAlert: {
    backgroundColor: C.green,
    borderRadius: 12,
    padding: WP('3'),
    marginBottom: WP('3'),
  },

  successAlertText: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 12,
    color: C.bg,
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  // ── Warning Alert Style ───────────────────────────────
  warningAlert: {
    backgroundColor: C.orange,
    borderRadius: 12,
    padding: WP('3'),
    marginBottom: WP('3'),
  },

  warningAlertText: {
    fontFamily: AppFontsFamily.Poppins_SemiBold,
    fontSize: 12,
    color: C.bg,
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  // ── Info Text ─────────────────────────────────────────
  infoText: {
    fontFamily: AppFontsFamily.Poppins_Regular,
    fontSize: 11,
    color: C.textMuted,
    textAlign: 'center',
    marginTop: WP('2'),
    letterSpacing: 0.2,
  },

  // ── Divider ───────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: WP('4'),
  },

  // ── Row Container ─────────────────────────────────────
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: WP('2'),
  },

  // ── Spacing Utilities ─────────────────────────────────
  mt1: { marginTop: WP('1') },
  mt2: { marginTop: WP('2') },
  mt3: { marginTop: WP('3') },
  mt4: { marginTop: WP('4') },
  mt5: { marginTop: WP('5') },
  mb1: { marginBottom: WP('1') },
  mb2: { marginBottom: WP('2') },
  mb3: { marginBottom: WP('3') },
  mb4: { marginBottom: WP('4') },
  mb5: { marginBottom: WP('5') },
  ml1: { marginLeft: WP('1') },
  ml2: { marginLeft: WP('2') },
  ml3: { marginLeft: WP('3') },
  mr1: { marginRight: WP('1') },
  mr2: { marginRight: WP('2') },
  mr3: { marginRight: WP('3') },

  // ── Flex Utilities ────────────────────────────────────
  flexRow: { flexDirection: 'row', alignItems: 'center' },
  flexBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  flexCenter: { justifyContent: 'center', alignItems: 'center' },
  flex1: { flex: 1 },
  flexGrow: { flexGrow: 1 },

  // ── Border Radius Utilities ───────────────────────────
  roundedSM: { borderRadius: 8 },
  roundedMD: { borderRadius: 12 },
  roundedLG: { borderRadius: 16 },
  roundedXL: { borderRadius: 20 },
  roundedFull: { borderRadius: 999 },

  // ── Shadow Utilities ──────────────────────────────────
  shadowSM: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  shadowMD: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 3,
  },
  shadowLG: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 6,
  },
});

export default styles;