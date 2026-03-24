import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, 
  ScrollView, Image, Dimensions, ActivityIndicator 
} from 'react-native';
import { COLORS } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const ShoppingFlow = ({ 
  isProcessing, handleTransaction 
}) => {
  const [view, setView] = useState('listing'); // listing, selection, cart, identification, delivery
  const [selectedSim, setSelectedSim] = useState(null);
  const [simType, setSimType] = useState('physique'); // physique, esim
  const [cart, setCart] = useState([]);

  // --- MOCK DATA ---
  const offers = [
    { id: 'sim20', name: 'Carte SIM Seule', price: 20, desc: '20Dh de crédit inclus et livraison gratuite.', icon: '💳' },
    { id: 'marhaba', name: 'Offre Marhaba', price: 120, desc: '20 Dh de solde, 20 Go d\'internet inclus.', icon: '🎁' }
  ];

  // --- ACTIONS ---
  const addToCart = (product) => {
    setCart([{ ...product, type: simType }]);
    setView('cart');
  };

  const nextStep = () => {
    if (view === 'cart') setView('identification');
    else if (view === 'identification') setView('delivery');
    else if (view === 'delivery') handleTransaction();
  };

  const prevStep = () => {
    if (view === 'selection') setView('listing');
    else if (view === 'cart') setView('listing');
    else if (view === 'identification') setView('cart');
    else if (view === 'delivery') setView('identification');
  };

  // --- RENDER VIEWS ---

  const renderHeader = (title) => (
    <View style={styles.shopHeader}>
      <TouchableOpacity onPress={prevStep} style={styles.backBtn}>
        <Text style={styles.backText}>‹ {title}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderListing = () => (
    <ScrollView style={styles.container}>
      <View style={styles.categoryNav}>
         <View style={styles.catItemActive}><Text style={styles.catTextActive}>📇 Carte prépayée</Text></View>
         <View style={styles.catItem}><Text style={styles.catText}>🎧 Accessoires</Text></View>
      </View>

      <Text style={styles.listingTitle}>Nos Offres Prépayées</Text>
      <Text style={styles.listingSub}>Découvrez nos offres prépayées à recharger selon vos besoins.</Text>

      {offers.map(offer => (
        <View key={offer.id} style={styles.offerCard}>
           <View style={styles.offerBadge}><Text style={styles.offerBadgeText}>Carte Prépayée</Text></View>
           <Text style={styles.offerPriceTop}>{offer.price} Dh</Text>
           <Text style={styles.offerMainTitle}>{offer.name}</Text>
           <Text style={styles.offerDescription}>{offer.desc}</Text>
           <TouchableOpacity 
              style={styles.buyBtn}
              onPress={() => {
                setSelectedSim(offer);
                setView('selection');
              }}
            >
             <Text style={styles.buyBtnText}>Acheter</Text>
           </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderSelection = () => (
    <View style={styles.modalView}>
      <View style={styles.modalHandle} />
      <Text style={styles.modalTitle}>Je choisis ma carte SIM</Text>
      <Text style={styles.modalSub}>Choisissez parmi nos 2 types de cartes SIM</Text>
      
      <TouchableOpacity 
        style={[styles.simOption, simType === 'physique' && styles.simOptionActive]}
        onPress={() => setSimType('physique')}
      >
        <View style={styles.radio}>{simType === 'physique' && <View style={styles.radioIn} />}</View>
        <View style={styles.simInfo}>
          <Text style={styles.simName}>Carte SIM physique</Text>
          <Text style={styles.simDesc}>Carte physique multi-format : SIM, microSIM, nanoSIM... Livraison par courrier.</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.simOption, simType === 'esim' && styles.simOptionActive]}
        onPress={() => setSimType('esim')}
      >
        <View style={styles.radio}>{simType === 'esim' && <View style={styles.radioIn} />}</View>
        <View style={styles.simInfo}>
          <Text style={styles.simName}>Carte eSIM</Text>
          <Text style={styles.simDesc}>SIM numérique dématérialisée. Activation par QR code reçu par mail.</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.modalFooter}>
        <Text style={styles.priceFooter}>{selectedSim.price},00 <Text style={{fontSize: 14}}>Dh</Text></Text>
        <TouchableOpacity style={styles.addToCartBtn} onPress={() => addToCart(selectedSim)}>
          <Text style={styles.addToCartText}>Ajouter au panier</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCart = () => (
    <View style={styles.container}>
      <Text style={styles.listingTitle}>Mon panier</Text>
      {cart.map((item, i) => (
        <View key={i} style={styles.cartCard}>
          <View style={styles.cartHeaderRow}>
            <Text style={styles.cartItemTitle}>{item.name}</Text>
            <Text style={styles.cartItemPrice}>{item.price},00 Dh</Text>
          </View>
          <Text style={styles.cartItemDetails}>{item.desc}</Text>
          <View style={styles.cartMeta}>
             <Text style={styles.metaIcon}>📱</Text>
             <Text style={styles.metaText}>{item.type === 'physique' ? 'Carte SIM physique' : 'Carte eSIM'}</Text>
          </View>
          <TouchableOpacity onPress={() => setCart([])} style={styles.deleteBtn}>
             <Text style={styles.deleteText}>🗑️ Supprimer</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.promoBox}>
         <TextInput placeholder="Saisissez votre code promo" style={styles.promoInput} />
         <TouchableOpacity style={styles.applyBtn}><Text style={styles.applyText}>Appliquer</Text></TouchableOpacity>
      </View>

      <View style={styles.totalRow}>
         <View>
            <Text style={styles.totalLabel}>A payer maintenant</Text>
            <Text style={styles.totalValue}>{cart[0]?.price || 0},00 Dh</Text>
         </View>
         <TouchableOpacity style={styles.commanderBtn} onPress={nextStep}>
            <Text style={styles.commanderText}>Commander</Text>
         </TouchableOpacity>
      </View>
    </View>
  );

  const renderCheckoutHeader = (stepNum) => (
    <View style={styles.checkoutHeader}>
       <View style={styles.breadRow}>
          <View style={[styles.breadDot, stepNum >= 1 && styles.breadActive]} />
          <View style={[styles.breadLine, stepNum >= 2 && styles.breadActive]} />
          <View style={[styles.breadDot, stepNum >= 2 && styles.breadActive]} />
          <View style={[styles.breadLine, stepNum >= 3 && styles.breadActive]} />
          <View style={[styles.breadDot, stepNum >= 3 && styles.breadActive]} />
       </View>
       <View style={styles.breadLabels}>
          <Text style={[styles.breadText, stepNum === 1 && styles.breadTextCurrent]}>Identification</Text>
          <Text style={[styles.breadText, stepNum === 2 && styles.breadTextCurrent]}>Livraison</Text>
          <Text style={[styles.breadText, stepNum === 3 && styles.breadTextCurrent]}>Paiement</Text>
       </View>
    </View>
  );

  const renderIdentification = () => (
    <View style={styles.container}>
      {renderCheckoutHeader(1)}
      <View style={styles.checkoutCard}>
        <Text style={styles.checkoutSectionTitle}>1. Informations de contact</Text>
        <TextInput placeholder="E-mail*" style={styles.checkoutInput} />
        <View style={styles.genderRow}>
           <Text style={styles.label}>Civilité*</Text>
           <TouchableOpacity style={styles.checkRow}><View style={styles.circleCheck} /><Text>Madame</Text></TouchableOpacity>
           <TouchableOpacity style={styles.checkRow}><View style={styles.circleCheck} /><Text>Monsieur</Text></TouchableOpacity>
        </View>
        <TextInput placeholder="Prénom*" style={styles.checkoutInput} />
        <TextInput placeholder="Nom*" style={styles.checkoutInput} />
        
        <TouchableOpacity style={styles.blackBtn} onPress={nextStep}>
           <Text style={styles.blackBtnText}>Continuer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDelivery = () => (
    <View style={styles.container}>
      {renderCheckoutHeader(2)}
      <View style={styles.checkoutCard}>
        <Text style={styles.checkoutSectionTitle}>Adresse*</Text>
        <TextInput placeholder="Etat/Région*" style={styles.checkoutInput} />
        <TextInput placeholder="Ville*" style={styles.checkoutInput} />
        <TextInput placeholder="Adresse complète*" style={styles.checkoutInput} multiline />
        <TextInput placeholder="Numéro de téléphone à 10 chiffres*" style={styles.checkoutInput} keyboardType="phone-pad" />
        
        <TouchableOpacity style={styles.blackBtn} onPress={nextStep} disabled={isProcessing}>
           {isProcessing ? <ActivityIndicator color="#fff" /> : <Text style={styles.blackBtnText}>Valider</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{flex:1, backgroundColor: COLORS.white}}>
      {view === 'listing' && renderListing()}
      {view === 'selection' && renderSelection()}
      {view === 'cart' && renderCart()}
      {view === 'identification' && renderIdentification()}
      {view === 'delivery' && renderDelivery()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  categoryNav: { flexDirection: 'row', marginBottom: 20 },
  catItemActive: { paddingHorizontal: 15, paddingVertical: 10, backgroundColor: COLORS.black, borderRadius: 20, marginRight: 10 },
  catItem: { paddingHorizontal: 15, paddingVertical: 10, borderWidth: 1, borderColor: COLORS.borderGray, borderRadius: 20, marginRight: 10 },
  catTextActive: { color: COLORS.white, fontWeight: 'bold', fontSize: 13 },
  catText: { color: COLORS.black, fontSize: 13 },

  listingTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.black, marginBottom: 10 },
  listingSub: { fontSize: 14, color: COLORS.textMuted, marginBottom: 25, lineHeight: 20 },

  offerCard: { 
    backgroundColor: COLORS.white, borderRadius: 20, padding: 25, 
    marginBottom: 20, borderWidth: 1, borderColor: COLORS.gray,
    alignItems: 'center', shadowColor: '#000', shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.05, shadowRadius: 20, elevation: 5
  },
  offerBadge: { backgroundColor: COLORS.black, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, position: 'absolute', top: 20, left: 20 },
  offerBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: 'bold' },
  offerPriceTop: { position: 'absolute', top: 20, right: 20, fontWeight: 'bold', fontSize: 16 },
  offerMainTitle: { fontSize: 40, fontWeight: '900', color: COLORS.orange, textAlign: 'center', marginTop: 40 },
  offerDescription: { textAlign: 'center', color: COLORS.textMuted, marginTop: 15, lineHeight: 20 },
  buyBtn: { backgroundColor: COLORS.black, width: '100%', padding: 18, borderRadius: 12, marginTop: 25 },
  buyBtnText: { color: COLORS.white, textAlign: 'center', fontWeight: 'bold', fontSize: 16 },

  // Selection View
  modalView: { padding: 30, backgroundColor: COLORS.white, flex: 1 },
  modalHandle: { width: 40, height: 4, backgroundColor: COLORS.gray, borderRadius: 2, alignSelf: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  modalSub: { fontSize: 14, color: COLORS.textMuted, marginBottom: 30 },
  simOption: { flexDirection: 'row', padding: 20, borderWidth: 1, borderColor: COLORS.gray, borderRadius: 12, marginBottom: 15 },
  simOptionActive: { borderColor: COLORS.orange, backgroundColor: COLORS.lightOrange },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.orange, marginRight: 15, justifyContent: 'center', alignItems: 'center' },
  radioIn: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.orange },
  simInfo: { flex: 1 },
  simName: { fontWeight: 'bold', fontSize: 16, marginBottom: 4 },
  simDesc: { fontSize: 12, color: COLORS.textDark, lineHeight: 18 },
  modalFooter: { borderTopWidth:1, borderTopColor: COLORS.gray, paddingTop: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', position: 'absolute', bottom: 40, left: 30, right: 30 },
  priceFooter: { fontSize: 24, fontWeight: '900', color: COLORS.orange },
  addToCartBtn: { backgroundColor: COLORS.gray, paddingHorizontal: 25, paddingVertical: 15, borderRadius: 10 },
  addToCartText: { fontWeight: 'bold', color: COLORS.textMuted },

  // Cart View
  cartCard: { backgroundColor: COLORS.white, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: COLORS.gray, marginBottom: 20 },
  cartHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  cartItemTitle: { fontWeight: 'bold', fontSize: 16 },
  cartItemPrice: { fontWeight: 'bold', color: COLORS.orange },
  cartItemDetails: { fontSize: 12, color: COLORS.textMuted, marginBottom: 15 },
  cartMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  metaIcon: { marginRight: 8 },
  metaText: { fontSize: 12, fontWeight: '600' },
  deleteBtn: { alignSelf: 'flex-end' },
  deleteText: { fontSize: 12, color: COLORS.textDark },
  promoBox: { flexDirection: 'row', backgroundColor: '#F9F9F9', borderRadius: 8, padding: 5, marginBottom: 40 },
  promoInput: { flex: 1, paddingHorizontal: 15, height: 50 },
  applyBtn: { backgroundColor: COLORS.black, paddingHorizontal: 20, justifyContent: 'center', borderRadius: 6 },
  applyText: { color: COLORS.white, fontWeight: 'bold' },
  totalRow: { borderTopWidth: 1, borderTopColor: COLORS.gray, paddingTop: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 12, color: COLORS.textMuted },
  totalValue: { fontSize: 22, fontWeight: 'bold', color: COLORS.orange },
  commanderBtn: { backgroundColor: COLORS.black, paddingHorizontal: 30, paddingVertical: 18, borderRadius: 10 },
  commanderText: { color: COLORS.white, fontWeight: 'bold' },

  // Checkout Steps
  checkoutHeader: { marginBottom: 30 },
  breadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  breadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.gray },
  breadLine: { width: 40, height: 2, backgroundColor: COLORS.gray },
  breadActive: { backgroundColor: COLORS.orange },
  breadLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20 },
  breadText: { fontSize: 10, color: COLORS.textMuted },
  breadTextCurrent: { color: COLORS.orange, fontWeight: 'bold' },
  
  checkoutCard: { padding: 5 },
  checkoutSectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, color: COLORS.orange },
  checkoutInput: { borderWidth: 1, borderColor: COLORS.gray, borderRadius: 8, padding: 15, marginBottom: 15, fontSize: 14 },
  genderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  circleCheck: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: COLORS.gray, marginRight: 8 },
  blackBtn: { backgroundColor: COLORS.black, padding: 20, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  blackBtnText: { color: COLORS.white, fontWeight: 'bold', fontSize: 16 }
});
