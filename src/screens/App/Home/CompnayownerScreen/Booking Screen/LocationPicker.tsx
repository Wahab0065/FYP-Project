import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  FlatList,
  Dimensions,
  Keyboard,
} from 'react-native';

import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';

const C = {
  bg: '#0A0A12',
  surface: '#0F0F1A',
  textPrimary: '#F1F5F9',
  textMuted: '#475569',
  neonGreen: '#00F5A0',
  border: 'rgba(255,255,255,0.08)',
};

const PAKISTAN_REGION = {
  latitude: 30.3753,
  longitude: 69.3451,
  latitudeDelta: 15,
  longitudeDelta: 15,
};

const LocationPicker = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { type } = route.params || {};

  const mapRef = useRef<MapView>(null);
  const timeoutRef = useRef<any>(null);

  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [region, setRegion] = useState(PAKISTAN_REGION);

  const searchLocation = async (text: string) => {
    if (!text || text.length < 2) return;

    try {
      setLoading(true);

      const url =
        `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(text)}&format=json&limit=8&countrycodes=pk&accept-language=en`;

      const res = await fetch(url, {
        headers: { 'User-Agent': 'TransportApp' },
      });

      const data = await res.json();

      const results = data.map((item: any) => ({
        name: item.display_name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
      }));

      setSuggestions(results);
    } catch (e) {
      Alert.alert('Error', 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const onChangeText = (text: string) => {
    setSearchText(text);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      searchLocation(text);
    }, 400);
  };

  const selectLocation = (item: any) => {
    Keyboard.dismiss();

    const newRegion = {
      latitude: item.lat,
      longitude: item.lng,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    };

    setRegion(newRegion);

    setSelected({
      address: item.name,
      lat: item.lat,
      lng: item.lng,
    });

    setSearchText(item.name);
    setSuggestions([]);

    mapRef.current?.animateToRegion(newRegion, 800);
  };

  const onMapPress = (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;

    setSelected({
      address: searchText || 'Selected Location',
      lat: latitude,
      lng: longitude,
    });

    setRegion(prev => ({
      ...prev,
      latitude,
      longitude,
    }));
  };

  const onConfirm = () => {
    if (!selected) {
      Alert.alert('Error', 'Please select a location first');
      return;
    }

    const payload = {
      type,
      address: selected.address,
      lat: selected.lat,
      lng: selected.lng,
    };

    if (route.params?.onSelect) {
      route.params.onSelect(payload);
    }

    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* MAP */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        onPress={onMapPress}
        showsUserLocation
      >
        {selected && (
          <Marker
            coordinate={{
              latitude: selected.lat,
              longitude: selected.lng,
            }}
            pinColor={C.neonGreen}
          />
        )}
      </MapView>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.btn}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>
          {type === 'pickup' ? 'Pickup Location' : 'Dropoff Location'}
        </Text>

        <TouchableOpacity onPress={onConfirm}>
          <Text style={styles.btn}>Done</Text>
        </TouchableOpacity>
      </View>

      {/* SEARCH */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={C.textMuted} />
        <TextInput
          placeholder="Search in Pakistan..."
          placeholderTextColor={C.textMuted}
          style={styles.input}
          value={searchText}
          onChangeText={onChangeText}
        />
      </View>

      {/* LOADING */}
      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={C.neonGreen} />
        </View>
      )}

      {/* SUGGESTIONS */}
      {suggestions.length > 0 && (
        <View style={styles.suggestions}>
          <FlatList
            data={suggestions}
            keyExtractor={(_, i) => i.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.item}
                onPress={() => selectLocation(item)}
              >
                <Ionicons name="location" size={18} color={C.neonGreen} />
                <Text style={styles.itemText} numberOfLines={2}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};

export default LocationPicker;

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },

  header: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
  },

  title: {
    color: C.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },

  btn: {
    color: C.neonGreen,
    fontSize: 14,
    fontWeight: '700',
  },

  searchBox: {
    position: 'absolute',
    top: 110,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
  },

  input: {
    flex: 1,
    marginLeft: 8,
    color: C.textPrimary,
    fontSize: 14,
  },

  loading: {
    position: 'absolute',
    top: '50%',
    alignSelf: 'center',
  },

  suggestions: {
    position: 'absolute',
    top: 170,
    left: 16,
    right: 16,
    backgroundColor: C.surface,
    borderRadius: 12,
    maxHeight: 280,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: C.border,
  },

  itemText: {
    marginLeft: 10,
    color: C.textPrimary,
    fontSize: 13,
    flex: 1,
  },
});