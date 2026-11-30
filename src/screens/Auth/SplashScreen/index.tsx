// screens/SplashScreen/index.tsx
import { View, Animated, Text, Easing } from 'react-native'
import React, { useEffect, useRef } from 'react'
import styles from './styles'
import SmtsLogo from './SmtsLogo'

const SplashScreen = ({ navigation }: any) => {

  const masterFade   = useRef(new Animated.Value(0)).current
  const logoScale    = useRef(new Animated.Value(0.55)).current
  const logoTransY   = useRef(new Animated.Value(20)).current
  const ring1        = useRef(new Animated.Value(0)).current
  const ring2        = useRef(new Animated.Value(0)).current
  const ring3        = useRef(new Animated.Value(0)).current
  const glowPulse    = useRef(new Animated.Value(0)).current
  const truckFloat   = useRef(new Animated.Value(0)).current
  const bottomFade   = useRef(new Animated.Value(0)).current
  const taglineY     = useRef(new Animated.Value(10)).current
  const dot1         = useRef(new Animated.Value(1)).current
  const dot2         = useRef(new Animated.Value(1)).current
  const dot3         = useRef(new Animated.Value(1)).current
  const dividerWidth = useRef(new Animated.Value(0)).current
  const headlightPulse = useRef(new Animated.Value(0)).current
  const scanLineY    = useRef(new Animated.Value(-10)).current

  useEffect(() => {
    // ── Logo entrance ──
    Animated.parallel([
      Animated.timing(masterFade, {
        toValue: 1, duration: 700, useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1, friction: 5, tension: 42, useNativeDriver: true,
      }),
      Animated.timing(logoTransY, {
        toValue: 0, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true,
      }),
    ]).start()

    // ── Rings ripple in ──
    const ringIn = (anim: Animated.Value, delay: number) =>
      Animated.timing(anim, { toValue: 1, duration: 1000, delay, useNativeDriver: true })
    Animated.stagger(280, [ringIn(ring1, 100), ringIn(ring2, 100), ringIn(ring3, 100)]).start()

    // ── Bottom content ──
    Animated.parallel([
      Animated.timing(bottomFade, {
        toValue: 1, duration: 800, delay: 900, useNativeDriver: true,
      }),
      Animated.timing(taglineY, {
        toValue: 0, duration: 800, delay: 900, useNativeDriver: true,
      }),
    ]).start()

    // ── Divider expand ──
    Animated.timing(dividerWidth, {
      toValue: 1, duration: 600, delay: 1000,
      easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start()

    // ── Glow continuous pulse ──
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, { toValue: 1, duration: 2200, useNativeDriver: false }),
        Animated.timing(glowPulse, { toValue: 0, duration: 2200, useNativeDriver: false }),
      ])
    ).start()

    // ── Truck floating up/down ──
    Animated.loop(
      Animated.sequence([
        Animated.timing(truckFloat, {
          toValue: -6, duration: 1500, delay: 1200,
          easing: Easing.inOut(Easing.sin), useNativeDriver: true,
        }),
        Animated.timing(truckFloat, {
          toValue: 0, duration: 1500,
          easing: Easing.inOut(Easing.sin), useNativeDriver: true,
        }),
      ])
    ).start()

    // ── Headlight pulse ──
    Animated.loop(
      Animated.sequence([
        Animated.timing(headlightPulse, { toValue: 1, duration: 900, useNativeDriver: false }),
        Animated.timing(headlightPulse, { toValue: 0, duration: 900, useNativeDriver: false }),
      ])
    ).start()

    // ── Scan line sweep ──
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineY, {
          toValue: 100, duration: 3500,
          easing: Easing.linear, useNativeDriver: false,
        }),
        Animated.timing(scanLineY, {
          toValue: -10, duration: 0, useNativeDriver: false,
        }),
      ])
    ).start()

    // ── Dot bounce loader ──
    const dotLoop = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 2.4, duration: 360, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 1,   duration: 360, useNativeDriver: true }),
          Animated.delay(520),
        ])
      )
    dotLoop(dot1, 1200).start()
    dotLoop(dot2, 1460).start()
    dotLoop(dot3, 1720).start()

    const timer = setTimeout(() => navigation.replace('Login'), 3600)
    return () => clearTimeout(timer)
  }, [navigation])

  const glowOpacity = glowPulse.interpolate({
    inputRange: [0, 1], outputRange: [0.06, 0.22],
  })
  const headlightOpacity = headlightPulse.interpolate({
    inputRange: [0, 1], outputRange: [0.5, 1],
  })
  const dividerInterp = dividerWidth.interpolate({
    inputRange: [0, 1], outputRange: ['0%', '38%'],
  })

  // Scan line position interpolation
  const scanLinePosition = scanLineY.interpolate({
    inputRange: [-10, 100],
    outputRange: ['-2%', '102%'],
  })

  // Ring opacities
  const ring1Opacity = ring1.interpolate({ inputRange: [0, 1], outputRange: [0, 0.13] })
  const ring2Opacity = ring2.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] })
  const ring3Opacity = ring3.interpolate({ inputRange: [0, 1], outputRange: [0, 0.24] })
  
  const ring1Scale = ring1.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] })
  const ring2Scale = ring2.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] })
  const ring3Scale = ring3.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1] })

  // Dot opacity
  const dot1Opacity = dot1.interpolate({ inputRange: [1, 2.4], outputRange: [0.32, 1] })
  const dot2Opacity = dot2.interpolate({ inputRange: [1, 2.4], outputRange: [0.32, 1] })
  const dot3Opacity = dot3.interpolate({ inputRange: [1, 2.4], outputRange: [0.32, 1] })

  return (
    <View style={styles.container}>

      {/* Corner brackets */}
      <View style={[styles.corner, styles.cornerTL]} />
      <View style={[styles.corner, styles.cornerTR]} />
      <View style={[styles.corner, styles.cornerBL]} />
      <View style={[styles.corner, styles.cornerBR]} />

      {/* Cyan glow blobs */}
      <Animated.View style={[styles.glowBlobTopRight, { opacity: glowOpacity }]} />
      <Animated.View style={[styles.glowBlobBottomLeft, { opacity: glowOpacity }]} />

      {/* Scan line */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.scanLine,
          { top: scanLinePosition },
        ]}
      />

      {/* Rings */}
      <View style={styles.ringsContainer}>
        <Animated.View
          style={[
            styles.ring,
            styles.ringOuter,
            { opacity: ring1Opacity, transform: [{ scale: ring1Scale }] },
          ]}
        />
        <Animated.View
          style={[
            styles.ring,
            styles.ringMid,
            { opacity: ring2Opacity, transform: [{ scale: ring2Scale }] },
          ]}
        />
        <Animated.View
          style={[
            styles.ring,
            styles.ringInner,
            { opacity: ring3Opacity, transform: [{ scale: ring3Scale }] },
          ]}
        />
      </View>

      {/* Logo area */}
      <Animated.View
        style={[
          styles.logoWrap,
          {
            opacity: masterFade,
            transform: [{ scale: logoScale }, { translateY: logoTransY }],
          },
        ]}
      >
        {/* Truck with float + headlight glow */}
        <Animated.View style={{ transform: [{ translateY: truckFloat }] }}>
          <Animated.View style={[styles.truckGlow, { shadowOpacity: headlightOpacity }]}>
            <SmtsLogo size={200} />
          </Animated.View>
        </Animated.View>

        <Text style={styles.brandText}>SMTS</Text>

        {/* Expanding divider */}
        <Animated.View style={[styles.divider, { width: dividerInterp }]} />

        <Animated.Text
          style={[
            styles.tagline,
            {
              opacity: bottomFade,
              transform: [{ translateY: taglineY }],
            },
          ]}
        >
          Smart Management Tracking System
        </Animated.Text>
      </Animated.View>

      {/* Road strip */}
      <View style={styles.roadStrip}>
        <View style={styles.roadDash} />
        <View style={styles.roadLine} />
      </View>

      {/* Dot loader */}
      <Animated.View style={[styles.bottomArea, { opacity: bottomFade }]}>
        <View style={styles.dotsRow}>
          <Animated.View
            style={[
              styles.dot,
              { transform: [{ scaleY: dot1 }], opacity: dot1Opacity },
            ]}
          />
          <Animated.View
            style={[
              styles.dot,
              { transform: [{ scaleY: dot2 }], opacity: dot2Opacity },
            ]}
          />
          <Animated.View
            style={[
              styles.dot,
              { transform: [{ scaleY: dot3 }], opacity: dot3Opacity },
            ]}
          />
        </View>
        <Text style={styles.loadingText}>LOADING</Text>
      </Animated.View>

    </View>
  )
}

export default SplashScreen