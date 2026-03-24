import React, { useState, useRef } from 'react';
import { 
  StyleSheet, View, KeyboardAvoidingView, Platform, 
  SafeAreaView, StatusBar, ScrollView, Alert 
} from 'react-native';

// Constants & Services
import { COLORS } from './src/constants/theme';
import { chatService } from './src/services/chatService';

// Components
import { Header } from './src/components/Header';
import { Dashboard } from './src/components/Dashboard';
import { TransactionForm } from './src/components/TransactionForm';
import { SuccessView } from './src/components/SuccessView';
import { ChatAssistant } from './src/components/ChatAssistant';
import { NavBar } from './src/components/NavBar';
import { LoginScreen } from './src/components/LoginScreen';
import { ShoppingFlow } from './src/components/ShoppingFlow';
import { authService } from './src/services/authService';

export default function App() {
  // --- ÉTAT AUTH ---
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [user, setUser] = React.useState(null);

  // --- ÉTAT DU CHAT & SESSION ---
  const [messages, setMessages] = React.useState([
    { id: '1', text: 'Bonjour ! Je suis votre assistant Max it Orange. Comment puis-je vous aider aujourd\'hui ?', sender: 'bot' }
  ]);
  const [inputText, setInputText] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [sessionId] = React.useState(`session_${Math.random().toString(36).substr(2, 9)}`);
  const [isChatOpen, setIsChatOpen] = React.useState(false);

  // --- ÉTAT DE LA SUPER-APP ---
  const [currentTab, setCurrentTab] = React.useState('Accueil');
  const [userData, setUserData] = React.useState({
    num: "",
    montant: "",
    solde: "125.00",
    internet: "12.5 Go"
  });
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [showSuccess, setShowSuccess] = React.useState(false);

  // --- CHARGEMENT INITIAL ---
  React.useEffect(() => {
    const checkAuth = async () => {
      const token = await authService.getToken();
      if (token) {
        const userData = await authService.getUser();
        setUser(userData);
        setIsAuthenticated(true);
        setUserData(prev => ({ ...prev, num: userData.phone }));
      }
    };
    checkAuth();
  }, []);

  const handleLoginSuccess = async () => {
    const userData = await authService.getUser();
    setUser(userData);
    setIsAuthenticated(true);
    setUserData(prev => ({ ...prev, num: userData.phone }));
  };

  const handleLogout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  // --- LOGIQUE AGENTIQUE ---
  const processActions = (actions) => {
    if (!actions || actions.length === 0) return;

    actions.forEach(action => {
      const { type, data } = action;
      if (type === 'NAVIGATE') {
        if (['Accueil', 'Recharge', 'Facture', 'Wallet'].includes(data.target)) {
          setCurrentTab(data.target);
        }
      } else if (type === 'SET_FIELDS') {
        setUserData(prev => ({
          ...prev,
          num: data.num || prev.num,
          montant: data.montant ? String(data.montant) : prev.montant,
          pass: data.pass || prev.pass
        }));
      } else if (type === 'CONFIRM_PAYMENT') {
        handleTransaction();
      }
    });
  };

  const sendMessage = async () => {
    if (inputText.trim() === '' || isLoading) return;

    const userText = inputText;
    setMessages(prev => [...prev, { id: Date.now().toString(), text: userText, sender: 'user' }]);
    setInputText('');
    setIsLoading(true);

    try {
      const data = await chatService.sendMessage(userText, sessionId, currentTab);
      const { response: botText, actions, confidence, sources } = data;
      
      processActions(actions);
      
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        text: botText, 
        sender: 'bot',
        confidence: confidence,
        sources: sources,
        originalQuery: userText
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        text: "Désolé, je rencontre une petite difficulté technique. Vérifiez votre connexion IP/WiFi.", 
        sender: 'bot' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const sendFeedback = async (messageId, isPositive) => {
    const msg = messages.find(m => m.id === messageId);
    if (!msg) return;

    try {
      await chatService.sendFeedback(sessionId, msg.originalQuery, msg.text, isPositive, currentTab);
      Alert.alert(
        "Merci !", 
        isPositive ? "Merci pour votre feedback positif !" : "Merci. Nous allons améliorer cette réponse. 🛠️"
      );
    } catch (error) {
      console.log("Erreur Feedback");
    }
  };

  const handleTransaction = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setCurrentTab('Accueil');
        setUserData(prev => ({ ...prev, num: "", montant: "" }));
      }, 3000);
    }, 2000);
  };

  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />
      <Header currentTab={currentTab} user={user} onLogout={handleLogout} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
      >
        <View style={styles.mainContent}>
          <ScrollView 
            style={styles.scrollArea} 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            {showSuccess ? (
              <SuccessView />
            ) : currentTab === 'Accueil' ? (
              <Dashboard userData={userData} setCurrentTab={setCurrentTab} user={user} />
            ) : currentTab === 'Facture' ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: COLORS.black }}>Payer ma Facture</Text>
                <Text style={{ marginTop: 20, color: COLORS.textMuted, textAlign: 'center' }}>
                  Ce service (Internet & Fixe) sera bientôt disponible via l'assistant. En attendant, utilisez la Recharge.
                </Text>
              </View>
            ) : (
              <TransactionForm 
                currentTab={currentTab}
                userData={userData}
                setUserData={setUserData}
                handleTransaction={handleTransaction}
                isProcessing={isProcessing}
              />
            )}
          </ScrollView>
          
          {isChatOpen && <View style={styles.backdrop} />}
          
          <ChatAssistant 
            isChatOpen={isChatOpen}
            setIsChatOpen={setIsChatOpen}
            messages={messages}
            inputText={inputText}
            setInputText={setInputText}
            sendMessage={sendMessage}
            isLoading={isLoading}
            sendFeedback={sendFeedback}
          />
        </View>
      </KeyboardAvoidingView>

      <NavBar currentTab={currentTab} setCurrentTab={setCurrentTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  mainContent: { flex: 1 },
  scrollArea: { flex: 1 },
  backdrop: {
    position: 'absolute',
    top: -1000,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 99
  }
});
