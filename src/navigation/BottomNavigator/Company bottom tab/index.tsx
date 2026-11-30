import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Platform, Dimensions, StatusBar, Easing,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
// @ts-ignore
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import CompanyDashboard from '../../../screens/App/Home/CompnayownerScreen/dashboard';
import PostBooking      from '../../../screens/App/Home/CompnayownerScreen/Booking Screen/Post Booking/PostBooking';
import TruckOwnersList  from '../../../screens/App/Home/CompnayownerScreen/truck onwer deatail';
import MyBookings       from '../../../screens/App/Home/CompnayownerScreen/Booking Screen/My Booking/MyBookings';
import companyProfile   from '../../../screens/App/Home/CompnayownerScreen/CompanyProfile';

const { width } = Dimensions.get('window');
const Tab = createBottomTabNavigator();

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',

  text: '#E8F4FF',
  textSub: '#6BBEE0',
  textMuted: '#4A6B84',
  textDim: '#5A8AAA',

  accent: '#4DD9FF',
  accent2: '#6BBEE0',

  green: '#00E5A0',
  orange: '#F97316',
  red: '#EF4444',
  yellow: '#FBBF24',

  border: 'rgba(77,217,255,0.15)',
  borderMedium: 'rgba(77,217,255,0.25)',
  borderStrong: 'rgba(77,217,255,0.45)',
};

const TABS = [
  { name: 'Home', label: 'Home', feather: 'home', color: C.accent },
  { name: 'My Bookings', label: 'Bookings', feather: 'bookmark', color: C.green },
  { name: 'Post Booking', label: 'Post', feather: null, color: C.accent },
  { name: 'Truck Owners', label: 'Trucks', feather: 'truck', color: C.orange },
  { name: 'Profile', label: 'Profile', feather: 'user', color: C.yellow },
];
// ─── SVG mesh ────────────────────────────────────────────────────────────────
const MeshBackground = () => (
  <Svg style={StyleSheet.absoluteFill} viewBox={`0 0 ${width} 900`} width={width} height="100%">
    <Defs>
      <RadialGradient id="rg1" cx="85%" cy="5%"  r="40%">
        <Stop offset="0%"   stopColor="#4DD9FF" stopOpacity="0.12" />
        <Stop offset="100%" stopColor="#4DD9FF" stopOpacity="0"    />
      </RadialGradient>
      <RadialGradient id="rg2" cx="10%" cy="90%" r="40%">
        <Stop offset="0%"   stopColor="#00D9F5" stopOpacity="0.08" />
        <Stop offset="100%" stopColor="#00D9F5" stopOpacity="0"    />
      </RadialGradient>
    </Defs>
    <Circle cx={width * 0.88} cy={70}  r={200} fill="url(#rg1)" />
    <Circle cx={width * 0.08} cy={820} r={180} fill="url(#rg2)" />
    <Path d="M-20,130 Q110,108 210,132 T430,112" fill="none" stroke="rgba(77,217,255,0.08)" strokeWidth="0.8"/>
    <Path d="M-20,260 Q105,238 208,262 T430,242" fill="none" stroke="rgba(77,217,255,0.08)"  strokeWidth="0.6"/>
    <Path d="M-20,390 Q92,368 198,392 T430,372"  fill="none" stroke="rgba(77,217,255,0.08)"  strokeWidth="0.5"/>
    <Circle cx={65}       cy={135} r={2.5} fill="rgba(124,58,237,0.22)" />
    <Circle cx={width-55} cy={310} r={3}   fill="rgba(0,217,245,0.18)"  />
    <Circle cx={195}      cy={610} r={2}   fill="rgba(0,245,160,0.14)"  />
  </Svg>
);

// ─── Ambient glows ────────────────────────────────────────────────────────────
const AmbientGlows = () => {
  const a1 = useRef(new Animated.Value(0)).current;
  const a2 = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = (v: Animated.Value, dur: number) =>
      Animated.loop(Animated.sequence([
        Animated.timing(v, { toValue: 1,   duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])).start();
    loop(a1, 4000);
    loop(a2, 5500);
  }, []);
  return (
    <>
      <Animated.View style={[styles.glow1, { opacity: a1 }]} />
      <Animated.View style={[styles.glow2, { opacity: a2 }]} />
    </>
  );
};

// ─── Normal tab item ──────────────────────────────────────────────────────────
interface TabItemProps {
  label: string; feather: string; color: string;
  isFocused: boolean; onPress: () => void;
}
const TabItem: React.FC<TabItemProps> = ({ label, feather, color, isFocused, onPress }) => {
  const upAnim    = useRef(new Animated.Value(0)).current;
  const pillAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isFocused) {
      Animated.parallel([
        Animated.spring(upAnim,    { toValue: 1,    tension: 260, friction: 9, useNativeDriver: true }),
        Animated.spring(pillAnim,  { toValue: 1,    tension: 220, friction: 9, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1.18, tension: 220, friction: 8, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(upAnim,    { toValue: 0, tension: 260, friction: 9, useNativeDriver: true }),
        Animated.spring(pillAnim,  { toValue: 0, tension: 220, friction: 9, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 220, friction: 8, useNativeDriver: true }),
      ]).start();
    }
  }, [isFocused]);

  const translateY   = upAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const pillOpacity  = pillAnim;
  const pillScaleOut = pillAnim.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] });

  return (
    <TouchableOpacity activeOpacity={0.75} onPress={onPress} style={styles.tabItem}>
      <Animated.View style={[
      
        { backgroundColor: `${color}1C`, opacity: pillOpacity, transform: [{ scale: pillScaleOut }] },
      ]} />
      <Animated.View style={{ alignItems: 'center', transform: [{ translateY }, { scale: scaleAnim }] }}>
        <Feather name={feather} size={20} color={isFocused ? color : C.textMuted} />
        <Text style={[styles.tabLabel, { color: isFocused ? color : C.textMuted }]}>{label}</Text>
      </Animated.View>
      <Animated.View style={[{ backgroundColor: color, opacity: pillOpacity }]} />
    </TouchableOpacity>
  );
};

// ─── Center FAB ───────────────────────────────────────────────────────────────
interface FABProps { isFocused: boolean; onPress: () => void; }
const CenterFAB: React.FC<FABProps> = ({ isFocused, onPress }) => {
  const floatAnim  = useRef(new Animated.Value(0)).current;
  const glowAnim   = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const ringAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(floatAnim, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(floatAnim, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(glowAnim, { toValue: 1,   duration: 1400, useNativeDriver: true }),
      Animated.timing(glowAnim, { toValue: 0.3, duration: 1400, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(ringAnim, { toValue: 1, duration: 2200, useNativeDriver: true }),
      Animated.timing(ringAnim, { toValue: 0, duration: 2200, useNativeDriver: true }),
    ])).start();
  }, []);

  useEffect(() => {
    Animated.spring(rotateAnim, { toValue: isFocused ? 1 : 0, tension: 200, friction: 8, useNativeDriver: true }).start();
    if (isFocused) {
      Animated.loop(Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 650, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,   duration: 650, useNativeDriver: true }),
      ])).start();
    } else {
      pulseAnim.stopAnimation();
      Animated.spring(pulseAnim, { toValue: 1, tension: 200, friction: 8, useNativeDriver: true }).start();
    }
  }, [isFocused]);

  const fabTranslateY = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const rotate        = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] });
  const ringScale     = ringAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] });
  const ringOpacity   = ringAnim.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.5, 0.2, 0] });

  return (
    // NOTE: NO overflow:hidden anywhere near FAB — wrapper is plain View
    <View style={styles.fabOuterWrapper}>
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.fabTouchable}>
        {/* Expanding pulse ring — absolutely positioned, won't be clipped */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.fabRing,
            { transform: [{ scale: ringScale }, { translateY: fabTranslateY }], opacity: ringOpacity },
          ]}
        />

        <Animated.View
          style={{
            transform: [{ translateY: fabTranslateY }, { scale: pulseAnim }],
            alignItems: 'center',
          }}
        >
          {/* Glow halo */}
          <Animated.View style={[styles.fabGlow, { opacity: glowAnim }]} />

          {/* Gradient button */}
          <LinearGradient
           colors={[
  '#4DD9FF',
  '#35C9F5',
  '#1AAFE5',
]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabBtn}
          >
            <Animated.View style={{ transform: [{ rotate }] }}>
              <MaterialIcons name="add" size={28} color="#fff" />
            </Animated.View>
          </LinearGradient>
        </Animated.View>

<Text
  style={[
    styles.tabLabel,
    { color: isFocused ? C.accent : C.textMuted }
  ]}
>
  Post
</Text>
      </TouchableOpacity>
    </View>
  );
};

// ─── Custom tab bar ───────────────────────────────────────────────────────────
function CustomTabBar({ state, navigation }: any) {
  return (
    // KEY FIX: tabBarOuter has NO overflow:hidden so FAB can poke above
    <View style={styles.tabBarOuter} pointerEvents="box-none">
      {/* Shadow wrapper — also NO overflow:hidden */}
      <View style={styles.tabBarShadow}>
        {/* Rainbow top line */}
 <LinearGradient
  colors={[
    'rgba(77,217,255,0.15)',
    'rgba(77,217,255,0.60)',
    'rgba(77,217,255,0.15)',
  ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.topLine}
        />

        {/* Tab bar itself — overflow visible so FAB isn't clipped */}
        <View style={styles.tabBar}>
          {/* Subtle top inner glow */}
          <LinearGradient
            colors={['rgba(124,58,237,0.07)', 'transparent']}
            style={styles.innerGlow}
            pointerEvents="none"
          />

          {state.routes.map((route: any, index: number) => {
            const isFocused = state.index === index;
            const cfg = TABS.find(t => t.name === route.name)!;

            if (route.name === 'Post Booking') {
              return (
                <CenterFAB
                  key={route.key}
                  isFocused={isFocused}
                  onPress={() => navigation.navigate('PostBooking')}
                />
              );
            }

            return (
              <TabItem
                key={route.key}
                label={cfg.label}
                feather={cfg.feather!}
                color={cfg.color}
                isFocused={isFocused}
                onPress={() => navigation.navigate(route.name)}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

// ─── Root navigator ───────────────────────────────────────────────────────────
export default function CompanyBottomTab() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <MeshBackground />
      <AmbientGlows />

      <Tab.Navigator
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          // screens ko transparent background do — green nahi aayega
          // sceneContainerStyle: { backgroundColor: 'transparent' },
        }}
        initialRouteName="Home"
      >
        <Tab.Screen name="Home"         component={CompanyDashboard} />
        <Tab.Screen name="My Bookings"  component={MyBookings}       />
        <Tab.Screen name="Post Booking" component={PostBooking}       />
        <Tab.Screen name="Truck Owners" component={TruckOwnersList}  />
        <Tab.Screen name="Profile"      component={companyProfile}   />
      </Tab.Navigator>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const FAB_SIZE  = 54;
const TAB_H     = 66;
const BOTTOM_PB = Platform.OS === 'ios' ? 28 : 14;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

glow1: {
  position: 'absolute',
  width: 320,
  height: 320,
  borderRadius: 160,
  backgroundColor: 'rgba(77,217,255,0.08)',
  top: -130,
  right: -80,
},

glow2: {
  position: 'absolute',
  width: 270,
  height: 270,
  borderRadius: 135,
  backgroundColor: 'rgba(77,217,255,0.05)',
  bottom: -80,
  left: -60,
},

  // ── Tab bar shell ──────────────────────────────────────────────────────────
  tabBarOuter: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    // IMPORTANT: no overflow here — FAB must be visible above bar
    paddingBottom: BOTTOM_PB,
    paddingHorizontal: 12,
  },
  tabBarShadow: {
    borderRadius: 26,
    // overflow MUST be visible for FAB to poke out
    overflow: 'visible',
    ...Platform.select({
      ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.5, shadowRadius: 16 },
      android: { elevation: 20 },
    }),
  },
  topLine: { height: 1.5, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
tabBar: {
  height: TAB_H,
  flexDirection: 'row',
  alignItems: 'center',

  backgroundColor: 'rgba(13,27,53,0.92)',

  borderBottomLeftRadius: 26,
  borderBottomRightRadius: 26,

  borderWidth: 1,
  borderTopWidth: 0,
  borderColor: 'rgba(77,217,255,0.25)',

  overflow: 'visible',
  position: 'relative',
},
  innerGlow: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 20,
    borderTopLeftRadius: 0, borderTopRightRadius: 0,
  },

  // ── Normal tab ─────────────────────────────────────────────────────────────
  tabItem: {
    flex: 1, height: TAB_H,
    justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },

tabLabel: {
  fontSize: 10,
  fontWeight: '700',
  letterSpacing: 0.25,
  marginTop: 3,
  color: C.textSub,
},


  // ── FAB ────────────────────────────────────────────────────────────────────
  fabOuterWrapper: {
    flex: 1,
    alignItems: 'center',
    // Extend the touchable area above the tab bar
    marginTop: -(FAB_SIZE / 2 + 8),
    height: TAB_H + FAB_SIZE / 2 + 8,
    justifyContent: 'flex-start',
    paddingTop: 0,
  },
  fabTouchable: {
    alignItems: 'center',
    paddingTop: 4,
  },
fabRing: {
  position: 'absolute',
  top: -4,
  width: FAB_SIZE + 20,
  height: FAB_SIZE + 20,
  borderRadius: (FAB_SIZE + 20) / 2,
  borderWidth: 1.5,
  borderColor: 'rgba(77,217,255,0.45)',
  alignSelf: 'center',
},
fabGlow: {
  position: 'absolute',
  width: FAB_SIZE + 24,
  height: FAB_SIZE + 24,
  borderRadius: (FAB_SIZE + 24) / 2,
  backgroundColor: 'rgba(77,217,255,0.25)',
  alignSelf: 'center',
  top: -12,
},
  fabBtn: {
    width: FAB_SIZE, height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    justifyContent: 'center', alignItems: 'center',
    ...Platform.select({
      ios:     { shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.55, shadowRadius: 12 },
      android: { elevation: 14 },
    }),
  },
});
