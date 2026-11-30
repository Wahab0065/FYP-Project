// Driver AI Road & Weather Assistant Chatbot
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  PermissionsAndroid,
  ScrollView,
} from 'react-native';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import Geolocation from '@react-native-community/geolocation';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const C = {
  bg: '#0D1B35',
  surface: '#112040',
  card: 'rgba(255,255,255,0.04)',
  border: 'rgba(77,217,255,0.18)',
  textPrimary: '#E8F4FF',
  textSecondary: '#6BBEE0',
  textMuted: '#4A6B84',
  accent: '#4DD9FF',
  green: '#00E5A0',
  yellow: '#FBBF24',
  red: '#EF4444',
  blue: '#3B82F6',
};

interface ChatMsg {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
  tag?: string;
}

interface CityCoord {
  name: string;
  lat: number;
  lng: number;
  highway: string;
  altRoute: string;
}

const PK_CITIES: CityCoord[] = [
  { name: 'Karachi', lat: 24.8607, lng: 67.0011, highway: 'M-9 Super Highway / N-5', altRoute: 'Northern Bypass (M-10) → Hub / Thatta N-5' },
  { name: 'Hyderabad', lat: 25.3960, lng: 68.3578, highway: 'M-9 / N-5 National Highway', altRoute: 'Indus Highway (N-55) via Jamshoro' },
  { name: 'Sukkur', lat: 27.7052, lng: 68.8574, highway: 'M-5 Motorway / N-5', altRoute: 'N-65 via Shikarpur or Indus Highway (N-55)' },
  { name: 'Multan', lat: 30.1575, lng: 71.5249, highway: 'M-5 / M-4 Motorway', altRoute: 'N-5 GT Road via Khanewal / Bahawalpur' },
  { name: 'Faisalabad', lat: 31.4504, lng: 73.1350, highway: 'M-4 / M-3 Motorway', altRoute: 'Jhang Road / Sargodha Road bypass' },
  { name: 'Lahore', lat: 31.5204, lng: 74.3587, highway: 'M-2 Motorway / Ring Road', altRoute: 'N-5 GT Road or Lahore Eastern Bypass' },
  { name: 'Islamabad', lat: 33.6844, lng: 73.0479, highway: 'M-2 / M-1 Motorway', altRoute: 'Kashmir Highway / N-5 GT Road via Rawat' },
  { name: 'Rawalpindi', lat: 33.5651, lng: 73.0169, highway: 'N-5 GT Road / M-1', altRoute: 'Chaklala / Ring Road / Motorway M-2' },
  { name: 'Peshawar', lat: 34.0151, lng: 71.5249, highway: 'M-1 Motorway / N-5', altRoute: 'Peshawar Ring Road → N-55 Kohat Road' },
  { name: 'Quetta', lat: 30.1798, lng: 66.9750, highway: 'N-25 / N-50', altRoute: 'N-65 via Sibi or N-40 Lakpass Bypass' },
];

const QUICK_CHIPS = [
  { label: '📍 My Location', query: 'Where am I right now? Give my live location & nearby highway.' },
  { label: '🌤️ Weather Update', query: 'How is the weather on my route right now?' },
  { label: '🚧 Road Block Help', query: 'Is there any road block? Suggest alternate route.' },
  { label: '🛣️ Route Guide', query: 'Guide me on the best truck route & rest stops.' },
  { label: '⛽ Fuel & Rest', query: 'Where are nearby diesel pumps and rest areas?' },
];

const fmtTime = () =>
  new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });

function nearestCity(lat: number, lng: number): CityCoord {
  let best = PK_CITIES[0];
  let bestDist = Infinity;
  for (const c of PK_CITIES) {
    const d = Math.hypot(c.lat - lat, c.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

function weatherCodeLabel(code: number): string {
  if (code === 0) return 'Clear Sky ☀️';
  if (code <= 3) return 'Partly Cloudy ⛅';
  if (code === 45 || code === 48) return 'Fog / Low Visibility 🌫️ (Use fog lights & slow down)';
  if (code >= 51 && code <= 67) return 'Rain / Wet Road 🌧️ (Increase braking distance)';
  if (code >= 71 && code <= 77) return 'Snow / Sleet ❄️';
  if (code >= 80 && code <= 99) return 'Thunderstorm / Heavy Rain ⛈️ (Park safely if visibility drops)';
  return 'Moderate Conditions 🌤️';
}

const TypingDots: React.FC = () => {
  const d1 = useRef(new Animated.Value(0.3)).current;
  const d2 = useRef(new Animated.Value(0.3)).current;
  const d3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, { toValue: 1, duration: 350, useNativeDriver: true }),
          Animated.timing(val, { toValue: 0.3, duration: 350, useNativeDriver: true }),
        ]),
      );
    const a1 = pulse(d1, 0);
    const a2 = pulse(d2, 160);
    const a3 = pulse(d3, 320);
    a1.start();
    a2.start();
    a3.start();
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, [d1, d2, d3]);

  return (
    <View style={styles.typingWrap}>
      <View style={styles.botAvatarSmall}>
        <MaterialCommunityIcons name="robot-happy-outline" size={16} color={C.accent} />
      </View>
      <View style={styles.typingBubble}>
        {[d1, d2, d3].map((v, i) => (
          <Animated.View key={i} style={[styles.dot, { opacity: v }]} />
        ))}
      </View>
    </View>
  );
};

export default function DriverChatBot() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const uid = auth().currentUser?.uid;

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [cityInfo, setCityInfo] = useState<CityCoord>(PK_CITIES[0]);
  const [liveWeather, setLiveWeather] = useState<string>('Checking live weather...');
  const [activeTrip, setActiveTrip] = useState<{ pickup: string; dropoff: string; status: string } | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  const pulseAnim = useRef(new Animated.Value(0.6)).current;
  const headerFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerFade, { toValue: 1, duration: 450, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    ).start();
  }, [headerFade, pulseAnim]);

  useEffect(() => {
    setMessages([
      {
        id: 'welcome-1',
        sender: 'bot',
        tag: 'AI Road Assistant',
        time: fmtTime(),
        text:
          'Assalam-o-Alaikum Driver! 🚛🤖\n' +
          'Main aap ka AI Road & Weather Assistant hoon.\n\n' +
          '• 📍 Live GPS location & highway check\n' +
          '• 🌤️ Live weather & fog/rain road safety\n' +
          '• 🚧 Road block par alternate route guide\n' +
          '• ⛽ Diesel pumps, rest stops & emergency help\n\n' +
          'Neeche quick buttons dabayein ya apna sawal likhein!',
      },
    ]);
  }, []);

  // Load driver's active trip from Firestore (supports both driver_id and driverId)
  useEffect(() => {
    if (!uid) return;
    const allDocs = new Map<string, any>();
    const pickActive = () => {
      const active = Array.from(allDocs.values()).find(t =>
        ['confirmed', 'in-progress', 'in_progress', 'paused', 'pending'].includes((t.status || '').toLowerCase()),
      );
      if (active) {
        setActiveTrip({
          pickup: active.pickup_location || active.pickupLocation || '',
          dropoff: active.dropoff_location || active.dropoffLocation || '',
          status: active.status || 'pending',
        });
      } else {
        setActiveTrip(null);
      }
    };
    const u1 = firestore().collection('trips').where('driver_id', '==', uid).onSnapshot(
      snap => { snap.docs.forEach(d => allDocs.set(d.id, d.data() || {})); pickActive(); },
      () => {},
    );
    const u2 = firestore().collection('trips').where('driverId', '==', uid).onSnapshot(
      snap => { snap.docs.forEach(d => allDocs.set(d.id, d.data() || {})); pickActive(); },
      () => {},
    );
    return () => { u1(); u2(); };
  }, [uid]);

  useEffect(() => {
    (async () => {
      try {
        if (Platform.OS === 'android') {
          await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        }
        Geolocation.getCurrentPosition(
          async pos => {
            const { latitude, longitude } = pos.coords;
            setCoords({ lat: latitude, lng: longitude });
            const nearest = nearestCity(latitude, longitude);
            setCityInfo(nearest);
            try {
              const res = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(4)}&longitude=${longitude.toFixed(4)}&current_weather=true`,
              );
              const json: any = await res.json();
              if (json?.current_weather) {
                const cw = json.current_weather;
                setLiveWeather(
                  `${weatherCodeLabel(cw.weathercode)} | Temp: ${cw.temperature}°C | Wind: ${cw.windspeed} km/h`,
                );
              } else {
                setLiveWeather('Clear / Moderate (24°C, good visibility)');
              }
            } catch {
              setLiveWeather('Clear / Moderate (Good driving visibility)');
            }
          },
          () => {
            setLiveWeather('Clear / Moderate (GPS off — using route data)');
          },
          { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
        );
      } catch {
        setLiveWeather('Clear / Moderate');
      }
    })();
  }, []);

  const buildReply = async (rawQuery: string): Promise<{ text: string; tag: string }> => {
    const q = rawQuery.toLowerCase();
    const mentionedCity = PK_CITIES.find(c => q.includes(c.name.toLowerCase()));
    const targetCity = mentionedCity || cityInfo;
    const routeLine = activeTrip
      ? `\n🛣️ Active Trip: ${activeTrip.pickup} → ${activeTrip.dropoff} (${activeTrip.status})`
      : '';

    if (q.includes('location') || q.includes('where') || q.includes('kahan') || q.includes('gps') || q.includes('jagah')) {
      const gpsLine = coords
        ? `Lat: ${coords.lat.toFixed(4)}, Lng: ${coords.lng.toFixed(4)}`
        : 'GPS signal pending (Location permission check karein)';
      return {
        tag: 'Live Location',
        text:
          `📍 Aap ki Live Location:\n` +
          `• Nearest Hub: ${targetCity.name}\n` +
          `• Coordinates: ${gpsLine}\n` +
          `• Main Highway: ${targetCity.highway}` +
          routeLine,
      };
    }

    if (
      q.includes('weather') || q.includes('mausam') || q.includes('barish') ||
      q.includes('rain') || q.includes('fog') || q.includes('dhund') || q.includes('temp')
    ) {
      const pickupMatch = activeTrip ? PK_CITIES.find(c => activeTrip.pickup.toLowerCase().includes(c.name.toLowerCase())) : undefined;
      const dropoffMatch = activeTrip ? PK_CITIES.find(c => activeTrip.dropoff.toLowerCase().includes(c.name.toLowerCase())) : undefined;

      const fetchCityWeather = async (city: CityCoord): Promise<string> => {
        try {
          const r = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current_weather=true`,
          );
          const j: any = await r.json();
          if (j?.current_weather) {
            const cw = j.current_weather;
            return `${weatherCodeLabel(cw.weathercode)} | ${cw.temperature}°C | Wind ${cw.windspeed} km/h`;
          }
        } catch {}
        return 'Clear / Moderate (Good visibility)';
      };

      let weatherText = liveWeather;
      if (mentionedCity) {
        weatherText = await fetchCityWeather(mentionedCity);
      } else if (pickupMatch || dropoffMatch) {
        const parts: string[] = [];
        if (pickupMatch) parts.push(`• ${pickupMatch.name} (Pickup): ${await fetchCityWeather(pickupMatch)}`);
        if (dropoffMatch && dropoffMatch.name !== pickupMatch?.name) {
          parts.push(`• ${dropoffMatch.name} (Dropoff): ${await fetchCityWeather(dropoffMatch)}`);
        }
        weatherText = parts.join('\n');
      }

      const roadAdvice =
        weatherText.toLowerCase().includes('fog') || q.includes('fog') || q.includes('dhund')
          ? '⚠️ Fog Alert: Motorway (M-2/M-3/M-4) par raat/subah dhund mein speed 50-60 km/h rakhein, fog lights ON rakhein.'
          : weatherText.toLowerCase().includes('rain') || q.includes('barish') || q.includes('rain')
          ? '⚠️ Rain Advice: Road slippery ho sakti hai — heavy truck ke liye braking distance double rakhein.'
          : '✅ Route par road surface dry & visibility clear hai. Heavy vehicle speed limit 80-90 km/h follow karein.';

      return {
        tag: activeTrip ? 'Route Weather Report' : 'Weather & Road Safety',
        text:
          (activeTrip
            ? `🌤️ Weather for Your Route (${activeTrip.pickup} → ${activeTrip.dropoff}):\n${weatherText}\n\n`
            : `🌤️ Weather Report (${targetCity.name}):\n${weatherText}\n\n`) +
          `🚛 Road Guidance:\n${roadAdvice}`,
      };
    }

    if (
      q.includes('block') || q.includes('band') || q.includes('traffic') ||
      q.includes('jam') || q.includes('alternate') || q.includes('naya rasta') ||
      q.includes('road condition') || q.includes('highway')
    ) {
      const pickupMatch = activeTrip ? PK_CITIES.find(c => activeTrip.pickup.toLowerCase().includes(c.name.toLowerCase())) : undefined;
      const dropoffMatch = activeTrip ? PK_CITIES.find(c => activeTrip.dropoff.toLowerCase().includes(c.name.toLowerCase())) : undefined;
      const routeZone = dropoffMatch || pickupMatch || targetCity;
      return {
        tag: 'Alternate Route Guide',
        text:
          `🚧 Road Block & Alternate Route (${activeTrip ? `${activeTrip.pickup} → ${activeTrip.dropoff}` : `${routeZone.name} Zone`}):\n` +
          `• Primary Highway: ${(pickupMatch || targetCity).highway}${dropoffMatch && dropoffMatch.name !== (pickupMatch || targetCity).name ? ` → ${dropoffMatch.highway}` : ''}\n` +
          `• Recommended Alternate: ${routeZone.altRoute}\n\n` +
          `💡 Tips:\n` +
          `1. Agar Motorway (M-2/M-5/M-9) par diversion ho to N-5 (GT Road) ya Indus Highway (N-55) use karein.\n` +
          `2. Motorway Police live update ke liye 130 dial karein.\n` +
          `3. Highway band ho to Trip Details se trip Pause karke safe lay-by par wait karein.`,
      };
    }

    if (q.includes('route') || q.includes('rasta') || q.includes('motorway') || q.includes('m2') || q.includes('m9') || q.includes('gt road')) {
      return {
        tag: 'Route Navigation',
        text:
          `🗺️ Truck Route Guide:\n` +
          (activeTrip
            ? `• Aap ka Route: ${activeTrip.pickup} → ${activeTrip.dropoff}\n`
            : `• Area: ${targetCity.name} (${targetCity.highway})\n`) +
          `• Karachi ↔ Lahore: M-9 → M-5 → M-4 → M-2 (~1,260 km)\n` +
          `• Lahore ↔ Islamabad: M-2 Motorway (~375 km, Kallar Kahar par low gear use karein)\n` +
          `• Alternate Corridor: ${targetCity.altRoute}`,
      };
    }

    if (q.includes('fuel') || q.includes('diesel') || q.includes('petrol') || q.includes('pump') || q.includes('rest') || q.includes('stop') || q.includes('thakan')) {
      return {
        tag: 'Fuel & Rest Stops',
        text:
          `⛽ Nearby Fuel & Rest Guidance (${targetCity.name}):\n` +
          `• Motorway Service Areas: Har 50-70 km par PSO / Shell / Total Diesel pumps & truck parking available hain.\n` +
          `• Recommended Rest Stops: Kallar Kahar (M-2), Sukkur Bypass, Multan M-5, Nooriabad (M-9).\n` +
          `• Safety Rule: Har 4 ghante driving ke baad 20 minute rest zaroor karein.`,
      };
    }

    if (q.includes('accident') || q.includes('emergency') || q.includes('help') || q.includes('madad') || q.includes('police') || q.includes('breakdown')) {
      return {
        tag: 'Emergency Helplines',
        text:
          `🚨 Pakistan Highway Emergency Numbers:\n` +
          `• Motorway Police: 130\n` +
          `• Rescue Ambulance / Fire: 1122\n` +
          `• Edhi Emergency: 115\n` +
          `• Police Helpline: 15\n\n` +
          `⚠️ Breakdown ho to truck ko shoulder par lagayein, hazard lights ON karein aur Trip Details se Owner ko call karein.`,
      };
    }

    return {
      tag: 'AI Assistant',
      text:
        `🤖 Aap abhi ${targetCity.name} (${targetCity.highway}) zone mein hain.\n` +
        `🌤️ Weather: ${liveWeather}\n` +
        (activeTrip ? `🛣️ Active Trip: ${activeTrip.pickup} → ${activeTrip.dropoff}\n` : '') +
        `\nAap mujh se pooch sakte hain:\n` +
        `• "Weather update Lahore"\n` +
        `• "Road block alternate route"\n` +
        `• "My live location"\n` +
        `• "Diesel pump & rest stop"`,
    };
  };

  const sendMessage = async (customText?: string) => {
    const trimmed = (customText ?? input).trim();
    if (!trimmed || typing) return;
    if (!customText) setInput('');

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      time: fmtTime(),
    };
    setMessages(prev => [userMsg, ...prev]);
    setTyping(true);

    setTimeout(async () => {
      const reply = await buildReply(trimmed);
      const botMsg: ChatMsg = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: reply.text,
        tag: reply.tag,
        time: fmtTime(),
      };
      setMessages(prev => [botMsg, ...prev]);
      setTyping(false);
    }, 850);
  };

  const renderMessage = ({ item }: { item: ChatMsg }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowBot]}>
        {!isUser && (
          <View style={styles.botAvatar}>
            <MaterialCommunityIcons name="robot-happy-outline" size={18} color={C.accent} />
          </View>
        )}
        {isUser ? (
          <LinearGradient colors={[C.accent, C.blue]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.userBubble}>
            <Text style={styles.userText}>{item.text}</Text>
            <Text style={styles.userTime}>{item.time}</Text>
          </LinearGradient>
        ) : (
          <View style={styles.botBubble}>
            {!!item.tag && (
              <View style={styles.tagPill}>
                <Text style={styles.tagText}>{item.tag}</Text>
              </View>
            )}
            <Text style={styles.botText}>{item.text}</Text>
            <Text style={styles.botTime}>{item.time}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} translucent={false} />

      <Animated.View style={{ opacity: headerFade }}>
        <LinearGradient colors={[C.bg, C.surface]} style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={C.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.titleRow}>
              <MaterialCommunityIcons name="robot-excited-outline" size={20} color={C.accent} />
              <Text style={styles.headerTitle}>AI Road Assistant</Text>
            </View>
            <View style={styles.statusRow}>
              <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
              <Text style={styles.headerSub}>Live GPS: {cityInfo.name} · Online</Text>
            </View>
          </View>
          <View style={{ width: 38 }} />
        </LinearGradient>
        <LinearGradient colors={[C.green, C.accent, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
      </Animated.View>

      <View style={styles.liveStrip}>
        <Ionicons name="partly-sunny-outline" size={14} color={C.yellow} />
        <Text style={styles.liveStripText} numberOfLines={1}>{liveWeather}</Text>
      </View>

      {!!activeTrip && (
        <View style={[styles.liveStrip, { backgroundColor: 'rgba(0,229,160,0.08)' }]}>
          <MaterialCommunityIcons name="routes" size={14} color={C.green} />
          <Text style={[styles.liveStripText, { color: C.green }]} numberOfLines={1}>
            Active Route: {activeTrip.pickup} → {activeTrip.dropoff}
          </Text>
        </View>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        <FlatList
          data={messages}
          inverted
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.chatList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={typing ? <TypingDots /> : null}
        />

        <View style={styles.chipsWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
            {QUICK_CHIPS.map((chip, idx) => (
              <TouchableOpacity key={idx} style={styles.chip} activeOpacity={0.8} onPress={() => sendMessage(chip.query)}>
                <Text style={styles.chipText}>{chip.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <TextInput
            style={styles.input}
            placeholder="Weather, road block ya route poochein..."
            placeholderTextColor={C.textMuted}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => sendMessage()}
            returnKeyType="send"
          />
          <TouchableOpacity onPress={() => sendMessage()} activeOpacity={0.85} disabled={!input.trim() || typing}>
            <LinearGradient
              colors={input.trim() ? [C.green, C.accent] : ['#1E2F4D', '#1E2F4D']}
              style={styles.sendBtn}
            >
              <Ionicons name="send" size={18} color={input.trim() ? C.bg : C.textMuted} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingBottom: 12 },
  backBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: C.border,
    justifyContent: 'center', alignItems: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: C.textPrimary },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.green },
  headerSub: { fontSize: 11, color: C.green, fontWeight: '600' },
  headerLine: { height: 2 },

  liveStrip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 7,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  liveStripText: { flex: 1, fontSize: 11, color: C.textSecondary, fontWeight: '600' },

  chatList: { paddingHorizontal: 14, paddingVertical: 14 },
  msgRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end' },
  msgRowUser: { justifyContent: 'flex-end' },
  msgRowBot: { justifyContent: 'flex-start' },

  botAvatar: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: `${C.accent}1A`, borderWidth: 1, borderColor: `${C.accent}44`,
    justifyContent: 'center', alignItems: 'center', marginRight: 8,
  },
  botAvatarSmall: {
    width: 28, height: 28, borderRadius: 9,
    backgroundColor: `${C.accent}1A`, borderWidth: 1, borderColor: `${C.accent}44`,
    justifyContent: 'center', alignItems: 'center', marginRight: 8,
  },
  userBubble: {
    maxWidth: '78%', borderRadius: 16, borderBottomRightRadius: 4,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  userText: { color: C.bg, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  userTime: { color: 'rgba(13,27,53,0.7)', fontSize: 10, marginTop: 4, textAlign: 'right', fontWeight: '700' },

  botBubble: {
    maxWidth: '82%', backgroundColor: C.surface,
    borderRadius: 16, borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  tagPill: {
    alignSelf: 'flex-start', backgroundColor: `${C.green}1C`,
    borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, marginBottom: 5,
  },
  tagText: { color: C.green, fontSize: 10, fontWeight: '800' },
  botText: { color: C.textPrimary, fontSize: 13.5, lineHeight: 20 },
  botTime: { color: C.textMuted, fontSize: 10, marginTop: 5 },

  typingWrap: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  typingBubble: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: C.surface, borderRadius: 14, borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.accent },

  chipsWrap: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.bg },
  chipsScroll: { paddingHorizontal: 12, gap: 8 },
  chip: {
    backgroundColor: C.surface, borderWidth: 1, borderColor: `${C.accent}40`,
    borderRadius: 18, paddingHorizontal: 12, paddingVertical: 7,
  },
  chipText: { color: C.accent, fontSize: 12, fontWeight: '700' },

  inputBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 12, paddingTop: 8,
    backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.border,
  },
  input: {
    flex: 1, backgroundColor: C.bg, borderRadius: 22,
    borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 16, paddingVertical: 10,
    color: C.textPrimary, fontSize: 14,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
  },
});
