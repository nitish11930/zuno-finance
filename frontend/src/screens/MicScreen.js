import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated, Easing } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/Theme';

export default function MicScreen() {
  const { theme } = useTheme();
  const pulseAnim1 = useRef(new Animated.Value(1)).current;
  const pulseAnim2 = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Ring 1
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim1, { toValue: 1.35, duration: 1400, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim1, { toValue: 1, duration: 1400, easing: Easing.in(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
    // Ring 2 (delayed)
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim2, { toValue: 1.6, duration: 1400, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim2, { toValue: 1, duration: 1400, easing: Easing.in(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    }, 700);
  }, []);

  const primary = theme?.colors?.primary || '#0FA968';
  const bg = theme?.colors?.background || '#121212';
  const secondary = theme?.colors?.textSecondary || '#7B93AC';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>

      {/* Status */}
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: primary }]} />
        <Text style={[styles.statusText, { color: primary }]}>AMBIENT LISTENING • ACTIVE</Text>
      </View>

      {/* Pulsing Mic */}
      <View style={styles.micWrapper}>
        {/* Outer ring */}
        <Animated.View style={[styles.ring2, { backgroundColor: `${primary}10`, transform: [{ scale: pulseAnim2 }] }]} />
        {/* Inner ring */}
        <Animated.View style={[styles.ring1, { backgroundColor: `${primary}20`, transform: [{ scale: pulseAnim1 }] }]} />
        {/* Mic button */}
        <TouchableOpacity style={[styles.micBtn, { backgroundColor: primary }]} activeOpacity={0.85}>
          <MaterialCommunityIcons name="microphone" size={64} color="#FFF" />
        </TouchableOpacity>
      </View>

      <Text style={[styles.title, { color: '#FFF' }]}>Listening...</Text>
      <Text style={[styles.subtitle, { color: secondary }]}>Speak your transaction in Hinglish</Text>

      {/* Example pills */}
      <View style={styles.examplesRow}>
        {['"10 doodh becha"', '"chini kharida"', '"200 mila aaj"'].map((e, i) => (
          <View key={i} style={[styles.examplePill, { backgroundColor: `${primary}15`, borderColor: `${primary}30` }]}>
            <Text style={[styles.exampleText, { color: primary }]}>{e}</Text>
          </View>
        ))}
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusRow: {
    position: 'absolute',
    top: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  micWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 50,
  },
  ring2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  ring1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  micBtn: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 40,
    textAlign: 'center',
  },
  examplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 30,
  },
  examplePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  exampleText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
