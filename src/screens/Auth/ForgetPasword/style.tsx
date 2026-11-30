import { StyleSheet } from 'react-native'
import {
  AppFontsFamily,
  HP,
  WP,
} from '../../../shared/exporter'
import C from '../../../components/primitive/colorList'

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: C.bg,
  },

  scrollContent: {
    flexGrow: 1,
    backgroundColor: C.bg,
  },

  bg: {
    flex: 1,
    minHeight: HP('100'),
    backgroundColor: C.bg,
    paddingHorizontal: WP('7'),
    paddingTop: WP('14'),
    paddingBottom: WP('10'),
    overflow: 'hidden',
  },

  backBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: WP('7'),
  },

  backTxt: {
    color: C.txtDim,
    fontSize: 11,
    letterSpacing: 1,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginBottom: WP('5'),
  },

  tagDot: {
    width: 7,
    height: 7,
    borderRadius: 20,
    backgroundColor: C.txtMuted,
    marginRight: 8,
  },

  tagText: {
    color: C.txtDim,
    fontSize: 10,
    letterSpacing: 1,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  h1: {
    color: C.txt,
    fontSize: 42,
    lineHeight: 46,
    marginBottom: WP('2'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  h1Muted: {
    color: C.mutedText,
  },

  sub: {
    color: C.txtDim,
    fontSize: 13,
    lineHeight: 23,
    marginBottom: WP('8'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  fieldWrap: {
    marginBottom: WP('5'),
  },

  fLabel: {
    color: C.txtDim,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: WP('2'),
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  inputBox: {
    height: HP('7.5'),
    borderRadius: 16,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: WP('4'),
  },

  inputIcon: {
    color: C.txtMuted,
    fontSize: 17,
    marginRight: 10,
  },

  inp: {
    flex: 1,
    color: C.txt,
    fontSize: 14,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  infoBox: {
    flexDirection: 'row',
    backgroundColor: C.cardDark,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: WP('4'),
    marginBottom: WP('8'),
  },

  infoIcon: {
    color: C.txtDim,
    marginRight: 10,
    marginTop: 2,
  },

  infoTxt: {
    flex: 1,
    color: C.txtMuted,
    lineHeight: 22,
    fontSize: 12,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },

  btn: {
    height: HP('7.5'),
    borderRadius: 16,
    backgroundColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },

  btnTxt: {
    color: C.accentText,
    fontSize: 14,
    letterSpacing: 1,
    fontFamily: AppFontsFamily.Poppins_SemiBold,
  },
})

export default styles