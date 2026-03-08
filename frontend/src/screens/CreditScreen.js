import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Animated, Easing } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/Theme';
import Header from '../components/Header';

export default function CreditScreen() {
  const { theme } = useTheme();
  const currentScore = 403;
  const animatedScore = useRef(new Animated.Value(0)).current;
  const wiggleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Smooth score animation
    Animated.timing(animatedScore, {
      toValue: currentScore,
      duration: 2000,
      easing: Easing.out(Easing.exp),
      useNativeDriver: false, // Cannot use native driver for number interpolation in text
    }).start();

    // Subtle wiggle animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(wiggleAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(wiggleAnim, { toValue: -1, duration: 1500, useNativeDriver: true }),
        Animated.timing(wiggleAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const rotate = wiggleAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-2deg', '2deg']
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header />
      
      <View style={[styles.creditCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>BANK-READY{"\n"}IDENTITY</Text>
          <View style={[styles.aaBadge, { backgroundColor: 'rgba(15, 169, 104, 0.05)' }]}>
            <MaterialCommunityIcons name="shield-check-outline" size={14} color={theme.colors.primary} />
            <Text style={[styles.aaText, { color: theme.colors.primary }]}>AA{"\n"}INTEGRATED</Text>
          </View>
        </View>

        {/* Speedometer Area */}
        <Animated.View style={[styles.speedometerContainer, { transform: [{ rotate }] }]}>
          {/* Custom SVG-like Arc implementation using borders */}
          <View style={styles.speedometerBase}>
             <View style={[styles.leftArc, { borderColor: theme.colors.primary }]} />
             <View style={[styles.rightArc, { borderColor: theme.colors.border }]} />
          </View>

          <View style={styles.scoreDisplay}>
            <Animated.Text style={[styles.scoreText, { color: theme.colors.white }]}>
              {animatedScore.interpolate({
                inputRange: [0, currentScore],
                outputRange: ['0', `${currentScore}`],
              })}
            </Animated.Text>
            <Text style={styles.scoreLabel}>ZUNO SCORE</Text>
          </View>
        </Animated.View>

        {/* Metrics Row */}
        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>CONSISTENCY</Text>
            <Text style={[styles.metricValue, { color: theme.colors.primary }]}>98%</Text>
          </View>
          <View style={[styles.metricDivider, { backgroundColor: theme.colors.border }]} />
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>REPAYMENT</Text>
            <Text style={[styles.metricValue, { color: theme.colors.primary }]}>High</Text>
          </View>
        </View>
        
      </View>

      {/* Growth Dashboard Section */}
      <View style={styles.growthSection}>
        <Text style={styles.sectionTitle}>GROWTH DASHBOARD</Text>
        <View style={[styles.growthCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={styles.growthHeader}>
            <View>
              <Text style={[styles.growthTitle, { color: theme.colors.text }]}>Revenue Growth</Text>
              <Text style={styles.growthSubtitle}>LAST 30 DAYS</Text>
            </View>
            <View style={[styles.trendBadge, { backgroundColor: 'rgba(15, 169, 104, 0.1)' }]}>
              <MaterialCommunityIcons name="trending-up" size={16} color={theme.colors.primary} />
              <Text style={[styles.trendText, { color: theme.colors.primary }]}>+12.5%</Text>
            </View>
          </View>
          
          {/* Mock Chart Visualizer */}
          <View style={styles.chartContainer}>
            {[40, 60, 45, 80, 55, 90, 70].map((h, i) => (
              <View key={i} style={styles.chartBarWrapper}>
                <View style={[styles.chartBar, { height: h, backgroundColor: i === 5 ? theme.colors.primary : theme.colors.textSecondary, opacity: i === 5 ? 1 : 0.3 }]} />
              </View>
            ))}
          </View>
          
          <View style={styles.growthStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>SALES</Text>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>₹42.5K</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>OUTSTANDING</Text>
              <Text style={[styles.statValue, { color: theme.colors.error }]}>₹4.2K</Text>
            </View>
          </View>
        </View>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  creditCard: {
    borderRadius: 40,
    padding: 30,
    marginTop: 20,
    height: 480,
    marginHorizontal: 15,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 40,
  },
  headerTitle: {
    color: '#7B93AC',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
    lineHeight: 22,
  },
  aaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  aaText: {
    fontSize: 10,
    fontWeight: '900',
    marginLeft: 6,
    lineHeight: 14,
    letterSpacing: 0.5,
  },
  speedometerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 40,
    position: 'relative',
    height: 140,
  },
  speedometerBase: {
    width: 200,
    height: 100,
    position: 'absolute',
    top: 0,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  leftArc: {
    width: 100,
    height: 200,
    borderTopLeftRadius: 100,
    borderBottomLeftRadius: 100,
    borderWidth: 20,
    borderRightWidth: 0,
  },
  rightArc: {
    width: 100,
    height: 200,
    borderTopRightRadius: 100,
    borderBottomRightRadius: 100,
    borderWidth: 20,
    borderLeftWidth: 0,
  },
  scoreDisplay: {
    position: 'absolute',
    bottom: -5,
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 56,
    fontWeight: '900',
  },
  scoreLabel: {
    color: '#7B93AC',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: -4,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 30,
  },
  metricLabel: {
    color: '#7B93AC',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '900',
  },
  growthSection: {
    paddingHorizontal: 15,
    marginTop: 25,
  },
  sectionTitle: {
    color: '#7B93AC',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 15,
    marginLeft: 10,
  },
  growthCard: {
    borderRadius: 30,
    padding: 25,
    borderWidth: 1,
  },
  growthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  growthTitle: {
    fontSize: 18,
    fontWeight: '900',
  },
  growthSubtitle: {
    color: '#5C6A79',
    fontSize: 10,
    fontWeight: '900',
    marginTop: 4,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '900',
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 100,
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  chartBarWrapper: {
    width: 30,
    alignItems: 'center',
  },
  chartBar: {
    width: 12,
    borderRadius: 6,
  },
  growthStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 20,
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    color: '#7B93AC',
    fontSize: 9,
    fontWeight: '900',
    marginBottom: 5,
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
  }
});


