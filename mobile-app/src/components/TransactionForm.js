import React, { useState, useEffect, memo } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, 
  ActivityIndicator, ScrollView, Image 
} from 'react-native';
import { COLORS } from '../constants/theme';

export const TransactionForm = ({ 
  currentTab, userData, setUserData, handleTransaction, isProcessing,
  step, setStep, setCurrentTab
}) => {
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

  // ─── REAL ORANGE MAROC PASS CATEGORIES ──────────────────────────
  const categories = [
    { 
      id: 'internet', 
      title: 'Pass Internet', 
      subtitle: 'Pass Internet sur mobile',
      code: '*3',
      icon: '📶',
      color: '#FF6600',
      offers: [
        { id: 'int_10', price: '10 DH', desc: '1 Go', validity: '3 jours', pass: '*3' },
        { id: 'int_20', price: '20 DH', desc: '2 Go', validity: '7 jours', pass: '*3' },
        { id: 'int_30', price: '30 DH', desc: '3 Go', validity: '14 jours', pass: '*3' },
        { id: 'int_50', price: '50 DH', desc: '5 Go', validity: '30 jours', pass: '*3' },
        { id: 'int_100', price: '100 DH', desc: '12 Go', validity: '30 jours', pass: '*3' },
      ]
    },
    { 
      id: 'international', 
      title: 'Pass international', 
      subtitle: 'Pass Appels vers l\'international',
      code: '*4',
      icon: '🌍',
      color: '#FF6600',
      offers: [
        { id: 'intl_20', price: '20 DH', desc: '20 min d\'appels', validity: '7 jours', pass: '*4' },
        { id: 'intl_50', price: '50 DH', desc: '50 min d\'appels', validity: '14 jours', pass: '*4' },
        { id: 'intl_100', price: '100 DH', desc: '120 min d\'appels', validity: '30 jours', pass: '*4' },
      ]
    },
    { 
      id: 'social', 
      title: 'Pass Réseaux sociaux', 
      subtitle: 'Pass Réseaux Sociaux',
      code: '*6',
      icon: '💬',
      color: '#FF6600',
      offers: [
        { id: 'rs_10', price: '10 DH', desc: '2 Go (WhatsApp, Insta, FB)', validity: '7 jours', pass: '*6' },
        { id: 'rs_20', price: '20 DH', desc: '5 Go (WhatsApp, Insta, FB)', validity: '15 jours', pass: '*6' },
        { id: 'rs_50', price: '50 DH', desc: '10 Go (WhatsApp, Insta, FB)', validity: '30 jours', pass: '*6' },
      ]
    },
    { 
      id: 'tiktok', 
      title: 'Pass TikTok', 
      subtitle: 'Pass TikTok Exclusif',
      code: '*5',
      icon: '🎵',
      color: '#FF6600',
      offers: [
        { id: 'tk_10', price: '10 DH', desc: '2,5 Go TikTok', validity: '7 jours', pass: '*5' },
        { id: 'tk_20', price: '20 DH', desc: '5 Go TikTok', validity: '15 jours', pass: '*5' },
      ]
    },
    { 
      id: 'roaming77', 
      title: 'Pass Roaming *77', 
      subtitle: 'Pass offres spéciales Roaming',
      code: '*77',
      icon: '✈️',
      color: '#FF6600',
      offers: [
        { id: 'rm77_50', price: '50 DH', desc: '500 Mo + 15 min', validity: '7 jours', pass: '*77' },
        { id: 'rm77_100', price: '100 DH', desc: '1 Go + 30 min', validity: '14 jours', pass: '*77' },
      ]
    },
    { 
      id: 'roaming7', 
      title: 'Pass Roaming *7', 
      subtitle: 'Pass Roaming',
      code: '*7',
      icon: '📞',
      color: '#FF6600',
      offers: [
        { id: 'rm7_30', price: '30 DH', desc: '10 min appels roaming', validity: '7 jours', pass: '*7' },
        { id: 'rm7_100', price: '100 DH', desc: '30 min appels roaming', validity: '14 jours', pass: '*7' },
      ]
    },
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

  // ─── RENDERS ────────────────────────────────────────────────────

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

      <TouchableOpacity 
        style={[styles.nextButton, !userData.num && styles.disabledBtn]} 
        onPress={handleNext}
        disabled={!userData.num}
      >
        <Text style={styles.nextText}>Continuer</Text>
      </TouchableOpacity>
    </View>
  );

  // ─── PASS CATALOG (Real Orange Maroc Design) ───────────────────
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
          <View style={styles.passGrid}>
            {categories.map((cat) => (
              <TouchableOpacity 
                key={cat.id} 
                style={styles.passCard} 
                onPress={() => selectCategory(cat)}
                activeOpacity={0.8}
              >
                {/* Title band */}
                <View style={styles.passTitleBand}>
                  <Text style={styles.passTitleText}>{cat.title}</Text>
                </View>

                {/* Yellow illustration area */}
                <View style={styles.passIllustration}>
                  <View style={styles.passYellowStripe} />
                  <View style={styles.passIconCircle}>
                    <Text style={styles.passIconEmoji}>{cat.icon}</Text>
                  </View>
                </View>

                {/* Code badge */}
                {cat.code && (
                  <View style={styles.passCodeBadge}>
                    <Text style={styles.passCodeText}>{cat.code}</Text>
                  </View>
                )}

                {/* Discover button */}
                <TouchableOpacity 
                  style={styles.passDiscoverBtn} 
                  onPress={() => selectCategory(cat)}
                >
                  <Text style={styles.passDiscoverText}>Découvrir</Text>
                </TouchableOpacity>

                {/* Subtitle */}
                <Text style={styles.passSubtitle}>{cat.subtitle}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  };

  // ─── PASS DETAILS (OFFERS LIST) ────────────────────────────────
  const renderPassDetails = () => (
    <View style={styles.content}>
      <Text style={styles.breadcrumb}>Accueil {'>'} {selectedCategory?.title} {'>'} Choix du montant</Text>
      <Text style={styles.mainTitle}>{selectedCategory?.title}</Text>
      <View style={styles.divider} />

      {/* Category header card */}
      <View style={styles.detailHeader}>
        <View style={styles.detailHeaderStripe} />
        <View style={styles.detailHeaderIcon}>
          <Text style={{fontSize: 28}}>{selectedCategory?.icon}</Text>
        </View>
        <Text style={styles.detailHeaderTitle}>{selectedCategory?.subtitle}</Text>
        <Text style={styles.detailHeaderCode}>{selectedCategory?.code}</Text>
      </View>

      <Text style={styles.sectionTitle}>Choisissez votre offre</Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.offersGrid}>
          {selectedCategory?.offers.map((offer) => (
            <TouchableOpacity key={offer.id} style={styles.offerCard} onPress={() => selectOffer(offer)}>
              <View style={styles.offerCardLeft}>
                <Text style={styles.offerCardPrice}>{offer.price}</Text>
                <Text style={styles.offerCardTtc}>TTC</Text>
              </View>
              <View style={styles.offerCardRight}>
                <Text style={styles.offerCardDesc}>{offer.desc}</Text>
                <Text style={styles.offerCardValid}>Valable {offer.validity}</Text>
              </View>
              <View style={styles.offerCardArrow}>
                <Text style={{fontSize: 18, color: '#FF6600'}}>›</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.outlineBtn} onPress={handleBack}>
        <Text style={styles.outlineBtnText}>Retour aux pass</Text>
      </TouchableOpacity>
    </View>
  );

  // ─── PAYMENT CHOICE ────────────────────────────────────────────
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

  // ─── CARD DETAILS ──────────────────────────────────────────────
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

  // ─── SMS AUTH ──────────────────────────────────────────────────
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

  // ─── WALLET ────────────────────────────────────────────────────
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

  // ─── FIBRE ─────────────────────────────────────────────────────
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

  // ─── MAIN RENDER ───────────────────────────────────────────────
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

// ─── STYLES ────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  content: { padding: 25 },
  breadcrumb: { fontSize: 13, marginBottom: 15, color: '#999' },
  mainTitle: { fontSize: 34, fontWeight: '900', marginBottom: 20, color: '#1A1A1A' },
  divider: { height: 1.5, backgroundColor: '#EEE', marginBottom: 25 },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#1A1A1A' },
  subText: { fontSize: 14, color: '#666', marginBottom: 20 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#1A1A1A' },
  textInput: { borderWidth: 1, borderColor: '#CCC', padding: 12, fontSize: 16 },
  
  // Buttons
  buttonRow: { flexDirection: 'row', marginTop: 20 },
  outlineBtn: { borderWidth: 2, borderColor: '#000', padding: 12, marginRight: 10, minWidth: 100, alignItems: 'center' },
  outlineBtnText: { fontWeight: 'bold' },
  solidBtnText: { color: '#FFF', fontWeight: 'bold' },
  primaryBtn: { backgroundColor: '#000', padding: 15, alignItems: 'center' },
  disabledBtn: { backgroundColor: '#EEE' },
  nextButton: { backgroundColor: '#000', padding: 15, alignItems: 'center', marginTop: 10 },
  nextText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },

  // ─── PASS GRID (Orange Maroc Style) ──────────────────────────
  passGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between',
    paddingBottom: 80,
  },
  passCard: { 
    width: '48%', 
    borderWidth: 2, 
    borderColor: '#FF6600', 
    borderRadius: 12,
    marginBottom: 16, 
    backgroundColor: '#FFF',
    overflow: 'hidden',
  },
  passTitleBand: {
    backgroundColor: '#FFF',
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  passTitleText: {
    fontSize: 14,
    fontWeight: '900',
    fontStyle: 'italic',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  passIllustration: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 5,
  },
  passYellowStripe: {
    position: 'absolute',
    width: '100%',
    height: 45,
    backgroundColor: '#FFCC00',
  },
  passIconCircle: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  passIconEmoji: {
    fontSize: 26,
  },
  passCodeBadge: {
    alignSelf: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: '#FF6600',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 3,
    marginBottom: 8,
  },
  passCodeText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FF6600',
  },
  passDiscoverBtn: {
    backgroundColor: '#1A1A1A',
    marginHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 4,
    alignItems: 'center',
    marginBottom: 8,
  },
  passDiscoverText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  passSubtitle: {
    fontSize: 11,
    color: '#FF6600',
    textAlign: 'center',
    paddingBottom: 10,
    paddingHorizontal: 8,
    fontWeight: '600',
  },

  // ─── DETAIL HEADER ────────────────────────────────────────────
  detailHeader: {
    borderWidth: 2,
    borderColor: '#FF6600',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 25,
    position: 'relative',
    overflow: 'hidden',
  },
  detailHeaderStripe: {
    position: 'absolute',
    top: 30,
    left: 0,
    right: 0,
    height: 35,
    backgroundColor: '#FFCC00',
  },
  detailHeaderIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
    zIndex: 1,
    marginBottom: 10,
  },
  detailHeaderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  detailHeaderCode: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FF6600',
  },

  // ─── OFFER CARDS ──────────────────────────────────────────────
  offersGrid: { marginTop: 5, paddingBottom: 20 },
  offerCard: { 
    backgroundColor: '#FAFAFA', 
    padding: 16, 
    flexDirection: 'row', 
    marginBottom: 12, 
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EEE',
    alignItems: 'center',
  },
  offerCardLeft: { width: 75 },
  offerCardPrice: { fontSize: 20, fontWeight: '900', color: '#1A1A1A' },
  offerCardTtc: { fontSize: 12, color: '#999' },
  offerCardRight: { flex: 1, paddingLeft: 12 },
  offerCardDesc: { fontSize: 15, fontWeight: '600', color: '#1A1A1A' },
  offerCardValid: { fontSize: 12, color: '#888', marginTop: 3 },
  offerCardArrow: { paddingLeft: 10 },

  // legacy (facture)
  offerBox: { backgroundColor: '#F5F5F5', padding: 15, flexDirection: 'row', marginBottom: 12 },
  offerLeft: { width: 70 },
  offerPrice: { fontSize: 20, fontWeight: 'bold' },
  offerTtc: { fontSize: 14 },
  offerRight: { flex: 1, paddingLeft: 10 },
  offerDesc: { fontSize: 14 },
  offerValidity: { fontSize: 12, color: '#666' },
  
  // Payment
  paymentMethod: { flexDirection: 'row', alignItems: 'center', padding: 15, borderWidth: 1, borderColor: '#CCC', marginBottom: 20 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: '#CCC', marginRight: 10, justifyContent: 'center', alignItems: 'center' },
  radioSelected: { borderColor: '#000' },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#000' },
  paymentText: { fontWeight: 'bold' },
  secureContainer: { backgroundColor: '#F9F9F9', padding: 15, borderRadius: 8, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  secureIcon: { fontSize: 24, marginRight: 10 },
  secureText: { flex: 1, fontSize: 12, color: '#666' }
});

export default memo(TransactionForm);
