import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './src/theme/Theme';
import { TransactionProvider } from './src/context/TransactionContext';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import CommandCenter from './src/screens/CommandCenter';
import LedgerScreen from './src/screens/LedgerScreen';
import WalletScreen from './src/screens/WalletScreen';
import CreditScreen from './src/screens/CreditScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import MicScreen from './src/screens/MicScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ── Center Mic Button (Squircle shape like the screenshot) ──────────────
const CenterMicButton = ({ children, onPress }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={styles.centerBtnWrapper}
    >
      <View style={[styles.squircleBtn, { backgroundColor: theme.colors.primary }]}>
        <MaterialCommunityIcons name="microphone" size={28} color="#FFF" />
      </View>
    </TouchableOpacity>
  );
};

// ── Bottom Tab Navigator ────────────────────────────────────────────────
function MainTabs() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="Command"
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 0,
          height: 72,
          position: 'absolute',
          bottom: 20,
          left: 16,
          right: 16,
          borderRadius: 30,
          elevation: 12,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.2,
          shadowRadius: 12,
          paddingBottom: 0,
        },
        tabBarShowLabel: true,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          fontWeight: '900',
          fontSize: 10,
          letterSpacing: 0.5,
          marginTop: -4,
          marginBottom: 6,
        },
        tabBarIconStyle: {
          marginTop: 8,
        },
      }}
    >
      {/* HOME — shows CommandCenter (AMBIENT/MANUAL + Analytics) */}
      <Tab.Screen
        name="Home"
        component={CommandCenter}
        options={{
          tabBarLabel: 'HOME',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="trending-up" size={24} color={color} />
          ),
        }}
      />

      {/* LEDGER */}
      <Tab.Screen
        name="Ledger"
        component={LedgerScreen}
        options={{
          tabBarLabel: 'LEDGER',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="history" size={24} color={color} />
          ),
        }}
      />

      {/* MIC button — shows focused mic-only screen */}
      <Tab.Screen
        name="Command"
        component={MicScreen}
        options={{
          tabBarLabel: () => null,
          tabBarIcon: () => null,
          tabBarButton: (props) => <CenterMicButton {...props} />,
        }}
      />

      {/* STOCK */}
      <Tab.Screen
        name="Stock"
        component={WalletScreen}
        options={{
          tabBarLabel: 'STOCK',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="cube-outline" size={24} color={color} />
          ),
        }}
      />

      {/* PROFILE */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'PROFILE',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="account-outline" size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ── Navigation Container ────────────────────────────────────────────────
function NavigationWrapper() {
  const { theme } = useTheme();

  const NavigationTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      primary: theme.colors.primary,
    },
  };

  return (
    <NavigationContainer theme={NavigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ── Root App ───────────────────────────────────────────────────────────
export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <TransactionProvider>
          <NavigationWrapper />
        </TransactionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centerBtnWrapper: {
    top: -18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squircleBtn: {
    width: 58,
    height: 58,
    borderRadius: 18,       // Squircle — rounded square, not full circle
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0FA968',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
});
