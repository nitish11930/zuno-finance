import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  ScrollView, TextInput, Animated, Easing, Alert, ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/Theme';
import { useTransactions } from '../context/TransactionContext';
import Header from '../components/Header';

export default function CommandCenter() {
  const { theme } = useTheme();
  const { addTransaction } = useTransactions();
  const navigation = useNavigation();
  const [activeMode, setActiveMode] = useState('AMBIENT');
  const [manualText, setManualText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const [apiError, setApiError] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const animationRef = useRef(null);

  useEffect(() => {
    if (activeMode === 'AMBIENT') {
      animationRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      animationRef.current.start();
    } else {
      if (animationRef.current) animationRef.current.stop();
      pulseAnim.setValue(1);
    }
    return () => { if (animationRef.current) animationRef.current.stop(); };
  }, [activeMode]);

  const handleSubmit = async () => {
    if (!manualText.trim()) return;
    
    setIsLoading(true);
    setApiError(null);
    setApiResult(null);

    try {
      const response = await fetch('https://o69utbpi62.execute-api.us-east-1.amazonaws.com/prod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: manualText })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      setApiResult(data);
      
    } catch (err) {
      setApiError(err.message || 'Failed to connect to API');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToLedger = () => {
    addTransaction(manualText);
    setApiResult(null);
    setManualText('');
    setSubmitted(true);
    try {
      navigation.navigate('Ledger');
    } catch (e) {
      console.log('Navigation error:', e);
    }
    setTimeout(() => setSubmitted(false), 2000);
  };

  const primary = theme?.colors?.primary || '#0FA968';
  const bg = theme?.colors?.background || '#121212';
  const surface = theme?.colors?.surface || '#1E1E1E';
  const text = theme?.colors?.text || '#FFF';
  const secondary = theme?.colors?.textSecondary || '#7B93AC';
  const border = theme?.colors?.border || '#2C2C2E';
  const errorColor = theme?.colors?.error || '#FF453A';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* AMBIENT / MANUAL Toggle */}
        <View style={[styles.toggleContainer, { backgroundColor: surface, borderColor: border }]}>
          <TouchableOpacity
            style={[styles.toggleBtn, activeMode === 'AMBIENT' && { backgroundColor: primary }]}
            onPress={() => setActiveMode('AMBIENT')}
          >
            <MaterialCommunityIcons
              name="microphone"
              size={16}
              color={activeMode === 'AMBIENT' ? '#000' : secondary}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.toggleText, { color: activeMode === 'AMBIENT' ? '#000' : secondary }]}>
              AMBIENT
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, activeMode === 'MANUAL' && { backgroundColor: primary }]}
            onPress={() => setActiveMode('MANUAL')}
          >
            <MaterialCommunityIcons
              name="pencil"
              size={16}
              color={activeMode === 'MANUAL' ? '#000' : secondary}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.toggleText, { color: activeMode === 'MANUAL' ? '#000' : secondary }]}>
              MANUAL
            </Text>
          </TouchableOpacity>
        </View>

        {activeMode === 'AMBIENT' ? (
          /* ─── AMBIENT MODE ─── */
          <View style={styles.ambientContainer}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <TouchableOpacity
                style={[styles.giantMicBtn, { backgroundColor: primary, shadowColor: primary }]}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons name="microphone" size={72} color="#FFF" />
              </TouchableOpacity>
            </Animated.View>
            <Text style={[styles.tapToRecord, { color: secondary }]}>TAP TO RECORD TRANSACTION</Text>
            <Text style={[styles.tapSubtext, { color: border }]}>Passive listening • Hinglish supported</Text>
          </View>
        ) : (
          /* ─── MANUAL MODE ─── */
          <View style={styles.manualContainer}>

            {/* Input Card */}
            <View style={[styles.manualCard, { backgroundColor: surface, borderColor: primary }]}>
              <View style={styles.manualCardHeader}>
                <MaterialCommunityIcons name="pencil-outline" size={20} color={primary} />
                <Text style={[styles.manualCardTitle, { color: primary }]}>MANUAL ENTRY</Text>
              </View>

              {/* TextInput + Arrow send button */}
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.manualInput, { color: text }]}
                  placeholder={'Type in Hinglish...\ne.g. "10 packet doodh becha 200 mein"'}
                  placeholderTextColor={secondary}
                  value={manualText}
                  onChangeText={setManualText}
                  multiline
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                {/* Arrow send button */}
                <TouchableOpacity
                  style={[
                    styles.sendBtn,
                    { backgroundColor: manualText.trim() ? primary : border }
                  ]}
                  onPress={handleSubmit}
                  disabled={!manualText.trim()}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons name="arrow-up" size={22} color="#FFF" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Hints */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hintsRow}>
              {['becha → SALE', 'kharida → PURCHASE', 'udhar → UDHAR', 'advance → ADVANCE'].map((hint, i) => (
                <View key={i} style={[styles.hintChip, { backgroundColor: surface, borderColor: border }]}>
                  <Text style={[styles.hintText, { color: secondary }]}>{hint}</Text>
                </View>
              ))}
            </ScrollView>

            {isLoading && (
              <View style={[styles.successBanner, { backgroundColor: surface, borderColor: primary, justifyContent: 'center' }]}>
                <ActivityIndicator size="small" color={primary} />
                <Text style={[styles.successText, { color: primary, marginLeft: 8 }]}>Processing transaction via AWS...</Text>
              </View>
            )}

            {apiError && (
              <View style={[styles.successBanner, { backgroundColor: 'rgba(255,69,58,0.12)', borderColor: errorColor }]}>
                <MaterialCommunityIcons name="alert-circle" size={18} color={errorColor} />
                <Text style={[styles.successText, { color: errorColor }]}>{apiError}</Text>
              </View>
            )}

            {apiResult && (
              <View style={[styles.resultCard, { backgroundColor: surface, borderColor: border }]}>
                <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6}}>
                  <MaterialCommunityIcons name="robot-outline" size={20} color={primary} />
                  <Text style={[styles.resultTitle, { color: primary, marginBottom: 0 }]}>AI Extracted Details</Text>
                </View>
                
                <View style={styles.resultRow}>
                  <Text style={[styles.resultLabel, { color: secondary }]}>Entity Name:</Text>
                  <Text style={[styles.resultValue, { color: text }]}>{apiResult.customer || apiResult.customer_name || apiResult.entity || 'N/A'}</Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={[styles.resultLabel, { color: secondary }]}>Item Name:</Text>
                  <Text style={[styles.resultValue, { color: text }]}>{apiResult.item || apiResult.item_name || 'N/A'}</Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={[styles.resultLabel, { color: secondary }]}>Quantity:</Text>
                  <Text style={[styles.resultValue, { color: text }]}>{apiResult.quantity || apiResult.units || 'N/A'}</Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={[styles.resultLabel, { color: secondary }]}>Price:</Text>
                  <Text style={[styles.resultValue, { color: primary }]}>{apiResult.price || apiResult.amount ? `₹${apiResult.price || apiResult.amount}` : 'N/A'}</Text>
                </View>
                <View style={styles.resultRow}>
                  <Text style={[styles.resultLabel, { color: secondary }]}>Type:</Text>
                  <Text style={[styles.resultValue, { color: text, textTransform: 'uppercase' }]}>{apiResult.type || apiResult.transaction_type || 'N/A'}</Text>
                </View>

                {/* Add to Ledger Button */}
                <TouchableOpacity 
                   style={[styles.addToLedgerBtn, { backgroundColor: primary }]}
                   onPress={handleAddToLedger}
                   activeOpacity={0.8}
                >
                  <Text style={styles.addToLedgerBtnText}>Confirm & Add to Ledger</Text>
                </TouchableOpacity>
              </View>
            )}

            {submitted && !apiResult && !isLoading && (
              <View style={[styles.successBanner, { backgroundColor: 'rgba(15,169,104,0.12)', borderColor: primary }]}>
                <MaterialCommunityIcons name="check-circle" size={18} color={primary} />
                <Text style={[styles.successText, { color: primary }]}>Entry added to Ledger!</Text>
              </View>
            )}
          </View>
        )}

        {/* ─── Growth Analytics Card ─── */}
        <View style={styles.analyticsWrapper}>
          <Text style={[styles.sectionLabel, { color: secondary }]}>GROWTH ANALYTICS</Text>
          <View style={[styles.analyticsCard, { backgroundColor: surface, borderColor: border }]}>
            <View style={styles.analyticsHeader}>
              <View>
                <Text style={[styles.analyticsTitle, { color: text }]}>Monthly Revenue</Text>
                <Text style={[styles.analyticsSubtitle, { color: secondary }]}>HINGLISH VOICE LEDGER</Text>
              </View>
              <View style={[styles.growthBadge, { backgroundColor: 'rgba(15,169,104,0.1)' }]}>
                <MaterialCommunityIcons name="trending-up" size={16} color={primary} />
                <Text style={[styles.growthBadgeText, { color: primary }]}>+12.5%</Text>
              </View>
            </View>

            <View style={styles.metricRow}>
              <View style={[styles.metricBox, { backgroundColor: bg, borderColor: border }]}>
                <Text style={[styles.metricLabel, { color: secondary }]}>TOTAL{"\n"}REVENUE</Text>
                <Text style={[styles.metricValue, { color: text }]}>₹42.5K</Text>
              </View>
              <View style={[styles.metricBox, { backgroundColor: bg, borderColor: border }]}>
                <Text style={[styles.metricLabel, { color: secondary }]}>NET PROFIT</Text>
                <Text style={[styles.metricValue, { color: primary }]}>₹8.2K</Text>
              </View>
            </View>

            {/* Bar chart */}
            <View style={styles.chartRow}>
              {[
                { h: 50, color: primary, label: 'Nov' },
                { h: 30, color: errorColor, label: null },
                { h: 75, color: primary, label: 'Dec' },
                { h: 25, color: errorColor, label: null },
                { h: 90, color: primary, label: 'Jan' },
                { h: 15, color: errorColor, label: null },
                { h: 60, color: primary, label: 'Feb' },
              ].map((bar, i) => (
                <View key={i} style={styles.barCol}>
                  <View style={[styles.bar, { height: bar.h, backgroundColor: bar.color, opacity: i === 4 ? 1 : 0.5 }]} />
                  {bar.label && <Text style={[styles.barLabel, { color: secondary }]}>{bar.label}</Text>}
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* ─── Smart Wallet Card ─── */}
        <View style={styles.analyticsWrapper}>
          <View style={[styles.smartWalletCard, { backgroundColor: surface, borderColor: border }]}>
            {/* Header */}
            <View style={styles.walletHeader}>
              <View style={styles.walletTitleRow}>
                <MaterialCommunityIcons name="wallet-outline" size={18} color={primary} />
                <Text style={[styles.walletTitle, { color: text }]}>SMART WALLET</Text>
              </View>
              <View style={[styles.ocenBadge, { backgroundColor: `${primary}20`, borderColor: `${primary}40` }]}>
                <Text style={[styles.ocenBadgeText, { color: primary }]}>OCEN 4.0 READY</Text>
              </View>
            </View>

            {/* Disposable Income */}
            <Text style={[styles.walletSubLabel, { color: secondary }]}>Disposable Income</Text>
            <Text style={[styles.disposableAmount, { color: text }]}>₹105</Text>

            {/* Divider */}
            <View style={[styles.walletDivider, { backgroundColor: border }]} />

            {/* Trapped Capital + Inventory Value */}
            <View style={styles.walletMetrics}>
              <View>
                <Text style={[styles.walletMetricLabel, { color: secondary }]}>TRAPPED CAPITAL</Text>
                <Text style={[styles.walletMetricValue, { color: theme?.colors?.warning || '#FF9F0A' }]}>₹175</Text>
              </View>
              <View>
                <Text style={[styles.walletMetricLabel, { color: secondary }]}>INVENTORY VALUE</Text>
                <Text style={[styles.walletMetricValue, { color: text }]}>₹5,080</Text>
              </View>
            </View>

            {/* OCEN Loan Button */}
            <TouchableOpacity style={[styles.ocenBtn, { backgroundColor: primary }]} activeOpacity={0.85}>
              <MaterialCommunityIcons name="bank-outline" size={20} color="#FFF" />
              <Text style={styles.ocenBtnText}>Instant Sachet Loan (OCEN)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Zuno Score Card ─── */}
        <View style={styles.analyticsWrapper}>
          <View style={[styles.zunoScoreCard, { backgroundColor: surface, borderColor: border }]}>
            <View style={styles.scoreHeader}>
              <View>
                <Text style={[styles.sectionLabel, { color: secondary }]}>ZUNO SCORE</Text>
                <Text style={[styles.zunoScoreValue, { color: primary }]}>742</Text>
                <Text style={[styles.zunoScoreSubtitle, { color: secondary }]}>BANK-READY IDENTITY</Text>
              </View>
              <View style={[styles.aaIntegratedBadge, { backgroundColor: `${primary}15`, borderColor: `${primary}30` }]}>
                <MaterialCommunityIcons name="shield-check-outline" size={16} color={primary} />
                <Text style={[styles.aaBadgeText, { color: primary }]}>AA{"\n"}INTEGRATED</Text>
              </View>
            </View>

            {/* Score bar */}
            <View style={[styles.scoreBarBg, { backgroundColor: border }]}>
              <View style={[styles.scoreBarFill, { backgroundColor: primary, width: '74%' }]} />
            </View>
            <View style={styles.scoreBarLabels}>
              <Text style={[styles.scoreBarLabel, { color: secondary }]}>300</Text>
              <Text style={[styles.scoreBarLabel, { color: primary }]}>742 / 900</Text>
              <Text style={[styles.scoreBarLabel, { color: secondary }]}>900</Text>
            </View>

            {/* Three pillars */}
            <View style={styles.scorePillars}>
              {[
                { label: 'CONSISTENCY', value: '92%', icon: 'check-circle-outline' },
                { label: 'VOLUME', value: '68%', icon: 'chart-bar' },
                { label: 'GROWTH', value: '+12%', icon: 'trending-up' },
              ].map((p, i) => (
                <View key={i} style={[styles.pillarBox, { backgroundColor: bg, borderColor: border }]}>
                  <MaterialCommunityIcons name={p.icon} size={18} color={primary} />
                  <Text style={[styles.pillarValue, { color: text }]}>{p.value}</Text>
                  <Text style={[styles.pillarLabel, { color: secondary }]}>{p.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 150 },

  toggleContainer: {
    flexDirection: 'row',
    alignSelf: 'center',
    borderRadius: 25,
    marginTop: 20,
    padding: 5,
    width: '88%',
    borderWidth: 1,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 13,
    alignItems: 'center',
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  toggleText: {
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 1,
  },

  // Ambient
  ambientContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  giantMicBtn: {
    width: 180,
    height: 180,
    borderRadius: 90,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
    marginBottom: 30,
  },
  tapToRecord: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 8,
  },
  tapSubtext: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Manual
  manualContainer: {
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 20,
  },
  manualCard: {
    borderRadius: 30,
    borderWidth: 2,
    padding: 22,
    marginBottom: 16,
  },
  manualCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  manualCardTitle: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  manualInput: {
    flex: 1,
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '500',
    minHeight: 80,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  hintsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  hintChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  hintText: {
    fontSize: 11,
    fontWeight: '700',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 15,
    borderWidth: 1,
    marginTop: 4,
  },
  successText: {
    fontWeight: '900',
    fontSize: 14,
  },
  resultCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginTop: 10,
    marginBottom: 5,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 12,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  resultValue: {
    fontSize: 14,
    fontWeight: '900',
  },
  addToLedgerBtn: {
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  addToLedgerBtnText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 1,
  },

  // Analytics
  analyticsWrapper: {
    paddingHorizontal: 20,
    marginTop: 15,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 15,
  },
  analyticsCard: {
    borderRadius: 30,
    padding: 24,
    borderWidth: 1,
  },
  analyticsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  analyticsTitle: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 4,
  },
  analyticsSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  growthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 4,
  },
  growthBadgeText: {
    fontSize: 13,
    fontWeight: '900',
  },
  metricRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 24,
  },
  metricBox: {
    flex: 1,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '900',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 110,
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
  },
  bar: {
    width: 22,
    borderRadius: 8,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 6,
  },

  // Smart Wallet
  smartWalletCard: {
    borderRadius: 30,
    padding: 24,
    borderWidth: 1,
    marginTop: 20,
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  walletTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletTitle: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
  ocenBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
  },
  ocenBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  walletSubLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  disposableAmount: {
    fontSize: 44,
    fontWeight: '900',
    marginBottom: 18,
  },
  walletDivider: {
    height: 1,
    marginBottom: 18,
    opacity: 0.4,
  },
  walletMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  walletMetricLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 6,
  },
  walletMetricValue: {
    fontSize: 22,
    fontWeight: '900',
  },
  ocenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    paddingVertical: 18,
    gap: 10,
  },
  ocenBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
  },

  // Zuno Score
  zunoScoreCard: {
    borderRadius: 30,
    padding: 24,
    borderWidth: 1,
    marginTop: 20,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  zunoScoreValue: {
    fontSize: 52,
    fontWeight: '900',
    marginVertical: 4,
  },
  zunoScoreSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  aaIntegratedBadge: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  aaBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 14,
  },
  scoreBarBg: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  scoreBarFill: {
    height: 8,
    borderRadius: 4,
  },
  scoreBarLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  scoreBarLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  scorePillars: {
    flexDirection: 'row',
    gap: 10,
  },
  pillarBox: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  pillarValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  pillarLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
});
