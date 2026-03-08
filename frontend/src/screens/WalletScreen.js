import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, FlatList, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/Theme';
import Header from '../components/Header';

const INVENTORY_DATA = [
  { id: '1', name: 'Doodh (Milk)', stock: 5, min: 10, price: '₹22', unit: 'packet' },
  { id: '2', name: 'Chai Patti (Tea)', stock: 24, min: 5, price: '₹140', unit: 'pack' },
  { id: '3', name: 'Atta (Flour)', stock: 2, min: 15, price: '₹350', unit: 'kg' },
  { id: '4', name: 'Chini (Sugar)', stock: 50, min: 10, price: '₹44', unit: 'kg' },
  { id: '5', name: 'Tel (Oil)', stock: 3, min: 8, price: '₹130', unit: 'bottle' },
  { id: '6', name: 'Namak (Salt)', stock: 18, min: 5, price: '₹20', unit: 'pack' },
];

export default function WalletScreen() {
  const { theme } = useTheme();

  // Safe color accessors
  const bg = theme?.colors?.background ?? '#121212';
  const surface = theme?.colors?.surface ?? '#1E1E1E';
  const primary = theme?.colors?.primary ?? '#0FA968';
  const error = theme?.colors?.error ?? '#FF453A';
  const warning = theme?.colors?.warning ?? '#FF9F0A';
  const textColor = theme?.colors?.text ?? '#FFFFFF';
  const secondary = theme?.colors?.textSecondary ?? '#7B93AC';
  const border = theme?.colors?.border ?? '#2C2C2E';

  const lowStockItems = INVENTORY_DATA.filter(i => i.stock < i.min);

  const renderItem = ({ item }) => {
    const isLow = item.stock < item.min;
    const percentage = Math.min((item.stock / item.min) * 100, 100);

    return (
      <View style={[styles.itemCard, { backgroundColor: surface, borderColor: isLow ? error : border }]}>
        <View style={styles.itemRow}>
          <View style={[styles.itemIcon, { backgroundColor: isLow ? 'rgba(255,69,58,0.12)' : 'rgba(15,169,104,0.12)' }]}>
            <MaterialCommunityIcons
              name={isLow ? 'alert-circle-outline' : 'package-variant'}
              size={22}
              color={isLow ? error : primary}
            />
          </View>
          <View style={styles.itemInfo}>
            <Text style={[styles.itemName, { color: textColor }]}>{item.name}</Text>
            <Text style={[styles.itemSub, { color: secondary }]}>{item.price} / {item.unit}</Text>
            {/* Stock bar */}
            <View style={[styles.barBg, { backgroundColor: border }]}>
              <View style={[styles.barFill, { width: `${percentage}%`, backgroundColor: isLow ? error : primary }]} />
            </View>
          </View>
          <View style={styles.stockBadge}>
            <Text style={[styles.stockNum, { color: isLow ? error : primary }]}>{item.stock}</Text>
            <Text style={[styles.stockLabel, { color: secondary }]}>/{item.min}</Text>
          </View>
        </View>
        {isLow && (
          <View style={[styles.alertStrip, { backgroundColor: 'rgba(255,69,58,0.08)', borderTopColor: border }]}>
            <MaterialCommunityIcons name="alert" size={12} color={warning} />
            <Text style={[styles.alertText, { color: warning }]}>LOW STOCK — Reorder {item.min - item.stock} {item.unit}s</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Summary cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: surface, borderColor: border }]}>
            <MaterialCommunityIcons name="package-variant-closed" size={22} color={primary} />
            <Text style={[styles.summaryNum, { color: textColor }]}>{INVENTORY_DATA.length}</Text>
            <Text style={[styles.summaryLabel, { color: secondary }]}>TOTAL{'\n'}ITEMS</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: surface, borderColor: error }]}>
            <MaterialCommunityIcons name="alert-circle-outline" size={22} color={error} />
            <Text style={[styles.summaryNum, { color: error }]}>{lowStockItems.length}</Text>
            <Text style={[styles.summaryLabel, { color: secondary }]}>LOW{'\n'}STOCK</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: surface, borderColor: border }]}>
            <MaterialCommunityIcons name="currency-inr" size={22} color={primary} />
            <Text style={[styles.summaryNum, { color: textColor }]}>₹5K</Text>
            <Text style={[styles.summaryLabel, { color: secondary }]}>STOCK{'\n'}VALUE</Text>
          </View>
        </View>

        {/* Low stock banner */}
        {lowStockItems.length > 0 && (
          <TouchableOpacity
            style={[styles.reorderBanner, { backgroundColor: 'rgba(255,69,58,0.08)', borderColor: error }]}
            onPress={() => Alert.alert('Reorder Required', `${lowStockItems.map(i => i.name).join(', ')} need restocking.`)}
          >
            <MaterialCommunityIcons name="truck-delivery-outline" size={18} color={error} />
            <Text style={[styles.reorderText, { color: error }]}>
              {lowStockItems.length} items need reorder — Tap to view
            </Text>
            <MaterialCommunityIcons name="chevron-right" size={18} color={error} />
          </TouchableOpacity>
        )}

        {/* Inventory list */}
        <Text style={[styles.sectionLabel, { color: secondary }]}>INVENTORY</Text>
        {INVENTORY_DATA.map(item => (
          <View key={item.id}>
            {renderItem({ item })}
          </View>
        ))}

        {/* Add item button */}
        <TouchableOpacity
          style={[styles.addBtn, { borderColor: primary }]}
          onPress={() => Alert.alert('Add Item', 'Connect to your backend to add inventory items.')}
        >
          <MaterialCommunityIcons name="plus-circle-outline" size={20} color={primary} />
          <Text style={[styles.addBtnText, { color: primary }]}>ADD NEW ITEM</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 160 },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  summaryNum: { fontSize: 22, fontWeight: '900' },
  summaryLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5, textAlign: 'center' },
  reorderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    gap: 8,
  },
  reorderText: { flex: 1, fontSize: 13, fontWeight: '700' },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 12,
  },
  itemCard: {
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: { flex: 1, gap: 4 },
  itemName: { fontSize: 15, fontWeight: '700' },
  itemSub: { fontSize: 12, fontWeight: '500' },
  barBg: { height: 4, borderRadius: 2, marginTop: 4 },
  barFill: { height: 4, borderRadius: 2 },
  stockBadge: { alignItems: 'center', flexDirection: 'row' },
  stockNum: { fontSize: 20, fontWeight: '900' },
  stockLabel: { fontSize: 14, fontWeight: '700' },
  alertStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderTopWidth: 1,
    gap: 6,
  },
  alertText: { fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingVertical: 16,
    marginTop: 6,
    gap: 8,
  },
  addBtnText: { fontSize: 14, fontWeight: '900', letterSpacing: 1 },
});
