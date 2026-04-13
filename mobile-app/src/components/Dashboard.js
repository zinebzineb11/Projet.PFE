import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { COLORS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const ORANGE_COLOR = '#FF7900';

export const Dashboard = ({ userData, setCurrentTab, user }) => (
  <View style={styles.container}>
    {/* Black Header Area */}
    <View style={styles.headerBlack}>
      <View style={styles.headerContent}>
        <Text style={styles.greeting}>Bonjour,</Text>
        <Text style={styles.userName}>{user?.name || 'Client Orange'}</Text>
      </View>
    </View>

    <ScrollView 
      style={styles.scrollArea}  
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Floating Balance Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statHeader}>
             <Ionicons name="globe-outline" size={20} color={ORANGE_COLOR} />
             <Text style={styles.statLabel}>INTERNET</Text>
          </View>
          <Text style={styles.statValue}>{userData.internet}</Text>
          <View style={styles.progressBar}><View style={[styles.progressInner, { width: '65%' }]} /></View>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statHeader}>
             <Ionicons name="call-outline" size={20} color={ORANGE_COLOR} />
             <Text style={styles.statLabel}>SOLDE LIVE</Text>
          </View>
          <Text style={styles.statValue}>{userData.solde} DH</Text>
          <Text style={styles.statSubText}>Valable 30j</Text>
        </View>
      </View>

      <View style={styles.mainContent}>
        <Text style={styles.sectionTitle}>Mes Services Orange</Text>
        
        <View style={styles.servicesGrid}>
          {[
            {n: 'Recharge', i: 'flash', d: 'Recharger mon crédit', color: ORANGE_COLOR},
            {n: 'Facture', i: 'document-text', d: 'Payer Internet/Fixe', color: '#000'},
            {n: 'Transfert', i: 'swap-horizontal', d: 'Orange Money (Bientôt)', color: '#999'},
            {n: 'Assistance', i: 'chatbubble-ellipses', d: 'Aide & Djingo', color: '#000'}
          ].map((item, i) => (
            <TouchableOpacity 
              key={i} 
              style={styles.serviceRow}
              onPress={() => {
                if (item.n === 'Recharge') setCurrentTab('Recharge');
                if (item.n === 'Facture') setCurrentTab('Facture');
              }}
            >
              <View style={[styles.iconBox, { backgroundColor: item.color === ORANGE_COLOR ? '#FFF3E0' : '#F5F5F5' }]}>
                <Ionicons name={item.i} size={24} color={item.color} />
              </View>
              <View style={styles.serviceText}>
                <Text style={styles.serviceName}>{item.n}</Text>
                <Text style={styles.serviceDesc}>{item.d}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CCC" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Promo Banner Placeholder */}
        <View style={styles.promoBanner}>
           <Text style={styles.promoTitle}>Pass *6</Text>
           <Text style={styles.promoDesc}>Profitez de vos réseaux sociaux préférés avec les nouveaux Pass Orange !</Text>
           <TouchableOpacity style={styles.promoBtn}>
             <Text style={styles.promoBtnText}>Découvrir</Text>
           </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  headerBlack: {
    backgroundColor: 'black',
    height: 160,
    paddingHorizontal: 25,
    paddingTop: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: { marginTop: 10 },
  greeting: { fontSize: 16, color: '#AAA', fontWeight: '500' },
  userName: { fontSize: 28, color: 'white', fontWeight: 'bold', marginTop: 5 },
  
  scrollArea: { flex: 1, marginTop: -40 },
  
  statsContainer: { 
    flexDirection: 'row', 
    paddingHorizontal: 20, 
    justifyContent: 'space-between',
    marginBottom: 25
  },
  statCard: { 
    backgroundColor: 'white', 
    width: (width - 55) / 2, 
    padding: 15, 
    borderRadius: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  statHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  statLabel: { fontSize: 10, fontWeight: 'bold', color: '#666', letterSpacing: 0.5 },
  statValue: { fontSize: 20, fontWeight: '900', color: 'black' },
  statSubText: { fontSize: 11, color: '#999', marginTop: 5 },
  progressBar: { height: 4, backgroundColor: '#EEE', borderRadius: 2, marginTop: 12, overflow: 'hidden' },
  progressInner: { height: '100%', backgroundColor: ORANGE_COLOR },

  mainContent: { paddingHorizontal: 25 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: 'black', marginBottom: 20 },
  
  servicesGrid: { backgroundColor: 'white', borderRadius: 25, padding: 10, marginBottom: 25 },
  serviceRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F0'
  },
  iconBox: { width: 45, height: 45, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  serviceText: { flex: 1, marginLeft: 15 },
  serviceName: { fontSize: 16, fontWeight: 'bold', color: 'black' },
  serviceDesc: { fontSize: 12, color: '#999', marginTop: 2 },
  
  promoBanner: { 
    backgroundColor: '#FFCC00', 
    padding: 20, 
    borderRadius: 25,
    marginBottom: 20
  },
  promoTitle: { fontSize: 22, fontWeight: '900', color: 'black' },
  promoDesc: { fontSize: 14, color: '#333', marginTop: 8, lineHeight: 20, opacity: 0.8 },
  promoBtn: { 
    backgroundColor: 'black', 
    paddingVertical: 10, 
    paddingHorizontal: 20, 
    borderRadius: 15, 
    alignSelf: 'flex-start',
    marginTop: 15
  },
  promoBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14 }
});
