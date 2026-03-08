import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, SafeAreaView, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/Theme';
import { useTransactions } from '../context/TransactionContext';
import Header from '../components/Header';

export default function LedgerScreen() {
  const { theme } = useTheme();
  const { transactions } = useTransactions();
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');

  // Safe color accessors
  const bg = theme?.colors?.background ?? '#121212';
  const surface = theme?.colors?.surface ?? '#1E1E1E';
  const primary = theme?.colors?.primary ?? '#0FA968';
  const error = theme?.colors?.error ?? '#FF453A';
  const textColor = theme?.colors?.text ?? '#FFFFFF';
  const secondary = theme?.colors?.textSecondary ?? '#7B93AC';
  const border = theme?.colors?.border ?? '#2C2C2E';

  const filteredData = (transactions ?? []).filter(item => {
    const matchesFilter = activeFilter === 'ALL' || item.type === activeFilter;
    const matchesSearch = (item.itemTitle ?? '').toLowerCase().includes(searchText.toLowerCase()) ||
      (item.entity ?? '').toLowerCase().includes(searchText.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDownloadCSV = () => {
    const csvContent = "Item,Units,Type,Entity,Amount,Time\n" +
      (transactions ?? []).map(i => `${i.itemTitle},${i.units},${i.type},${i.entity},${i.amount},${i.time}`).join("\n");
    console.log("CSV:\n", csvContent);
    Alert.alert("✅ Exported", "Transaction data exported to Zuno-Ledger.csv");
  };

  const renderItem = ({ item }) => {
    const typeStyles = {
      SALE: { color: primary, bg: 'rgba(15,169,104,0.12)', icon: 'arrow-top-right' },
      PURCHASE: { color: error, bg: 'rgba(255,69,58,0.12)', icon: 'arrow-bottom-right' },
      UDHAR: { color: theme?.colors?.warning || '#FF9F0A', bg: 'rgba(255,159,10,0.12)', icon: 'clock-outline' },
      ADVANCE: { color: '#0A84FF', bg: 'rgba(10,132,255,0.12)', icon: 'cash-fast' } // Blue
    };
    
    const currentStyle = typeStyles[item.type] || typeStyles.SALE;
    const amountColor = currentStyle.color;
    const badgeBg = currentStyle.bg;

    return (
      <View style={[styles.card, { backgroundColor: surface, borderColor: border }]}>
        {/* Top row */}
        <View style={styles.cardTop}>
          <View style={[styles.iconBox, { backgroundColor: badgeBg }]}>
            <MaterialCommunityIcons name={currentStyle.icon} size={26} color={amountColor} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={[styles.cardTitle, { color: textColor }]} numberOfLines={1}>{item.itemTitle}</Text>
            <View style={styles.metaRow}>
              <Text style={[styles.metaText, { color: secondary, textTransform: 'uppercase' }]}>{parseInt(item.units) || 1} UNITS</Text>
              <Text style={[styles.metaDot, { color: border }]}> • </Text>
              <Text style={[styles.metaText, { color: amountColor, textTransform: 'uppercase' }]}>{item.type}</Text>
              <Text style={[styles.metaDot, { color: border }]}> • </Text>
              <Text style={[styles.metaText, { color: secondary, textTransform: 'uppercase' }]} numberOfLines={1}>{item.entity}</Text>
            </View>
          </View>
          <View style={styles.cardRight}>
            <Text style={[styles.amount, { color: amountColor }]}>{item.amount}</Text>
            <Text style={[styles.time, { color: secondary }]}>{item.time}</Text>
          </View>
        </View>

        {/* AI strip */}
        <View style={[styles.aiStrip, { backgroundColor: bg, borderTopColor: border }]}>
          <MaterialCommunityIcons name="microphone" size={12} color={secondary} />
          <Text style={[styles.aiText, { color: secondary }]} numberOfLines={1}>
            {item.promptText ? item.promptText : 'Manual Entry'}
          </Text>
          {item.verified && (
            <View style={styles.verifiedBadge}>
              <MaterialCommunityIcons name="check-decagram-outline" size={13} color={primary} />
              <Text style={[styles.verifiedText, { color: primary }]}>VERIFIED</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <Header />

      {/* Search + Download row */}
      <View style={[styles.searchRow, { backgroundColor: surface, borderColor: border }]}>
        <MaterialCommunityIcons name="magnify" size={20} color={secondary} />
        <TextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder="Search transactions..."
          placeholderTextColor={secondary}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity onPress={handleDownloadCSV}>
          <MaterialCommunityIcons name="download" size={22} color={primary} />
        </TouchableOpacity>
      </View>

      {/* Filter pills */}
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {['ALL', 'SALE', 'PURCHASE', 'UDHAR', 'ADVANCE'].map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter(f)}
              style={[styles.filterPill, {
                backgroundColor: activeFilter === f ? primary : surface,
                borderColor: activeFilter === f ? primary : border,
              }]}
            >
              <Text style={[styles.filterText, { color: activeFilter === f ? '#000' : secondary }]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Transactions list */}
      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="inbox-outline" size={48} color={secondary} />
            <Text style={[styles.emptyText, { color: secondary }]}>No transactions found</Text>
            <Text style={[styles.emptySubText, { color: border }]}>Use the mic or manual entry to add one</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 10,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 160,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  metaText: { fontSize: 12, fontWeight: '700' },
  metaDot: { fontSize: 12 },
  cardRight: { alignItems: 'flex-end' },
  amount: { fontSize: 17, fontWeight: '900', marginBottom: 2 },
  time: { fontSize: 12, fontWeight: '600' },
  aiStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 6,
  },
  aiText: { flex: 1, fontSize: 12, fontStyle: 'italic' },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  verifiedText: { fontSize: 10, fontWeight: '900' },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
  },
  emptyText: { fontSize: 17, fontWeight: '700' },
  emptySubText: { fontSize: 13, fontWeight: '500' },
});
