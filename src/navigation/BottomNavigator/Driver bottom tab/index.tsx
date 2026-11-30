import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
  Dimensions,
  StatusBar,
  Easing,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

// Driver screens
// If your project uses different folder/file names, update only these imports.
import DriverDashboard from '../../../screens/App/Home/driverscreen/dasboard';
import DriverAvailableTrips from '../../../screens/App/Home/driverscreen/AvailableTrips';
import MyTrip from '../../../screens/App/Home/driverscreen/trip/My trip';
import DriverExpense from '../../../screens/App/Home/driverscreen/Expenses';
import DriverProfile from '../../../screens/App/Home/driverscreen/profile';

const { width } = Dimensions.get('window');
const Tab = createBottomTabNavigator();

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  text: '#E8F4FF',
  textSub: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  green: '#00E5A0',
  orange: '#F97316',
  yellow: '#FBBF24',
  border: 'rgba(77,217,255,0.15)',
};

const TABS = [
  { name: 'Home', label: 'Home', feather: 'home', color: C.accent },
  { name: 'Available Trips', label: 'Available', feather: 'search', color: C.green },
  { name: 'My Trips', label: 'My Trips', feather: 'truck', color: C.orange },
  { name: 'Earnings', label: 'Earnings', feather: 'dollar-sign', color: C.accent },
  { name: 'Profile', label: 'Profile', feather: 'user', color: C.yellow },
];

const MeshBackground = () => (
  <Svg
    pointerEvents="none"
    style={StyleSheet.absoluteFill}
    viewBox={`0 0 ${width} 900`}
    width={width}
    height="100%"
  >
    <Defs>
      <RadialGradient id="driverRg1" cx="85%" cy="5%" r="40%">
        <Stop offset="0%" stopColor="#4DD9FF" stopOpacity="0.12" />
        <Stop offset="100%" stopColor="#4DD9FF" stopOpacity="0" />
      </RadialGradient>
      <RadialGradient id="driverRg2" cx="10%" cy="90%" r="40%">
        <Stop offset="0%" stopColor="#00D9F5" stopOpacity="0.08" />
        <Stop offset="100%" stopColor="#00D9F5" stopOpacity="0" />
      </RadialGradient>
    </Defs>
    <Circle cx={width * 0.88} cy={70} r={200} fill="url(#driverRg1)" />
    <Circle cx={width * 0.08} cy={820} r={180} fill="url(#driverRg2)" />
    <Path d="M-20,130 Q110,108 210,132 T430,112" fill="none" stroke="rgba(77,217,255,0.08)" strokeWidth="0.8" />
    <Path d="M-20,260 Q105,238 208,262 T430,242" fill="none" stroke="rgba(77,217,255,0.08)" strokeWidth="0.6" />
    <Path d="M-20,390 Q92,368 198,392 T430,372" fill="none" stroke="rgba(77,217,255,0.08)" strokeWidth="0.5" />
    <Circle cx={65} cy={135} r={2.5} fill="rgba(124,58,237,0.22)" />
    <Circle cx={width - 55} cy={310} r={3} fill="rgba(0,217,245,0.18)" />
    <Circle cx={195} cy={610} r={2} fill="rgba(0,245,160,0.14)" />
  </Svg>
);

const AmbientGlows = () => {
  const a1 = useRef(new Animated.Value(0)).current;
  const a2 = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const first = Animated.loop(
      Animated.sequence([
        Animated.timing(a1, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(a1, { toValue: 0.1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const second = Animated.loop(
      Animated.sequence([
        Animated.timing(a2, { toValue: 1, duration: 5500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(a2, { toValue: 0.1, duration: 5500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    first.start();
    second.start();
    return () => {
      first.stop();
      second.stop();
    };
  }, [a1, a2]);

  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.glow1, { opacity: a1 }]} />
      <Animated.View pointerEvents="none" style={[styles.glow2, { opacity: a2 }]} />
    </>
  );
};

interface TabItemProps {
  label: string;
  feather: string;
  color: string;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

const TabItem: React.FC<TabItemProps> = ({ label, feather, color, isFocused, onPress, onLongPress }) => {
  const upAnim = useRef(new Animated.Value(0)).current;
  const pillAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(upAnim, { toValue: isFocused ? 1 : 0, tension: 260, friction: 9, useNativeDriver: true }),
      Animated.spring(pillAnim, { toValue: isFocused ? 1 : 0, tension: 220, friction: 9, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: isFocused ? 1.15 : 1, tension: 220, friction: 8, useNativeDriver: true }),
    ]).start();
  }, [isFocused, upAnim, pillAnim, scaleAnim]);

  const translateY = upAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const pillScale = pillAnim.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] });

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected: isFocused }}
      activeOpacity={0.75}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tabItem}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.activePill,
          { backgroundColor: `${color}1C`, opacity: pillAnim, transform: [{ scale: pillScale }] },
        ]}
      />
      <Animated.View style={{ alignItems: 'center', transform: [{ translateY }, { scale: scaleAnim }] }}>
        <Feather name={feather} size={20} color={isFocused ? color : C.textMuted} />
        <Text numberOfLines={1} style={[styles.tabLabel, { color: isFocused ? color : C.textMuted }]}>
          {label}
        </Text>
      </Animated.View>
      <Animated.View style={[styles.activeDot, { backgroundColor: color, opacity: pillAnim }]} />
    </TouchableOpacity>
  );
};

function CustomTabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={styles.tabBarOuter}>
      <View style={styles.tabBarShadow}>
        <LinearGradient
          colors={['rgba(77,217,255,0.15)', 'rgba(77,217,255,0.60)', 'rgba(77,217,255,0.15)']}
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
            const cfg = TABS.find(item => item.name === route.name);
            if (!cfg) return null;

            const { options } = descriptors[route.key];
            const onPress = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
            };
            const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });

            return (
              <TabItem
                key={route.key}
                label={options.tabBarLabel ?? cfg.label}
                feather={cfg.feather}
                color={cfg.color}
                isFocused={isFocused}
                onPress={onPress}
                onLongPress={onLongPress}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function DriverBottomTab() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <MeshBackground />
      <AmbientGlows />

      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
        initialRouteName="Home"
      >
        <Tab.Screen name="Home" component={DriverDashboard} />
        <Tab.Screen name="Available Trips" component={DriverAvailableTrips} />
        <Tab.Screen name="My Trips" component={MyTrip} />
        <Tab.Screen name="Earnings" component={DriverExpense} />
        <Tab.Screen name="Profile" component={DriverProfile} />
      </Tab.Navigator>
    </View>
  );
}

const TAB_H = 66;
const BOTTOM_PB = Platform.OS === 'ios' ? 28 : 14;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  glow1: {
    position: 'absolute', width: 320, height: 320, borderRadius: 160,
    backgroundColor: 'rgba(77,217,255,0.08)', top: -130, right: -80,
  },
  glow2: {
    position: 'absolute', width: 270, height: 270, borderRadius: 135,
    backgroundColor: 'rgba(77,217,255,0.05)', bottom: -80, left: -60,
  },
  tabBarOuter: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: BOTTOM_PB, paddingHorizontal: 12 },
  tabBarShadow: {
    borderRadius: 26,
    overflow: 'visible',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.5, shadowRadius: 16 },
      android: { elevation: 20 },
    }),
  },
  topLine: { height: 1.5, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  tabBar: {
    height: TAB_H, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(13,27,53,0.96)',
    borderBottomLeftRadius: 26, borderBottomRightRadius: 26,
    borderWidth: 1, borderTopWidth: 0, borderColor: 'rgba(77,217,255,0.25)',
    overflow: 'visible', position: 'relative',
  },
  innerGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 20 },
  tabItem: { flex: 1, height: TAB_H, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  activePill: { position: 'absolute', width: 54, height: 42, borderRadius: 16 },
  activeDot: { position: 'absolute', bottom: 5, width: 4, height: 4, borderRadius: 2 },
  tabLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.2, marginTop: 3 },
});
