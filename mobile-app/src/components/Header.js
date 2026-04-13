import React from 'react';
import { StyleSheet, Text, View, Platform, StatusBar } from 'react-native';
import { COLORS } from '../constants/theme';
import { TouchableOpacity } from 'react-native';

export const Header = ({ currentTab, user, onLogout }) => {

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        <View style={styles.headerLeft}>
          <View style={styles.headerTop}>
            <Text style={styles.headerBrand}>Max it</Text>
            <View style={styles.orangeDot} />
          </View>
          <Text style={styles.headerLocation}>Orange Maroc • {currentTab}</Text>
        </View>

        {user && (
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.avatarCircle} onPress={onLogout}>
              <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { 
    backgroundColor: COLORS.black, 
    paddingHorizontal: 20, 
    paddingBottom: 15, 
    paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 0) + 15 
  },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: {},
  headerTop: { flexDirection: 'row', alignItems: 'center' },
  headerBrand: { color: COLORS.white, fontSize: 24, fontWeight: '900' },
  orangeDot: { width: 8, height: 8, backgroundColor: COLORS.orange, borderRadius: 4, marginLeft: 4, marginTop: 10 },
  headerLocation: { color: COLORS.darkGray, fontSize: 12, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  avatarCircle: { 
    width: 40, height: 40, borderRadius: 20, 
    backgroundColor: COLORS.orange, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)'
  },
  avatarText: { color: COLORS.white, fontWeight: 'bold', fontSize: 14 }
});
