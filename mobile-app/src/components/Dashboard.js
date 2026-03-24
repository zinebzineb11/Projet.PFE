import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS } from '../constants/theme';

export const Dashboard = ({ userData, setCurrentTab, user }) => (
  <ScrollView style={styles.dashboardContainer} showsVerticalScrollIndicator={false}>
    <View style={styles.welcomeSection}>
      <Text style={styles.welcomeText}>Bonjour, {user?.name?.split(' ')[0] || 'Client'}</Text>
      <Text style={styles.welcomeSub}>Bienvenue dans votre espace Orange</Text>
    </View>
    
    <View style={styles.statsRow}>
      <View style={styles.statBox}>
        <View style={styles.statIconCircle}><Text style={styles.statIcon}>🌐</Text></View>
        <View>
          <Text style={styles.statLabel}>Internet</Text>
          <Text style={styles.statValue}>{userData.internet}</Text>
        </View>
      </View>
      
      <View style={styles.statBox}>
        <View style={styles.statIconCircle}><Text style={styles.statIcon}>📱</Text></View>
        <View>
          <Text style={styles.statLabel}>Ma Ligne</Text>
          <Text style={styles.statValue}>{userData.num}</Text>
        </View>
      </View>
    </View>

    <Text style={styles.sectionTitle}>Mes Services Orange</Text>
    <View style={styles.servicesGrid}>
      {[
        {n: 'Recharge', i: '⚡', active: true},
        {n: 'Facture', i: '', d: 'Internet & Fixe', active: true},
        {n: 'Transfert', i: '', d: 'Orange Money', active: false}
      ].map((item, i) => (
        <TouchableOpacity 
          key={i} 
          style={styles.serviceCard}
          onPress={() => {
            if (item.n === 'Recharge') setCurrentTab('Recharge');
            if (item.n === 'Facture') setCurrentTab('Facture');
          }}
          disabled={!item.active && item.n !== 'Recharge' && item.n !== 'Facture'}
        >
          <View style={styles.serviceIconContainer}>
             {item.i ? <Text style={styles.serviceIcon}>{item.i}</Text> : null}
          </View>
          <View style={styles.serviceContent}>
            <Text style={styles.serviceName}>{item.n}</Text>
            <Text style={styles.serviceDesc}>{item.d}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      ))}
    </View>
  </ScrollView>
);

const styles = StyleSheet.create({
  dashboardContainer: { flex: 1, padding: 20, backgroundColor: COLORS.white },
  welcomeSection: { marginBottom: 30, marginTop: 10 },
  welcomeText: { fontSize: 28, fontWeight: '900', color: COLORS.black, letterSpacing: -0.5 },
  welcomeSub: { fontSize: 16, color: COLORS.darkGray, marginTop: 5 },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 35 },
  statBox: { 
    backgroundColor: COLORS.gray, width: '48%', padding: 18, borderRadius: 15, 
    flexDirection: 'row', alignItems: 'center'
  },
  statIconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  statIcon: { fontSize: 18 },
  statLabel: { fontSize: 11, color: COLORS.darkGray, textTransform: 'uppercase', fontWeight: 'bold' },
  statValue: { fontSize: 15, fontWeight: 'bold', color: COLORS.black },
  
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.black, marginBottom: 20 },
  servicesGrid: { marginBottom: 30 },
  serviceCard: { 
    backgroundColor: COLORS.white, padding: 20, borderRadius: 15, 
    flexDirection: 'row', alignItems: 'center', marginBottom: 15,
    borderWidth: 1, borderColor: COLORS.borderGray
  },
  serviceIconContainer: { width: 54, height: 54, borderRadius: 12, backgroundColor: COLORS.lightGray, justifyContent: 'center', alignItems: 'center', marginRight: 18 },
  serviceIcon: { fontSize: 26 },
  serviceContent: { flex: 1 },
  serviceName: { fontSize: 18, fontWeight: 'bold', color: COLORS.black },
  serviceDesc: { fontSize: 13, color: COLORS.textMuted, marginTop: 3 },
  chevron: { fontSize: 28, color: COLORS.borderGray },
});
