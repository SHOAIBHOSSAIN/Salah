import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAppTheme } from '../theme/ThemeContext';
import type { AppColors } from '../theme/ThemeContext';
import { FONT_SIZE, FONT_WEIGHT } from '../constants/fonts';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
const FEATURES = [
  {
    icon: '◷',
    title: 'Prayer times',
    description: 'See the daily prayer schedule for your location.',
  },
  {
    icon: '۞',
    title: 'Quran reading',
    description: 'Read Quran verses with adjustable Arabic text size.',
  },
  {
    icon: '🧭',
    title: 'Qibla direction',
    description: 'Use your phone compass to find the direction to the Kaaba.',
  },
];

export default function AboutAppScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Go back to settings"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>About App</Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.logo}>
            {/* <Text style={styles.logoText}>☪</Text> */}
            <MaterialDesignIcons
             name="star-crescent"
              size={42}
              color="#FFFFFF"
            />
          </View>
          <Text style={styles.appName}>Salah</Text>
          <Text style={styles.tagline}>Your Muslim companion</Text>
          <Text style={styles.intro}>
            Salah brings useful tools for daily worship together in one place.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>What you can do</Text>
        <View style={styles.featureCard}>
          {FEATURES.map((feature, index) => (
            <React.Fragment key={feature.title}>
              {index > 0 && <View style={styles.separator} />}
              <View style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureIconText}>{feature.icon}</Text>
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>
                    {feature.description}
                  </Text>
                </View>
              </View>
            </React.Fragment>
          ))}
        </View>

        <View style={styles.versionCard}>
          <Text style={styles.versionLabel}>App version</Text>
          <Text style={styles.versionValue}>1.0.0</Text>
        </View>

        <Text style={styles.footer}>May Allah bless your journey 🤍</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, paddingBottom: 36 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 22 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    marginRight: 12,
  },
  backText: { color: colors.text, fontSize: 34, lineHeight: 38, marginTop: -4 },
  title: { color: colors.text, fontSize: FONT_SIZE.pageTitle, fontWeight: FONT_WEIGHT.extraBold },
  hero: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 28,
    marginBottom: 28,
  },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoText: { color: '#FFFFFF', fontSize: 38 },
  appName: { color: '#FFFFFF', fontSize: 28, fontWeight: FONT_WEIGHT.extraBold },
  tagline: { color: '#FFFFFF', fontSize: FONT_SIZE.body, opacity: 0.88, marginTop: 3 },
  intro: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.body,
    lineHeight: 21,
    opacity: 0.92,
    textAlign: 'center',
    marginTop: 18,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: FONT_SIZE.button,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: 10,
    marginLeft: 3,
  },
  featureCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  featureRow: { minHeight: 82, flexDirection: 'row', alignItems: 'center' },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },
  featureIconText: { color: colors.accent, fontSize: FONT_SIZE.section },
  featureContent: { flex: 1 },
  featureTitle: { color: colors.textSecondary, fontSize: FONT_SIZE.input, fontWeight: FONT_WEIGHT.semibold },
  featureDescription: { color: colors.textMuted, fontSize: FONT_SIZE.caption, lineHeight: 17, marginTop: 3 },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: 57 },
  versionCard: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 18,
  },
  versionLabel: { color: colors.textSecondary, fontSize: FONT_SIZE.body },
  versionValue: { color: colors.textMuted, fontSize: FONT_SIZE.body },
  footer: { color: colors.textMuted, fontSize: FONT_SIZE.small, textAlign: 'center', marginTop: 28 },
});
