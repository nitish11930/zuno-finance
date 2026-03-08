import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/Theme';

export default function Header() {
  const { theme } = useTheme();

  return (
    <View style={[styles.headerContainer, { backgroundColor: theme.colors.background }]}>
      {/* Zuno Logo and Status */}
      <View style={styles.leftSection}>
        <View style={[styles.logoCircle, { backgroundColor: theme.colors.text, borderColor: theme.colors.border }]}>
          <Text style={[styles.logoText, { color: theme.colors.background }]}>zuno</Text>
        </View>
        <View style={styles.statusContainer}>
          <MaterialCommunityIcons name="chip" size={14} color={theme.colors.primary} />
          <Text style={[styles.statusText, { color: theme.colors.primary }]}>AGENTIC AI{"\n"}ACTIVE</Text>
        </View>
      </View>

      {/* System Arch Button */}
      <TouchableOpacity style={[styles.archButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}>
        <MaterialCommunityIcons name="family-tree" size={20} color={theme.colors.textSecondary} />
        <Text style={[styles.archText, { color: theme.colors.text }]}>SYSTEM{"\n"}ARCH</Text>
      </TouchableOpacity>

      {/* Profile Icon */}
      <TouchableOpacity style={[styles.profileCircle, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1 }]}>
        <MaterialCommunityIcons name="account-outline" size={24} color={theme.colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  logoText: {
    fontWeight: '900',
    fontSize: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
    marginLeft: 6,
    lineHeight: 12,
  },
  archButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 25,
    gap: 8,
  },
  archText: {
    fontSize: 10,
    fontWeight: '900',
    lineHeight: 12,
    textAlign: 'center',
  },
  profileCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  }
});

