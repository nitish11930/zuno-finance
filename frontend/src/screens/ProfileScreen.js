import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/Theme';
import Header from '../components/Header';

export default function ProfileScreen() {
  const { theme, themeMode, setThemeMode } = useTheme();

  // Safe color accessors
  const bg = theme?.colors?.background ?? '#121212';
  const surface = theme?.colors?.surface ?? '#1E1E1E';
  const primary = theme?.colors?.primary ?? '#0FA968';
  const textColor = theme?.colors?.text ?? '#FFFFFF';
  const secondary = theme?.colors?.textSecondary ?? '#7B93AC';
  const border = theme?.colors?.border ?? '#2C2C2E';

  const INTEGRATIONS = [
    { name: 'Account Aggregator (AA)', icon: 'family-tree', status: 'ACTIVE' },
    { name: 'OCEN 4.0 Protocol', icon: 'credit-card-outline', status: 'ACTIVE' },
    { name: 'ONDC Network', icon: 'swap-horizontal', status: 'PENDING' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Profile header */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatarBox, { backgroundColor: surface, borderColor: border }]}>
            <MaterialCommunityIcons name="account" size={70} color={secondary} />
          </View>
          <Text style={[styles.userName, { color: textColor }]}>Kirana Store Owner</Text>
          <View style={[styles.verifiedBadge, { backgroundColor: 'rgba(15,169,104,0.1)', borderColor: `${primary}40` }]}>
            <MaterialCommunityIcons name="check-decagram" size={14} color={primary} />
            <Text style={[styles.verifiedText, { color: primary }]}>DPI IDENTITY VERIFIED</Text>
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            { label: 'MEMBER\nSINCE', value: 'Feb\n2024' },
            { label: 'LOCATION', value: 'Indore,\nMP' },
            { label: 'ZUNO\nSCORE', value: '742' },
          ].map((s, i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: surface, borderColor: border }]}>
              <Text style={[styles.statLabel, { color: secondary }]}>{s.label}</Text>
              <Text style={[styles.statValue, { color: textColor }]}>{s.value}</Text>
            </View>
          ))}
        </View>

        {/* Theme Section */}
        <Text style={[styles.sectionLabel, { color: secondary }]}>DISPLAY THEME</Text>
        <View style={[styles.themeCard, { backgroundColor: surface, borderColor: border }]}>
          <View style={styles.themeRow}>
            <View style={[styles.themeIconBox, { backgroundColor: bg }]}>
              <MaterialCommunityIcons name="palette" size={22} color={secondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.themeTitle, { color: textColor }]}>Display Theme</Text>
              <Text style={[styles.themeSubtitle, { color: secondary }]}>SYNC WITH ENVIRONMENT</Text>
            </View>
          </View>
          <View style={[styles.togglePill, { backgroundColor: bg }]}>
            {[
              { key: 'light', label: '☀ LIGHT' },
              { key: 'dark', label: '🌙 DARK' },
              { key: 'ultraDark', label: '⬛ OLED' },
            ].map(t => (
              <TouchableOpacity key={t.key} onPress={() => setThemeMode(t.key)}>
                <View style={[styles.toggleBtn, themeMode === t.key && { backgroundColor: primary }]}>
                  <Text style={[styles.toggleText, { color: themeMode === t.key ? '#000' : secondary }]}>
                    {t.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bank-Ready Certification */}
        <Text style={[styles.sectionLabel, { color: secondary }]}>BANK-READY CERTIFICATION</Text>
        <View style={[styles.certCard, { backgroundColor: surface, borderColor: border }]}>
          <View style={styles.certHeader}>
            <View style={[styles.certIconBox, { backgroundColor: 'rgba(15,169,104,0.08)' }]}>
              <MaterialCommunityIcons name="shield-check" size={26} color={primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.certTitle, { color: textColor }]}>Zuno Credit Certificate</Text>
              <Text style={[styles.certSub, { color: secondary }]}>VALID FOR 6 MONTHS • OCEN 4.0</Text>
            </View>
          </View>
          <Text style={[styles.certDesc, { color: secondary }]}>
            This certificate acts as a verified proxy for Income Tax Returns (ITR), aggregating your ambient voice ledger into a bank-ready audit trail.
          </Text>
          <TouchableOpacity
            style={[styles.downloadBtn, { backgroundColor: textColor }]}
            onPress={() => Alert.alert('Download', 'Connect to backend to download certified PDF.')}
          >
            <MaterialCommunityIcons name="file-pdf-box" size={20} color={bg} />
            <Text style={[styles.downloadText, { color: bg }]}>Download Certified PDF</Text>
          </TouchableOpacity>
        </View>

        {/* DPI Integrations */}
        <Text style={[styles.sectionLabel, { color: secondary }]}>DPI INTEGRATIONS</Text>
        {INTEGRATIONS.map((item, i) => (
          <View key={i} style={[styles.integrationRow, { backgroundColor: surface, borderColor: border }]}>
            <View style={[styles.integrationIcon, { backgroundColor: bg }]}>
              <MaterialCommunityIcons name={item.icon} size={20} color={secondary} />
            </View>
            <Text style={[styles.integrationName, { color: textColor }]}>{item.name}</Text>
            <View style={[styles.statusBadge, {
              backgroundColor: item.status === 'ACTIVE' ? 'rgba(15,169,104,0.1)' : 'rgba(255,159,10,0.1)',
            }]}>
              <Text style={[styles.statusText, {
                color: item.status === 'ACTIVE' ? primary : (theme?.colors?.warning ?? '#FF9F0A'),
              }]}>{item.status}</Text>
            </View>
          </View>
        ))}

        {/* Sign out button */}
        <TouchableOpacity
          style={[styles.signOutBtn, { borderColor: border }]}
          onPress={() => Alert.alert('Sign Out', 'Are you sure you want to sign out?')}
        >
          <MaterialCommunityIcons name="logout" size={18} color={secondary} />
          <Text style={[styles.signOutText, { color: secondary }]}>Sign Out</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 160 },

  profileHeader: { alignItems: 'center', marginTop: 20, marginBottom: 24, gap: 10 },
  avatarBox: {
    width: 120, height: 120, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  userName: { fontSize: 26, fontWeight: '900' },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1,
  },
  verifiedText: { fontSize: 11, fontWeight: '900', letterSpacing: 1 },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: {
    flex: 1, borderRadius: 18, borderWidth: 1,
    padding: 14, alignItems: 'center', gap: 6,
  },
  statLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, textAlign: 'center' },
  statValue: { fontSize: 16, fontWeight: '900', textAlign: 'center' },

  sectionLabel: {
    fontSize: 11, fontWeight: '900', letterSpacing: 2, marginBottom: 12,
  },

  themeCard: {
    borderRadius: 24, borderWidth: 1, padding: 18, marginBottom: 24, gap: 14,
  },
  themeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  themeIconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  themeTitle: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  themeSubtitle: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  togglePill: { flexDirection: 'row', borderRadius: 16, padding: 4, gap: 2 },
  toggleBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12 },
  toggleText: { fontSize: 10, fontWeight: '900' },

  certCard: { borderRadius: 24, borderWidth: 1, padding: 20, marginBottom: 24, gap: 14 },
  certHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  certIconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  certTitle: { fontSize: 17, fontWeight: '900', marginBottom: 3 },
  certSub: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  certDesc: { fontSize: 13, lineHeight: 20, fontWeight: '400' },
  downloadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: 20, paddingVertical: 14, gap: 8,
  },
  downloadText: { fontSize: 15, fontWeight: '900' },

  integrationRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 18, borderWidth: 1, padding: 14, marginBottom: 10,
  },
  integrationIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  integrationName: { flex: 1, fontSize: 15, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: '900' },

  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderWidth: 1, borderRadius: 20, paddingVertical: 14, marginTop: 10,
  },
  signOutText: { fontSize: 14, fontWeight: '700' },
});
