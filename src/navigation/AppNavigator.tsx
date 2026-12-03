import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';
import QuranReaderScreen from '../screens/QuranReaderScreen';
import QiblaScreen from '../screens/QiblaScreen';
import AboutAppScreen from '../screens/AboutAppScreen';

export type RootStackParamList = {
  Tabs: undefined;
  Qibla: undefined;
  AboutApp: undefined;
  QuranReader: {
    surahId: number;
    surahName: string;
    arabicName: string;
    verses: number;
    revelationType: 'Meccan' | 'Medinan';
    verseNumber: number;
    startVerse: number;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Tabs"
        component={BottomTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="QuranReader"
        component={QuranReaderScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Qibla"
        component={QiblaScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AboutApp"
        component={AboutAppScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
