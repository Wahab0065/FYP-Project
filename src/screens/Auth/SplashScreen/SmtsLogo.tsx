// screens/SplashScreen/SmtsLogo.tsx
import React, { useEffect, useRef } from 'react'
import Svg, {
  Defs, LinearGradient, Stop, Path, Rect, Line,
  Circle, Ellipse, Text as SvgText, G,
} from 'react-native-svg'
import { Animated, Easing } from 'react-native'

interface Props { size?: number }

const AnimatedG = Animated.createAnimatedComponent(G)

const SmtsLogo = ({ size = 200 }: Props) => {

  const wheelRotate  = useRef(new Animated.Value(0)).current
  const smokeY1      = useRef(new Animated.Value(0)).current
  const smokeOp1     = useRef(new Animated.Value(0)).current
  const smokeY2      = useRef(new Animated.Value(0)).current
  const smokeOp2     = useRef(new Animated.Value(0)).current
  const pingScale    = useRef(new Animated.Value(1)).current
  const pingOpacity  = useRef(new Animated.Value(0.5)).current

  useEffect(() => {
    // Wheel spin - smoother
    Animated.loop(
      Animated.timing(wheelRotate, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start()

    // Smoke puff 1
    Animated.loop(
      Animated.sequence([
        Animated.delay(800),
        Animated.parallel([
          Animated.timing(smokeY1, { toValue: -14, duration: 1200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(smokeOp1, { toValue: 0.35, duration: 300, useNativeDriver: true }),
            Animated.timing(smokeOp1, { toValue: 0, duration: 900, useNativeDriver: true }),
          ]),
        ]),
        Animated.timing(smokeY1, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start()

    // Smoke puff 2
    Animated.loop(
      Animated.sequence([
        Animated.delay(1300),
        Animated.parallel([
          Animated.timing(smokeY2, { toValue: -18, duration: 1300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(smokeOp2, { toValue: 0.25, duration: 300, useNativeDriver: true }),
            Animated.timing(smokeOp2, { toValue: 0, duration: 1000, useNativeDriver: true }),
          ]),
        ]),
        Animated.timing(smokeY2, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start()

    // GPS ping
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pingScale, { toValue: 2.8, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(pingScale, { toValue: 1, duration: 0, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(pingOpacity, { toValue: 0.5, duration: 100, useNativeDriver: true }),
          Animated.timing(pingOpacity, { toValue: 0, duration: 1700, useNativeDriver: true }),
          Animated.timing(pingOpacity, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ])
    ).start()
  }, [])

  const rotateInterp = wheelRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  const W = size
  const H = size * 0.8

  return (
    <Svg width={W} height={H} viewBox="0 0 200 160">
      <Defs>
        <LinearGradient id="tb" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#0d1e35" />
          <Stop offset="100%" stopColor="#060B18" />
        </LinearGradient>
        <LinearGradient id="cb" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#0a1828" />
          <Stop offset="100%" stopColor="#060B18" />
        </LinearGradient>
        <LinearGradient id="hl" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#4DD9FF" />
          <Stop offset="100%" stopColor="#4DD9FF" stopOpacity={0.2} />
        </LinearGradient>
      </Defs>

      {/* GPS ping ring */}
      <AnimatedG style={{ transform: [{ scale: pingScale }], transformOrigin: '100 18' }}>
        <Circle cx="100" cy="18" r="9" fill="none" stroke="#4DD9FF" strokeWidth={1}
          opacity={pingOpacity as any} />
      </AnimatedG>

      {/* GPS pin */}
      <Circle cx="100" cy="18" r="9" fill="#4DD9FF" opacity={0.9} />
      <Path d="M100 27 L97 22 Q92 17 95.5 13 Q100 9 104.5 13 Q108 17 103 22 Z" fill="#4DD9FF" opacity={0.9} />
      <Circle cx="100" cy="18" r="3.5" fill="#060B18" />

      {/* Exhaust pipe */}
      <Rect x="124" y="50" width="5" height="18" rx="2.5" fill="#060e1c" stroke="#1e4a7a" strokeWidth={0.8} />

      {/* Smoke puff 1 */}
      <AnimatedG style={{ transform: [{ translateY: smokeY1 }], opacity: smokeOp1 as any }}>
        <Circle cx="126.5" cy="49" r="4" fill="#0a1e35" />
      </AnimatedG>

      {/* Smoke puff 2 */}
      <AnimatedG style={{ transform: [{ translateY: smokeY2 }], opacity: smokeOp2 as any }}>
        <Circle cx="124" cy="44" r="3.5" fill="#0a1e35" />
      </AnimatedG>

      {/* Cargo trailer */}
      <Rect x="14" y="68" width="100" height="52" rx="4" fill="url(#tb)" stroke="#1e4a7a" strokeWidth={1.3} strokeOpacity={0.7} />
      <Line x1="14" y1="82" x2="114" y2="82" stroke="#1e4a7a" strokeWidth={0.6} strokeOpacity={0.3} />
      <Line x1="14" y1="96" x2="114" y2="96" stroke="#1e4a7a" strokeWidth={0.6} strokeOpacity={0.3} />
      <Line x1="44" y1="68" x2="44" y2="120" stroke="#1e4a7a" strokeWidth={0.6} strokeOpacity={0.22} />
      <Line x1="74" y1="68" x2="74" y2="120" stroke="#1e4a7a" strokeWidth={0.6} strokeOpacity={0.22} />
      <SvgText x="64" y="113" fontFamily="System" fontSize="10" fontWeight="700"
        fill="#4DD9FF" textAnchor="middle" letterSpacing="2.5" opacity={0.75}>SMTS</SvgText>

      {/* Cabin */}
      <Rect x="114" y="74" width="46" height="46" rx="3" fill="url(#cb)" stroke="#1e4a7a" strokeWidth={1.3} strokeOpacity={0.72} />
      <Path d="M114 74 Q130 58 160 74" fill="url(#cb)" stroke="#1e4a7a" strokeWidth={1.3} strokeOpacity={0.72} />
      <Rect x="119" y="78" width="30" height="20" rx="2" fill="#040c18" stroke="#1e4a7a" strokeWidth={0.9} strokeOpacity={0.55} />
      <Line x1="134" y1="78" x2="134" y2="98" stroke="#1e4a7a" strokeWidth={0.6} strokeOpacity={0.4} />
      <Line x1="114" y1="102" x2="160" y2="102" stroke="#1e4a7a" strokeWidth={0.7} strokeOpacity={0.35} />
      <Rect x="152" y="105" width="6" height="2.5" rx="1.2" fill="#1e4a7a" opacity={0.6} />

      {/* Headlight */}
      <Rect x="156" y="99" width="9" height="6" rx="1.5" fill="url(#hl)" />
      <Line x1="165" y1="101" x2="178" y2="97" stroke="#4DD9FF" strokeWidth={1.4} strokeOpacity={0.5} strokeLinecap="round" />
      <Line x1="165" y1="102.5" x2="180" y2="102.5" stroke="#4DD9FF" strokeWidth={1} strokeOpacity={0.32} strokeLinecap="round" />
      <Line x1="165" y1="104" x2="178" y2="107" stroke="#4DD9FF" strokeWidth={0.8} strokeOpacity={0.2} strokeLinecap="round" />

      {/* Chassis */}
      <Rect x="12" y="118" width="150" height="7" rx="2" fill="#040c18" stroke="#1e4a7a" strokeWidth={0.8} strokeOpacity={0.4} />

      {/* Rear large wheel (spinning) */}
      <Circle cx="42" cy="133" r="16" fill="#060B18" stroke="#1e4a7a" strokeWidth={1.6} strokeOpacity={0.72} />
      <Circle cx="42" cy="133" r="10" fill="none" stroke="#4DD9FF" strokeWidth={0.6} strokeOpacity={0.3} />
      <AnimatedG style={{ transform: [{ rotate: rotateInterp }], transformOrigin: '42 133' }}>
        <Line x1="42" y1="123" x2="42" y2="143" stroke="#1e6a9a" strokeWidth={0.7} strokeOpacity={0.8} />
        <Line x1="32" y1="133" x2="52" y2="133" stroke="#1e6a9a" strokeWidth={0.7} strokeOpacity={0.8} />
        <Line x1="35" y1="126" x2="49" y2="140" stroke="#1e6a9a" strokeWidth={0.5} strokeOpacity={0.6} />
        <Line x1="35" y1="140" x2="49" y2="126" stroke="#1e6a9a" strokeWidth={0.5} strokeOpacity={0.6} />
      </AnimatedG>
      <Circle cx="42" cy="133" r="4.5" fill="#4DD9FF" opacity={0.45} />

      {/* Rear small wheel (spinning) */}
      <Circle cx="66" cy="133" r="12" fill="#060B18" stroke="#1e4a7a" strokeWidth={1.2} strokeOpacity={0.52} />
      <Circle cx="66" cy="133" r="7.5" fill="none" stroke="#4DD9FF" strokeWidth={0.5} strokeOpacity={0.25} />
      <AnimatedG style={{ transform: [{ rotate: rotateInterp }], transformOrigin: '66 133' }}>
        <Line x1="66" y1="121" x2="66" y2="145" stroke="#1e6a9a" strokeWidth={0.6} strokeOpacity={0.75} />
        <Line x1="54" y1="133" x2="78" y2="133" stroke="#1e6a9a" strokeWidth={0.6} strokeOpacity={0.75} />
        <Line x1="57.5" y1="124.5" x2="74.5" y2="141.5" stroke="#1e6a9a" strokeWidth={0.4} strokeOpacity={0.55} />
        <Line x1="57.5" y1="141.5" x2="74.5" y2="124.5" stroke="#1e6a9a" strokeWidth={0.4} strokeOpacity={0.55} />
      </AnimatedG>
      <Circle cx="66" cy="133" r="3.5" fill="#4DD9FF" opacity={0.35} />

      {/* Front wheel (spinning) */}
      <Circle cx="142" cy="133" r="16" fill="#060B18" stroke="#1e4a7a" strokeWidth={1.6} strokeOpacity={0.72} />
      <Circle cx="142" cy="133" r="10" fill="none" stroke="#4DD9FF" strokeWidth={0.6} strokeOpacity={0.3} />
      <AnimatedG style={{ transform: [{ rotate: rotateInterp }], transformOrigin: '142 133' }}>
        <Line x1="142" y1="123" x2="142" y2="143" stroke="#1e6a9a" strokeWidth={0.7} strokeOpacity={0.8} />
        <Line x1="132" y1="133" x2="152" y2="133" stroke="#1e6a9a" strokeWidth={0.7} strokeOpacity={0.8} />
        <Line x1="135" y1="126" x2="149" y2="140" stroke="#1e6a9a" strokeWidth={0.5} strokeOpacity={0.6} />
        <Line x1="135" y1="140" x2="149" y2="126" stroke="#1e6a9a" strokeWidth={0.5} strokeOpacity={0.6} />
      </AnimatedG>
      <Circle cx="142" cy="133" r="4.5" fill="#4DD9FF" opacity={0.45} />

      {/* Road dashes */}
      <Line x1="8" y1="152" x2="192" y2="152" stroke="#1e4a7a" strokeWidth={0.7} strokeOpacity={0.2} strokeDasharray="10 8" />
    </Svg>
  )
}

export default SmtsLogo