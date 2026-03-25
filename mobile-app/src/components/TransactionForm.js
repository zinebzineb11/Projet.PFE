import React, { useState, useEffect, memo } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, 
  ActivityIndicator, ScrollView, Image 
} from 'react-native';
import { COLORS } from '../constants/theme';

export const TransactionForm = ({ 
  currentTab, userData, setUserData, handleTransaction, isProcessing 
}) => {
  // Sub-steps logic
  const [step, setStep] = useState(1);
  const [isWallet, setIsWallet] = useState(currentTab === 'Wallet');

  useEffect(() => {
    setIsWallet(currentTab === 'Wallet');
    if (currentTab === 'Wallet') setStep(1); 
  }, [currentTab]);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isPaymentSelected, setIsPaymentSelected] = useState(false);
  const [cardData, setCardData] = useState({ holder: '', number: '', expiry: '', cvv: '' });
  const [smsCode, setSmsCode] = useState('');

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
      {isFacture && (
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Adresse e-mail</Text>
          <TextInput 
            style={styles.textInput}
            value={userData.email}
            onChangeText={(t) => setUserData(prev => ({...prev, email: t}))}
            placeholder="votre@email.com"
          />
        </View>
      )}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Saisissez les caractères affichés</Text>
        <View style={styles.captchaContainer}>
          <TextInput style={[styles.textInput, {flex: 1, marginRight: 10}]} placeholder="" />
          <View style={styles.captchaBox}>
             <Text style={styles.captchaText}>7629</Text>
          </View>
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
          J'ai lu et j'accepte les <Text style={styles.linkText}>conditions générales.</Text>
        </Text>
      </TouchableOpacity>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.outlineBtn} onPress={() => setStep(1)}>
          <Text style={styles.outlineBtnText}>Annuler</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.solidBtn, (!userData.num || !acceptedTerms) ? styles.disabledBtn : styles.activeConfirmBtn]} 
          onPress={handleNext}
          disabled={!userData.num || !acceptedTerms}
        >
          <Text style={styles.solidBtnText}>Confirmer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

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
              <Text style={styles.offerDesc}>Facture Internet Fiber</Text>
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
        <ScrollView showsVerticalScrollIndicator={false}>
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
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderPassDetails = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} Choix du montant</Text>
      <Text style={styles.mainTitle}>Acheter un PASS</Text>
      <View style={styles.divider} />
      <View style={styles.offersGrid}>
        {selectedCategory?.offers.map((offer) => (
          <TouchableOpacity key={offer.id} style={styles.offerBox} onPress={() => selectOffer(offer)}>
             <View style={styles.offerLeft}>
                <Text style={styles.offerPrice}>{offer.price}</Text>
                <Text style={styles.offerTtc}>TTC</Text>
             </View>
             <View style={styles.offerRight}>
                <Text style={styles.offerDesc}>{offer.desc}</Text>
                <Text style={styles.offerValidity}>valables {offer.validity}</Text>
             </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderPaymentChoice = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} Mode de paiement</Text>
      <Text style={styles.mainTitle}>Mode de paiement</Text>
      <View style={styles.divider} />
      <TouchableOpacity style={styles.paymentMethod} onPress={() => setIsPaymentSelected(true)}>
        <View style={[styles.radio, isPaymentSelected && styles.radioSelected]}>
          {isPaymentSelected && <View style={styles.radioInner} />}
        </View>
        <Text style={styles.paymentText}>Carte bancaire marocaine</Text>
      </TouchableOpacity>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.outlineBtn} onPress={handleBack}>
          <Text style={styles.outlineBtnText}>Précédent</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.primaryBtn, !isPaymentSelected && styles.disabledBtn]} 
          onPress={handleNext}
          disabled={!isPaymentSelected}
        >
          <Text style={styles.solidBtnText}>Continuer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCardDetails = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} Paiement</Text>
      <Text style={styles.mainTitle}>Saisie Carte</Text>
      <View style={styles.divider} />
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nom du titulaire</Text>
        <TextInput 
          style={styles.textInput} 
          placeholder="EX: MOHAMED ALAMI" 
          value={cardData.holder}
          onChangeText={(t) => setCardData({...cardData, holder: t})}
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Numéro de carte</Text>
        <TextInput 
          style={styles.textInput} 
          placeholder="XXXX XXXX XXXX XXXX" 
          keyboardType="number-pad"
          value={cardData.number}
          onChangeText={(t) => setCardData({...cardData, number: t})}
        />
      </View>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.outlineBtn} onPress={handleBack}>
          <Text style={styles.outlineBtnText}>Précédent</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.primaryBtn, (!cardData.number || !cardData.holder) && styles.disabledBtn]} 
          onPress={handleNext}
          disabled={!cardData.number || !cardData.holder}
        >
          <Text style={styles.solidBtnText}>Payer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSmsAuth = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Authentification 3D Secure</Text>
      <Text style={styles.mainTitle}>Code SMS</Text>
      <View style={styles.divider} />
      <View style={styles.secureContainer}>
         <Text style={styles.secureIcon}>🔒</Text>
         <Text style={styles.secureText}>Un code a été envoyé au numéro lié à votre carte.</Text>
      </View>
      <TextInput 
        style={[styles.textInput, {textAlign: 'center', fontSize: 24, marginBottom: 30}]}
        placeholder="000000"
        maxLength={6}
        keyboardType="number-pad"
        value={smsCode}
        onChangeText={setSmsCode}
      />
      <TouchableOpacity 
        style={[styles.primaryBtn, {width: '100%'}, (smsCode.length < 4 || isProcessing) && styles.disabledBtn]} 
        onPress={handleTransaction}
        disabled={smsCode.length < 4 || isProcessing}
      >
        {isProcessing ? <ActivityIndicator color="#FFF" /> : <Text style={styles.solidBtnText}>Confirmer</Text>}
      </TouchableOpacity>
    </View>
  );

  const renderWallet = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} Orange Money</Text>
      <Text style={styles.mainTitle}>Transfert</Text>
      <View style={styles.divider} />
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Destinataire</Text>
        <TextInput 
          style={styles.textInput} 
          placeholder="06XXXXXXXX" 
          value={userData.dest}
          onChangeText={(t) => setUserData({...userData, dest: t})}
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Montant (DH)</Text>
        <TextInput 
          style={styles.textInput} 
          placeholder="EX: 100" 
          value={userData.montant}
          onChangeText={(t) => setUserData({...userData, montant: t})}
        />
      </View>
      <TouchableOpacity 
        style={[styles.primaryBtn, {width: '100%'}, (!userData.dest || !userData.montant) && styles.disabledBtn]} 
        onPress={() => setStep(5)}
      >
        <Text style={styles.solidBtnText}>Suivant</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFibre = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} La Fibre d'Orange</Text>
      <Text style={styles.mainTitle}>La Fibre d'Orange</Text>
      <View style={styles.divider} />
      <Text style={styles.sectionTitle}>Bonne nouvelle !</Text>
      <Text style={styles.subText}>La fibre d'orange est arrivée chez vous. Renseignez ce formulaire.</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nom & prénom *</Text>
        <TextInput 
          style={styles.textInput} 
          placeholder="Entrez votre nom complet" 
          value={userData.name}
          onChangeText={(t) => setUserData({...userData, name: t})}
        />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Numéro de contact *</Text>
        <TextInput 
          style={styles.textInput} 
          placeholder="06XXXXXXXX" 
          keyboardType="number-pad"
          value={userData.num}
          onChangeText={(t) => setUserData({...userData, num: t})}
        />
      </View>
      <TouchableOpacity 
        style={[styles.primaryBtn, {width: '100%'}, (!userData.num || !userData.name) && styles.disabledBtn]} 
        onPress={handleTransaction}
        disabled={!userData.num || !userData.name}
      >
        <Text style={styles.solidBtnText}>Envoyer ma demande</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {currentTab === 'Fibre' ? renderFibre() : isWallet ? renderWallet() : (
        <>
          {step === 1 && renderIdentification()}
          {step === 2 && renderCatalog()}
          {step === 3 && renderPassDetails()}
          {step === 4 && renderPaymentChoice()}
        </>
      )}
      {step === 5 && renderCardDetails()}
      {step === 6 && renderSmsAuth()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  content: { padding: 25 },
  breadcrumb: { fontSize: 13, marginBottom: 15 },
  mainTitle: { fontSize: 40, fontWeight: '900', marginBottom: 20 },
  divider: { height: 1.5, backgroundColor: '#EEE', marginBottom: 25 },
  sectionTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  textInput: { borderWidth: 1, borderColor: '#CCC', padding: 12, fontSize: 16 },
  captchaContainer: { flexDirection: 'row', alignItems: 'center' },
  captchaBox: { backgroundColor: '#F0F0F0', padding: 10, marginLeft: 10 },
  captchaText: { fontSize: 20, fontWeight: 'bold', fontStyle: 'italic', letterSpacing: 2 },
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 30 },
  checkboxPlaceholder: { width: 20, height: 20, borderWidth: 1, borderColor: '#CCC', marginRight: 10, justifyContent: 'center', alignItems: 'center' },
  checkboxChecked: { backgroundColor: '#000' },
  checkmark: { color: '#FFF' },
  checkboxText: { fontSize: 14 },
  linkText: { textDecorationLine: 'underline', fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', marginTop: 20 },
  outlineBtn: { borderWidth: 2, borderColor: '#000', padding: 12, marginRight: 10, minWidth: 100, alignItems: 'center' },
  outlineBtnText: { fontWeight: 'bold' },
  solidBtn: { backgroundColor: '#CCC', padding: 12, minWidth: 120, alignItems: 'center' },
  activeConfirmBtn: { backgroundColor: '#000' },
  solidBtnText: { color: '#FFF', fontWeight: 'bold' },
  primaryBtn: { backgroundColor: '#000', padding: 15, alignItems: 'center' },
  disabledBtn: { backgroundColor: '#EEE' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  catCard: { width: '100%', borderWidth: 1.5, borderColor: '#000', padding: 15, marginBottom: 15 },
  catTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  catIllustration: { height: 80, justifyContent: 'center', alignItems: 'center', marginBottom: 15, position: 'relative' },
  catYellowStrip: { position: 'absolute', width: '100%', height: 40, backgroundColor: '#FFCC00' },
  catIconCircle: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
  discoverBtn: { backgroundColor: '#000', padding: 8, alignItems: 'center' },
  discoverBtnText: { color: '#FFF', fontSize: 12 },
  offersGrid: { marginTop: 10 },
  offerBox: { backgroundColor: '#F5F5F5', padding: 15, flexDirection: 'row', marginBottom: 12 },
  offerLeft: { width: 70 },
  offerPrice: { fontSize: 20, fontWeight: 'bold' },
  offerTtc: { fontSize: 14 },
  offerRight: { flex: 1, paddingLeft: 10 },
  offerDesc: { fontSize: 14 },
  offerValidity: { fontSize: 12, color: '#666' },
  paymentMethod: { flexDirection: 'row', alignItems: 'center', padding: 15, borderWidth: 1, borderColor: '#CCC', marginBottom: 20 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: '#CCC', marginRight: 10, justifyContent: 'center', alignItems: 'center' },
  radioSelected: { borderColor: '#000' },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#000' },
  paymentText: { fontWeight: 'bold' },
  secureContainer: { backgroundColor: '#F9F9F9', padding: 15, borderRadius: 8, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  secureIcon: { fontSize: 24, marginRight: 10 },
  secureText: { flex: 1, fontSize: 12, color: '#666' }
});
