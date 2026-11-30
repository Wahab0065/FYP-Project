import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Platform, Dimensions, StatusBar, Easing,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

// 👇 Import paths as given by you
import OwnerDashboard     from '../../../screens/App/Home/TruckOwnerScreen/dashboard';
import OwnerProfile       from '../../../screens/App/Home/TruckOwnerScreen/OwnerProfile/OwnerProfile';
import AddTruck           from '../../../screens/App/Home/TruckOwnerScreen/truck/Addtruck/AddTruck';
import Availablebooking   from '../../../screens/App/Home/TruckOwnerScreen/Booking/Availablebooking';
import EarningsDetails    from '../../../screens/App/Home/TruckOwnerScreen/EarningScreen/EarningsDetails';
import OwnerEarnings from '../../../screens/App/Home/TruckOwnerScreen/EarningScreen/EarningsDetails';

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

// 👇 Tab names/order match the reference image: Home, Bookings, My Fleet, Earnings, Profile
const TABS = [
  { name: 'Home',      label: 'Home',      feather: 'home',        color: C.accent },
  { name: 'Bookings',  label: 'Bookings',  feather: 'file-text',   color: C.green  },
  { name: 'My Fleet',  label: 'My Fleet',  feather: 'truck',       color: C.orange },
  { name: 'Earnings',  label: 'Earnings',  feather: 'dollar-sign', color: C.accent },
  { name: 'Profile',   label: 'Profile',   feather: 'user',        color: C.yellow },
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

// ─── Custom tab bar ───────────────────────────────────────────────────────────
function CustomTabBar({ state, navigation }: any) {
  return (
    <View style={styles.tabBarOuter} pointerEvents="box-none">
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

        <View style={styles.tabBar}>
          <LinearGradient
            colors={['rgba(124,58,237,0.07)', 'transparent']}
            style={styles.innerGlow}
            pointerEvents="none"
          />

          {state.routes.map((route: any, index: number) => {
            const isFocused = state.index === index;
            const cfg = TABS.find(t => t.name === route.name)!;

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
export default function TruckOwnerBottomTab() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <MeshBackground />
      <AmbientGlows />

      <Tab.Navigator
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
        initialRouteName="Home"
      >
        <Tab.Screen name="Home"     component={OwnerDashboard} />
        <Tab.Screen name="Bookings" component={Availablebooking} />
        <Tab.Screen name="My Fleet" component={AddTruck} />
        <Tab.Screen name="Earnings" component={OwnerEarnings} />
        <Tab.Screen name="Profile"  component={OwnerProfile} />
      </Tab.Navigator>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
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
    paddingBottom: BOTTOM_PB,
    paddingHorizontal: 12,
  },
  tabBarShadow: {
    borderRadius: 26,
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
});
