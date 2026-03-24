import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';

export const NavBar = ({ currentTab, setCurrentTab }) => (
  <View style={styles.navBar}>
    {[
      {name: 'Accueil', icon: '🏠'},
      {name: 'Recharge', icon: '📱'}
    ].map(tab => (
      <TouchableOpacity 
        key={tab.name} 
        style={styles.navItem} 
        onPress={() => setCurrentTab(tab.name)}
      >
        <Text style={[
          styles.navIcon, 
          currentTab === tab.name && styles.navIconActive
        ]}>{tab.icon}</Text>
        <Text style={[
          styles.navText, 
          currentTab === tab.name && styles.navTextActive
        ]}>{tab.name}</Text>
      </TouchableOpacity>
    ))}
  </View>
);

const styles = StyleSheet.create({
  navBar: { 
    flexDirection: 'row', 
    height: 85, 
    borderTopWidth: 1, 
    borderTopColor: COLORS.borderGray, 
    backgroundColor: COLORS.white, 
    paddingBottom: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 5
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 20, color: COLORS.textMuted, marginBottom: 4 },
  navIconActive: { color: COLORS.orange },
  navText: { fontSize: 9, color: COLORS.textMuted, fontWeight: '500' },
  navTextActive: { color: COLORS.orange, fontWeight: 'bold' },
});
