import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, 
  ActivityIndicator, ScrollView, Image 
} from 'react-native';
import { COLORS } from '../constants/theme';

export const TransactionForm = ({ 
  currentTab, userData, setUserData, handleTransaction, isProcessing 
}) => {
  // Sub-steps: 1 (Identification), 2 (Catalog), 3 (Selection/Details), 4 (Payment)
  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isPaymentSelected, setIsPaymentSelected] = useState(false);

  const isFacture = currentTab === 'Facture';

  // Data mapping for Catalog
  const categories = [
    { 
      id: 'internet', 
      title: 'Pass Internet', 
      label: 'Pass Internet sur mobile', 
      icon: '📶',
      offers: [
        { id: '10dh_int', price: '10 DH', desc: '1 Go d\'internet', validity: '3 jours', pass: '*3' },
        { id: '20dh_int', price: '20 DH', desc: '2 Go d\'internet', validity: '7 jours', pass: '*3' },
        { id: '50dh_int', price: '50 DH', desc: '5 Go d\'internet', validity: '30 jours', pass: '*3' },
      ]
    },
    { 
      id: 'international', 
      title: 'Pass international', 
      label: 'Pass Appels vers l\'international', 
      icon: '🌍',
      offers: [
        { id: '20dh_intn', price: '20 DH', desc: '20 min d\'appels', validity: '7 jours', pass: '*4' },
        { id: '50dh_intn', price: '50 DH', desc: '50 min d\'appels', validity: '14 jours', pass: '*4' },
      ]
    },
    { 
      id: 'social', 
      title: 'Pass Réseaux sociaux', 
      label: 'Pass Réseaux Sociaux', 
      icon: '📱',
      offers: [
        { id: '10dh_tiktok', title: 'Pass TikTok', price: '10 DH', desc: '2,5 Go d\'internet', validity: '7 jours sur TikTok', pass: '*6' },
        { id: '20dh_tiktok', title: 'Pass TikTok', price: '20 DH', desc: '5 Go d\'internet', validity: '15 jours sur TikTok', pass: '*6' },
      ]
    }
  ];

  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);

  const selectCategory = (cat) => {
    setSelectedCategory(cat);
    setStep(3);
  };

  const selectOffer = (offer) => {
    setUserData(prev => ({
      ...prev,
      montant: offer.price.replace(' DH', ''),
      pass: offer.pass
    }));
    setStep(4);
  };

  // --- RENDERS ---

  // STEP 1: IDENTIFICATION
  const renderIdentification = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} <Text style={{fontWeight: '900'}}>{isFacture ? 'Payer ma facture' : 'Recharger ma ligne'}</Text></Text>
      <Text style={styles.mainTitle}>{isFacture ? 'Payer ma facture' : 'Recharger ma ligne'}</Text>
      
      <View style={styles.divider} />

      <Text style={styles.sectionTitle}>Saisissez vos informations</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{isFacture ? 'Numéro de ligne Internet / Fixe' : 'Numéro à recharger'}</Text>
        <TextInput 
          style={styles.textInput}
          value={userData.num}
          onChangeText={(t) => setUserData(prev => ({...prev, num: t}))}
          placeholder={isFacture ? '0522XXXXXX' : '06XXXXXXXX'}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Saisissez les caractères affichés</Text>
        <View style={styles.captchaContainer}>
          <TextInput style={[styles.textInput, {flex: 1, marginRight: 10}]} placeholder="" />
          <View style={styles.captchaBox}>
             <Text style={styles.captchaText}>7629</Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn}>
             <Text style={{fontSize: 20}}>🔄</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.checkboxContainer} 
        onPress={() => setAcceptedTerms(!acceptedTerms)}
        activeOpacity={0.7}
      >
        <View style={[styles.checkboxPlaceholder, acceptedTerms && styles.checkboxChecked]}>
          {acceptedTerms && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={styles.checkboxText}>
          J'ai lu et j'accepte les <Text style={styles.linkText}>conditions générales de vente.</Text>
        </Text>
      </TouchableOpacity>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.outlineBtn} onPress={() => setStep(1)}>
          <Text style={styles.outlineBtnText}>Annuler</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.solidBtn, 
            (!userData.num || !acceptedTerms) ? styles.disabledBtn : styles.activeConfirmBtn
          ]} 
          onPress={handleNext}
          disabled={!userData.num || !acceptedTerms}
        >
          <Text style={[styles.solidBtnText, acceptedTerms && styles.activeConfirmBtnText]}>Confirmer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // STEP 2: CATALOG
  const renderCatalog = () => {
    if (isFacture) {
      return (
        <View style={styles.content}>
          <Text style={styles.breadcrumb}>Accueil {'>'} Consultation</Text>
          <Text style={styles.mainTitle}>Mes Factures</Text>
          <View style={styles.divider} />
          <View style={styles.offerBox}>
            <View style={styles.offerLeft}>
              <Text style={styles.offerPrice}>149</Text>
              <Text style={styles.offerTtc}>DH</Text>
            </View>
            <View style={styles.offerRight}>
              <Text style={styles.offerDesc}>Facture Internet ADSL / Fibre</Text>
              <Text style={styles.offerValidity}>Mois de Mars 2024</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={[styles.primaryBtn, {width: '100%', marginTop: 20}]} 
            onPress={() => {
              setUserData(prev => ({...prev, montant: "149"}));
              setStep(4);
            }}
          >
            <Text style={styles.solidBtnText}>Payer cette facture</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.content}>
        <Text style={styles.breadcrumb}>Accueil {'>'} Choix du pass</Text>
        <Text style={styles.mainTitle}>Acheter un PASS</Text>
        
        <View style={styles.divider} />
        
        <Text style={styles.sectionTitle}>Choisissez ce dont vous avez besoin</Text>

        <ScrollView horizontal={false} showsVerticalScrollIndicator={false}>
          <View style={styles.grid}>
            {categories.map((cat) => (
              <View key={cat.id} style={styles.catCard}>
                <Text style={styles.catTitle}>{cat.title}</Text>
                <View style={styles.catIllustration}>
                  <View style={styles.catYellowStrip} />
                  <View style={styles.catIconCircle}>
                     <Text style={{fontSize: 24}}>{cat.icon}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.discoverBtn} onPress={() => selectCategory(cat)}>
                  <Text style={styles.discoverBtnText}>Découvrir</Text>
                </TouchableOpacity>
                <Text style={styles.catLabel}>{cat.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  };

  // STEP 3: PASS DETAILS
  const renderPassDetails = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} Choix du montant</Text>
      <Text style={styles.mainTitle}>Acheter un PASS</Text>
      
      <View style={styles.divider} />
      
      <Text style={[styles.sectionTitle, {marginBottom: 5}]}>{selectedCategory?.offers[0].title || selectedCategory?.title}</Text>
      <Text style={styles.subText}>Créez, partagez et liker vos contenus préférés en toute liberté !</Text>

      <View style={styles.offersGrid}>
        {selectedCategory?.offers.map((offer) => (
          <TouchableOpacity key={offer.id} style={styles.offerBox} onPress={() => selectOffer(offer)}>
             <View style={styles.offerLeft}>
                <Text style={styles.offerPrice}>{offer.price}</Text>
                <Text style={styles.offerTtc}>TTC</Text>
             </View>
             <View style={styles.offerRight}>
                <Text style={styles.offerDesc}><Text style={{color: COLORS.orange, fontWeight: 'bold'}}>{offer.desc.split(' ')[0]} {offer.desc.split(' ')[1]}</Text> {offer.desc.split(' ').slice(2).join(' ')}</Text>
                <Text style={styles.offerValidity}>valables <Text style={{color: COLORS.orange, fontWeight: 'bold'}}>{offer.validity.split(' ')[0]} {offer.validity.split(' ')[1]}</Text> {offer.validity.split(' ').slice(2).join(' ')}</Text>
             </View>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.outlineBtnLarge} onPress={handleBack}>
        <Text style={styles.outlineBtnText}>Retour au catalogue</Text>
      </TouchableOpacity>
    </View>
  );

  // STEP 4: PAYMENT
  const renderPayment = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} Choix du mode de paiement</Text>
      <Text style={styles.mainTitle}>Choix du mode de paiement</Text>
      
      <View style={styles.divider} />
      
      <Text style={styles.sectionTitle}>Comment souhaitez-vous payer ?</Text>

      <TouchableOpacity 
        style={styles.paymentMethod} 
        onPress={() => setIsPaymentSelected(!isPaymentSelected)}
      >
        <View style={[styles.radio, isPaymentSelected && styles.radioSelected]}>
          {isPaymentSelected && <View style={styles.radioInner} />}
        </View>
        <Text style={styles.paymentText}>Carte bancaire</Text>
      </TouchableOpacity>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.outlineBtn} onPress={handleBack}>
          <Text style={styles.outlineBtnText}>Précédent</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.primaryBtn, !isPaymentSelected && styles.disabledBtn]} 
          onPress={handleTransaction}
          disabled={isProcessing || !isPaymentSelected}
        >
          {isProcessing ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.solidBtnText}>Continuer</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {step === 1 && renderIdentification()}
      {step === 2 && renderCatalog()}
      {step === 3 && renderPassDetails()}
      {step === 4 && renderPayment()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  content: { padding: 25 },
  breadcrumb: { fontSize: 13, color: COLORS.black, marginBottom: 15 },
  mainTitle: { fontSize: 44, fontWeight: '900', color: COLORS.black, marginBottom: 20, letterSpacing: -1 },
  divider: { height: 1, backgroundColor: COLORS.borderGray, marginBottom: 30 },
  
  sectionTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.black, marginBottom: 20 },
  subText: { fontSize: 15, color: COLORS.black, lineHeight: 22, marginBottom: 25 },

  inputGroup: { marginBottom: 25 },
  label: { fontSize: 16, fontWeight: 'bold', color: COLORS.black, marginBottom: 10 },
  textInput: { borderWidth: 1, borderColor: '#CCCCCC', padding: 12, fontSize: 16, height: 50 },
  
  captchaContainer: { flexDirection: 'row', alignItems: 'center' },
  captchaBox: { backgroundColor: '#F0F0F0', paddingHorizontal: 15, height: 50, justifyContent: 'center', marginRight: 10 },
  captchaText: { fontSize: 22, fontWeight: 'bold', fontStyle: 'italic', color: '#5D2D91', letterSpacing: 2 },
  refreshBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },

  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 35 },
  checkboxPlaceholder: { width: 22, height: 22, borderWidth: 1, borderColor: '#CCCCCC', marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  checkboxChecked: { backgroundColor: COLORS.black, borderColor: COLORS.black },
  checkmark: { color: COLORS.white, fontSize: 14, fontWeight: 'bold' },
  checkboxText: { fontSize: 15, color: COLORS.black },
  linkText: { textDecorationLine: 'underline', fontWeight: 'bold' },

  buttonRow: { flexDirection: 'row', justifyContent: 'flex-start', marginTop: 10 },
  outlineBtn: { borderWidth: 2, borderColor: COLORS.black, paddingVertical: 12, paddingHorizontal: 30, marginRight: 15, minWidth: 120, alignItems: 'center' },
  outlineBtnLarge: { borderWidth: 1.5, borderColor: COLORS.black, paddingVertical: 12, paddingHorizontal: 20, width: 220, alignItems: 'center', marginTop: 30 },
  outlineBtnText: { color: COLORS.black, fontWeight: '900', fontSize: 16 },
  solidBtn: { backgroundColor: '#CCCCCC', paddingVertical: 12, paddingHorizontal: 30, minWidth: 140, alignItems: 'center' },
  activeConfirmBtn: { backgroundColor: COLORS.black },
  solidBtnText: { color: COLORS.white, fontWeight: '900', fontSize: 16 },
  activeConfirmBtnText: { color: COLORS.white },
  primaryBtn: { backgroundColor: COLORS.black, paddingVertical: 12, paddingHorizontal: 30, minWidth: 140, alignItems: 'center' },
  disabledBtn: { backgroundColor: '#E0E0E0' },

  // Catalog Grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  catCard: { width: '100%', borderWidth: 1.5, borderColor: COLORS.black, backgroundColor: COLORS.white, padding: 15, marginBottom: 20 },
  catTitle: { fontSize: 20, fontWeight: '900', color: COLORS.black, textAlign: 'center', marginBottom: 20 },
  catIllustration: { 
    height: 100, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 20,
    backgroundColor: COLORS.white,
    position: 'relative'
  },
  catYellowStrip: {
    position: 'absolute',
    left: -15, // Extend outside to fill card width
    right: -15,
    height: 50,
    backgroundColor: '#FFD700', // Authentic Orange Yellow strip
    zIndex: 1
  },
  catIconCircle: { 
    width: 65, 
    height: 65, 
    borderRadius: 32.5, 
    backgroundColor: COLORS.black, 
    justifyContent: 'center', 
    alignItems: 'center',
    zIndex: 2,
    borderWidth: 2,
    borderColor: COLORS.white
  },
  discoverBtn: { backgroundColor: COLORS.black, paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  discoverBtnText: { color: COLORS.white, fontWeight: 'bold', fontSize: 14 },
  catLabel: { fontSize: 12, color: COLORS.black, fontWeight: 'bold' },

  // Offers Matrix
  offersGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  offerBox: { width: '100%', backgroundColor: '#E0E0E0', padding: 20, borderRadius: 4, flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  offerLeft: { width: 80 },
  offerPrice: { fontSize: 24, fontWeight: '900', color: COLORS.black },
  offerTtc: { fontSize: 20, fontWeight: '900', color: COLORS.black },
  offerRight: { flex: 1, paddingLeft: 20 },
  offerDesc: { fontSize: 14, color: COLORS.black, marginBottom: 4 },
  offerValidity: { fontSize: 14, color: COLORS.black },

  // Payment
  paymentMethod: { flexDirection: 'row', alignItems: 'center', marginBottom: 40, padding: 10 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: '#CCCCCC', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  radioSelected: { borderColor: COLORS.black },
  radioInner: { width: 14, height: 14, borderRadius: 7, backgroundColor: COLORS.black },
  paymentText: { fontSize: 16, color: COLORS.black, fontWeight: 'bold' }
});
