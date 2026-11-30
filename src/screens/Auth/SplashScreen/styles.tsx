// screens/SplashScreen/styles.ts
import { StyleSheet, Dimensions } from 'react-native'

const { width: W, height: H } = Dimensions.get('window')

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  accent: '#4DD9FF',
  neonGreen: '#00E5A0',
  textPrimary: '#E8F4FF',
  textMuted: '#4A6B84',
  border: 'rgba(77,217,255,0.15)',
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Corner brackets
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: C.border,
  },
  cornerTL: {
    top: 24,
    left: 20,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  cornerTR: {
    top: 24,
    right: 20,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  cornerBL: {
    bottom: 24,
    left: 20,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  cornerBR: {
    bottom: 24,
    right: 20,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },

  // Glow blobs
  glowBlobTopRight: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: C.accent,
  },
  glowBlobBottomLeft: {
    position: 'absolute',
    bottom: -80,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: C.neonGreen,
  },

  // Scan line
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: C.accent,
    opacity: 0.15,
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
  },

  // Rings container
  ringsContainer: {
    position: 'absolute',
    width: W,
    height: H,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.accent,
  },
  ringOuter: {
    width: 240,
    height: 240,
  },
  ringMid: {
    width: 180,
    height: 180,
  },
  ringInner: {
    width: 120,
    height: 120,
  },

  // Logo area
  logoWrap: {
    alignItems: 'center',
    marginBottom: 20,
  },
  truckGlow: {
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
    shadowOpacity: 0,
  },
  brandText: {
    fontSize: 28,
    fontWeight: '800',
    color: C.textPrimary,
    letterSpacing: 4,
    marginTop: 12,
    fontFamily: 'Poppins-Bold',
  },
  divider: {
    height: 2,
    backgroundColor: C.accent,
    marginVertical: 10,
    borderRadius: 1,
    opacity: 0.6,
  },
  tagline: {
    fontSize: 10,
    color: C.textMuted,
    letterSpacing: 1.2,
    fontFamily: 'Poppins-SemiBold',
  },

  // Road strip
  roadStrip: {
    position: 'absolute',
    bottom: 70,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  roadDash: {
    width: 120,
    height: 2,
    backgroundColor: C.border,
    borderRadius: 1,
    marginBottom: 6,
  },
  roadLine: {
    width: '80%',
    height: 1,
    backgroundColor: C.border,
    opacity: 0.4,
  },

  // Bottom area
  bottomArea: {
    position: 'absolute',
    bottom: 30,
    alignItems: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.accent,
  },
  loadingText: {
    fontSize: 9,
    color: C.textMuted,
    letterSpacing: 2,
    fontFamily: 'Poppins-SemiBold',
  },
})

export default styles