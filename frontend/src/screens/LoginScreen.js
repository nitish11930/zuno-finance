import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, Animated, Easing } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/Theme';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const { theme } = useTheme();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.primary }]}>
      
      {/* Top Section - Logo & Branding */}
      <View style={styles.topSection}>
        <View style={styles.logoBox}>
          <Text style={[styles.logoZ, { color: theme.colors.primary }]}>Z</Text>
        </View>
        <Text style={styles.title}>Zuno</Text>
        <Text style={styles.subtitle}>Zero-Touch Financial Identity</Text>
      </View>

      {/* Middle Section - Biometric Login */}
      <View style={styles.middleSection}>
        <Animated.View style={[styles.outerCircle, { transform: [{ scale: pulseAnim }] }]}>
          <View style={styles.innerCircle}>
            <TouchableOpacity 
              style={styles.scanButton}
              activeOpacity={0.8}
              onPress={() => navigation.replace('MainTabs')}
            >
              <MaterialCommunityIcons name="face-recognition" size={80} color={theme.colors.white} />
              <Text style={styles.scanText}>FACE ID LOGIN</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
        <Text style={styles.accessibilityText}>Tap to start scanning</Text>
      </View>

      {/* Bottom Section - Alternative Auth */}
      <View style={styles.bottomSection}>
        <TouchableOpacity style={styles.altAuthBtn}>
          <MaterialCommunityIcons name="fingerprint" size={32} color={theme.colors.white} />
          <Text style={styles.altAuthText}>TOUCH</Text>
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity style={styles.altAuthBtn}>
          <MaterialCommunityIcons name="microphone-outline" size={32} color={theme.colors.white} />
          <Text style={styles.altAuthText}>VOICE</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topSection: {
    alignItems: 'center',
    marginTop: height * 0.08,
  },
  logoBox: {
    width: 80,
    height: 80,
    backgroundColor: '#FFF',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  logoZ: {
    fontSize: 50,
    fontWeight: '900',
  },
  title: {
    color: '#FFF',
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: -1,
    marginBottom: 5,
  },
  subtitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.9,
    letterSpacing: 0.5,
  },
  middleSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerCircle: {
    width: width * 0.75,
    height: width * 0.75,
    borderRadius: width * 0.375,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: width * 0.275,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  scanButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanText: {
    color: '#FFF',
    fontWeight: '900',
    marginTop: 20,
    letterSpacing: 2,
    fontSize: 14,
  },
  accessibilityText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 30,
    opacity: 0.8,
  },
  bottomSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 50,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 30,
    padding: 10,
  },
  altAuthBtn: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 15,
  },
  altAuthText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 8,
    letterSpacing: 1,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  }
});

