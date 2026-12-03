import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Geolocation from 'react-native-geolocation-service';
import CompassHeading from 'react-native-compass-heading';
import { magvar } from 'magvar';
import { useAppTheme } from '../theme/ThemeContext';
import type { AppColors } from '../theme/ThemeContext';
import { FONT_SIZE, FONT_WEIGHT } from '../constants/fonts';
import { getDistanceToKaabaKm, getQiblaBearing } from '../services/qiblaService';
import type { Coordinates } from '../types/Interface';
import type { RootStackParamList } from '../navigation/AppNavigator';

async function requestLocationPermission(): Promise<boolean> {
  if (Platform.OS === 'ios') {
    return (await Geolocation.requestAuthorization('whenInUse')) === 'granted';
  }

  const fine = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
  const coarse = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;
  if (await PermissionsAndroid.check(fine) || await PermissionsAndroid.check(coarse)) {
    return true;
  }

  const results = await PermissionsAndroid.requestMultiple([fine, coarse]);
  return (
    results[fine] === PermissionsAndroid.RESULTS.GRANTED ||
    results[coarse] === PermissionsAndroid.RESULTS.GRANTED
  );
}

function getCurrentLocation(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => resolve({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      }),
      reject,
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 60000 },
    );
  });
}

const degrees = (value: number) => `${Math.round(value)}°`;

export default function QiblaScreen(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [bearing, setBearing] = useState<number | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [declination, setDeclination] = useState(0);
  const [heading, setHeading] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let hasHeading = false;
    let sensorTimeout: ReturnType<typeof setTimeout> | undefined;

    async function startCompass(): Promise<void> {
      try {
        if (!(await requestLocationPermission())) {
          throw new Error('Location permission is needed to calculate the Qibla direction.');
        }
        if (!active) return;

        const location = await getCurrentLocation();
        if (!active) return;

        setBearing(getQiblaBearing(location));
        setDistanceKm(getDistanceToKaabaKm(location));
        setDeclination(magvar(location.latitude, location.longitude));

        // This package exposes hasCompass on Android; iOS reports unavailable
        // readings through the timeout below.
        if (Platform.OS === 'android' && !(await CompassHeading.hasCompass())) {
          throw new Error('This device does not have a usable compass sensor.');
        }

        await CompassHeading.start(
          2,
          ({ heading: nextHeading }: { heading: number; accuracy: number }) => {
            if (!active) return;
            hasHeading = true;
            if (sensorTimeout) clearTimeout(sensorTimeout);
            setError(null);
            setHeading(nextHeading);
          },
        );

        if (active && !hasHeading) {
          sensorTimeout = setTimeout(() => {
            setError('No compass reading is available. Move away from magnets and metal, then try again.');
          }, 10000);
        }
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Could not start the compass.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    startCompass();
    return () => {
      active = false;
      if (sensorTimeout) clearTimeout(sensorTimeout);
      CompassHeading.stop().catch(() => undefined);
    };
  }, []);

  // The sensor reports magnetic north. Convert the Qibla bearing from true
  // north to magnetic north before comparing the two angles.
  const relativeAngle = bearing !== null && heading !== null
    ? (bearing - declination - heading + 360) % 360
    : 0;
  const roseRotation = heading === null ? 0 : -heading - declination;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Go back to settings"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.title}>Qibla Direction</Text>
            <Text style={styles.subtitle}>Point your phone toward the Kaaba</Text>
          </View>
        </View>

        {bearing !== null && (
          <View style={styles.bearingCard}>
            <Text style={styles.bearingLabel}>DIRECTION FROM TRUE NORTH</Text>
            <Text style={styles.bearingValue}>{degrees(bearing)}</Text>
            <Text style={styles.distanceText}>
              {distanceKm === null ? '' : `${Math.round(distanceKm).toLocaleString()} km to Makkah`}
            </Text>
          </View>
        )}

        <View style={styles.compassSection}>
          <View style={styles.dial} accessibilityLabel="Qibla compass">
            <View style={[styles.rose, { transform: [{ rotate: `${roseRotation}deg` }] }]}>
              <View style={styles.innerDial} />
              <Text style={styles.north}>N</Text>
              <Text style={styles.east}>E</Text>
              <Text style={styles.south}>S</Text>
              <Text style={styles.west}>W</Text>
            </View>
            <View style={[styles.needleRotation, { transform: [{ rotate: `${relativeAngle}deg` }] }]}>
              <View style={styles.needle}>
                <View style={styles.needleTip} />
                <View style={styles.needleTail} />
              </View>
            </View>
            <View style={styles.centerDot} />
          </View>

          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.accent} />
              <Text style={styles.statusText}>Finding your direction…</Text>
            </View>
          ) : heading !== null ? (
            <Text style={styles.statusText}>Turn your phone until the pointer faces up</Text>
          ) : !error ? (
            <Text style={styles.statusText}>Waiting for a compass reading…</Text>
          ) : null}

          {heading !== null && (
            <Text style={styles.detailText}>Phone heading: {degrees(heading)} magnetic</Text>
          )}
          {bearing !== null && (
            <Text style={styles.detailText}>
              Magnetic variation: {degrees(Math.abs(declination))} {declination >= 0 ? 'E' : 'W'}
            </Text>
          )}
          {error && <Text style={styles.errorText}>{error}</Text>}
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>For a steadier reading</Text>
          <Text style={styles.tipText}>
            Hold your phone flat and away from metal objects, magnets, and electronics.
            If the direction jumps, move your phone in a figure eight to recalibrate it.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  backButton: {
    width: 44, height: 44, borderRadius: 14, marginRight: 12,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface,
  },
  backText: { color: colors.text, fontSize: 34, lineHeight: 38, marginTop: -4 },
  headerText: { flex: 1 },
  title: { color: colors.text, fontSize: FONT_SIZE.pageTitle, fontWeight: FONT_WEIGHT.extraBold },
  subtitle: { color: colors.textMuted, fontSize: FONT_SIZE.body, marginTop: 4 },
  bearingCard: {
    backgroundColor: colors.surface, borderRadius: 20, alignItems: 'center',
    padding: 20, marginBottom: 26,
  },
  bearingLabel: { color: colors.textMuted, fontSize: FONT_SIZE.caption, fontWeight: FONT_WEIGHT.bold, letterSpacing: 1 },
  bearingValue: { color: colors.accent, fontSize: 48, fontWeight: FONT_WEIGHT.extraBold, marginTop: 4 },
  distanceText: { color: colors.textSecondary, fontSize: FONT_SIZE.body, marginTop: 2 },
  compassSection: { alignItems: 'center', marginBottom: 28 },
  dial: {
    width: 280, height: 280, borderRadius: 140, borderWidth: 2,
    borderColor: colors.border, backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  rose: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  innerDial: { position: 'absolute', width: 226, height: 226, borderRadius: 113, borderWidth: 1, borderColor: colors.border },
  north: { position: 'absolute', top: 14, color: colors.accent, fontWeight: FONT_WEIGHT.extraBold, fontSize: FONT_SIZE.button },
  east: { position: 'absolute', right: 17, color: colors.textMuted, fontWeight: FONT_WEIGHT.bold, fontSize: FONT_SIZE.body },
  south: { position: 'absolute', bottom: 14, color: colors.textMuted, fontWeight: FONT_WEIGHT.bold, fontSize: FONT_SIZE.body },
  west: { position: 'absolute', left: 17, color: colors.textMuted, fontWeight: FONT_WEIGHT.bold, fontSize: FONT_SIZE.body },
  needleRotation: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  needle: { width: 30, height: 142, alignItems: 'center', justifyContent: 'center' },
  needleTip: {
    width: 0, height: 0, borderLeftWidth: 14, borderRightWidth: 14, borderBottomWidth: 66,
    borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: colors.accent,
  },
  needleTail: {
    width: 0, height: 0, borderLeftWidth: 10, borderRightWidth: 10, borderTopWidth: 46,
    borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.textMuted,
  },
  centerDot: { position: 'absolute', width: 15, height: 15, borderRadius: 8, backgroundColor: colors.text, borderWidth: 3, borderColor: colors.surface },
  loadingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 22 },
  statusText: { color: colors.textSecondary, fontSize: FONT_SIZE.body, textAlign: 'center', marginTop: 18 },
  detailText: { color: colors.textMuted, fontSize: FONT_SIZE.caption, marginTop: 8 },
  errorText: { color: '#C0392B', fontSize: FONT_SIZE.body, textAlign: 'center', marginTop: 14 },
  tipCard: { backgroundColor: colors.surfaceRaised, borderRadius: 18, padding: 18 },
  tipTitle: { color: colors.textSecondary, fontSize: FONT_SIZE.body, fontWeight: FONT_WEIGHT.bold, marginBottom: 6 },
  tipText: { color: colors.textMuted, fontSize: FONT_SIZE.secondary, lineHeight: 20 },
});
