import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  StyleSheet, View, KeyboardAvoidingView, Platform, 
  SafeAreaView, StatusBar, ScrollView, Alert 
} from 'react-native';

import { COLORS } from './src/constants/theme';
import { chatService } from './src/services/chatService';
import { executeActions } from './src/utils/actions';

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
  // --- AUTH ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  // --- CHAT STATE ---
  const [messages, setMessages] = useState([
    { 
      id: '1', 
      text: "Bonjour ! Marhaba ! 👋\nDans quelle langue préférez-vous continuer ?",
      sender: 'bot',
      quick_replies: [
        { label: 'Français', value: 'Français' },
        { label: 'Darija',   value: 'Darija'   },
      ]
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(`session_${Math.random().toString(36).substr(2, 9)}`);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // --- APP STATE ---
  const [currentTab, setCurrentTab] = useState('Accueil');
  const [currentStep, setCurrentStep] = useState(1);
  const skipStepResetRef = useRef(false); // Guard: prevents useEffect from overriding action-driven steps
  const [userData, setUserData] = useState({
    num: '', montant: '', solde: '125.00', internet: '12.5 Go'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // --- AUTH CHECK ON STARTUP ---
  useEffect(() => {
    const checkAuth = async () => {
      const token = await authService.getToken();
      if (token) {
        const savedUser = await authService.getUser();
        setUser(savedUser);
        setIsAuthenticated(true);
        setUserData(prev => ({ ...prev, num: savedUser.phone }));
      }
    };
    checkAuth();
  }, []);

  // Reset step to 1 on manual tab change — but NOT when actions drive navigation
  useEffect(() => {
    if (skipStepResetRef.current) {
      skipStepResetRef.current = false; // consume the flag
      return;
    }
    setCurrentStep(1);
  }, [currentTab]);

  const handleLoginSuccess = async () => {
    const savedUser = await authService.getUser();
    setUser(savedUser);
    setIsAuthenticated(true);
    setUserData(prev => ({ ...prev, num: savedUser.phone }));
  };

  const handleLogout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  const handleTransaction = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setShowSuccess(true);
      
      // On informe le chatbot de manière silencieuse (invisible pour l'utilisateur)
      const signal = currentTab === 'Facture' ? "Paiement facture validé" : "Paiement validé";
      sendMessage(signal, true);

      setTimeout(() => {
        setShowSuccess(false);
        setCurrentTab('Accueil');
        setUserData(prev => ({ ...prev, num: '', montant: '' }));
      }, 3000);
    }, 2000);
  };

  // --- SEND MESSAGE ---
  const sendMessage = async (manualText = null, isSilent = false) => {
    const isManual = typeof manualText === 'string';
    const userText = isManual ? manualText : inputText;

    if (typeof userText !== 'string' || userText.trim() === '' || isLoading) return;

    if (!isSilent) {
      setMessages(prev => [...prev, { id: Date.now().toString(), text: userText, sender: 'user' }]);
    }
    
    if (!isManual) setInputText('');
    setIsLoading(true);

    try {
      const data = await chatService.sendMessage(userText, sessionId, currentTab);
      const { response: botText, actions, quick_replies } = data;

      // Execute all actions from the state machine
      if (actions && actions.length > 0) {
        console.log('[App.js] Actions reçues:', JSON.stringify(actions));
        // navigateTo: atomically change tab+step without triggering the step-reset useEffect
        const navigateTo = (tab, step) => {
          if (step !== 1) skipStepResetRef.current = true;
          setCurrentTab(tab);
          setCurrentStep(step);
        };
        executeActions(actions, navigateTo, setUserData, handleTransaction);
      }

      if (botText && botText.trim() !== "") {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          text: botText,
          sender: 'bot',
          quick_replies: quick_replies || [],
          originalQuery: userText,
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: 'Désolé, je rencontre une difficulté technique. Vérifiez votre connexion.',
        sender: 'bot',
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
      Alert.alert('Merci !', isPositive ? 'Merci pour votre feedback positif !' : 'Merci, nous allons améliorer cette réponse.');
    } catch (error) {
      console.log('Erreur Feedback');
    }
  };

  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />
      <Header currentTab={currentTab} user={user} onLogout={handleLogout} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <View style={styles.mainContent}>
          {showSuccess ? (
            <SuccessView />
          ) : currentTab === 'Accueil' ? (
            <Dashboard userData={userData} setCurrentTab={setCurrentTab} user={user} />
          ) : currentTab === 'Boutique' ? (
            <ShoppingFlow isProcessing={isProcessing} handleTransaction={handleTransaction} />
          ) : (
            <TransactionForm 
              currentTab={currentTab}
              userData={userData}
              setUserData={setUserData}
              handleTransaction={handleTransaction}
              isProcessing={isProcessing}
              step={currentStep}
              setStep={setCurrentStep}
              setCurrentTab={setCurrentTab}
            />
          )}
        </View>
      </KeyboardAvoidingView>

      <NavBar currentTab={currentTab} setCurrentTab={setCurrentTab} />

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
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  mainContent: { flex: 1 },
  backdrop: {
    position: 'absolute', top: -1000, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 99
  }
});
