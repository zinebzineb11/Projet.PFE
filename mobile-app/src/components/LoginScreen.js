import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, 
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert 
} from 'react-native';
import { COLORS } from '../constants/theme';
import { authService } from '../services/authService';

export const LoginScreen = ({ onLoginSuccess }) => {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCodeInput, setShowCodeInput] = useState(false);

  const handleSendCode = () => {
    if (!phone || phone.length < 10) {
      Alert.alert("Erreur", "Veuillez entrer un numéro de téléphone valide.");
      return;
    }
    setIsLoading(true);
    // Simulation de l'envoi de SMS
    setTimeout(() => {
      setIsLoading(false);
      setShowCodeInput(true);
    }, 1200);
  };

  const handleVerify = async () => {
    if (!code || code.length < 4) {
      Alert.alert("Erreur", "Veuillez entrer le code reçu par SMS (ex: 1234).");
      return;
    }

    setIsLoading(true);
    try {
      // On utilise le même service mais le champ 'password' devient le 'code'
      await authService.login(phone, code);
      onLoginSuccess();
    } catch (error) {
      Alert.alert("Erreur de connexion", error.response?.data?.detail || "Vérifiez votre connexion.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>Max it</Text>
          <View style={styles.orangeDot} />
        </View>
        <Text style={styles.tagline}>L'essentiel d'Orange dans votre poche</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.title}>{showCodeInput ? "Vérification SMS" : "Identification"}</Text>
        
        {!showCodeInput ? (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Votre numéro Orange</Text>
            <View style={styles.phoneInputContainer}>
              <Text style={styles.countryPrefix}>🇲🇦 +212</Text>
              <TextInput
                style={styles.phoneInput}
                placeholder="06XXXXXXXX"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <Text style={styles.hint}>Un code de vérification vous sera envoyé.</Text>
            
            <TouchableOpacity 
              style={[styles.button, isLoading && styles.buttonDisabled]} 
              onPress={handleSendCode}
              disabled={isLoading}
            >
              {isLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.buttonText}>Recevoir le code</Text>}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Entrez le code reçu</Text>
            <TextInput
              style={styles.codeInput}
              placeholder="0 0 0 0"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.hint}>N'importe quel code à 4 chiffres fonctionne pour la démo.</Text>

            <TouchableOpacity 
              style={[styles.button, isLoading && styles.buttonDisabled]} 
              onPress={handleVerify}
              disabled={isLoading}
            >
              {isLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.buttonText}>Se connecter</Text>}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.switchButton} 
              onPress={() => setShowCodeInput(false)}
            >
              <Text style={styles.switchText}>Modifier le numéro</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>🛡️ Identification 100% sécurisée</Text>
        <Text style={styles.copyright}>© 2025 Orange Maroc</Text>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  header: { 
    height: '40%', 
    backgroundColor: COLORS.black, 
    justifyContent: 'center', 
    alignItems: 'center',
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50
  },
  logoContainer: { flexDirection: 'row', alignItems: 'center' },
  logoText: { color: COLORS.white, fontSize: 48, fontWeight: '900' },
  orangeDot: { width: 14, height: 14, backgroundColor: COLORS.orange, borderRadius: 7, marginLeft: 6, marginTop: 18 },
  tagline: { color: COLORS.darkGray, marginTop: 15, fontSize: 16, textAlign: 'center', paddingHorizontal: 40 },
  
  formContainer: { 
    padding: 30, marginTop: -60, backgroundColor: COLORS.white, 
    borderRadius: 35, marginHorizontal: 25, elevation: 12, 
    shadowColor: '#000', shadowOffset: {width: 0, height: 8}, 
    shadowOpacity: 0.15, shadowRadius: 15 
  },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.black, marginBottom: 30, textAlign: 'center' },
  inputGroup: { width: '100%' },
  label: { fontSize: 11, color: COLORS.textMuted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 'bold' },
  phoneInputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 2, borderBottomColor: COLORS.gray, paddingBottom: 10 },
  countryPrefix: { fontSize: 18, color: COLORS.textDark, marginRight: 10, fontWeight: 'bold' },
  phoneInput: { flex: 1, fontSize: 20, color: COLORS.black, fontWeight: 'bold' },
  codeInput: { 
    fontSize: 32, fontWeight: 'bold', color: COLORS.black, 
    textAlign: 'center', borderBottomWidth: 2, borderBottomColor: COLORS.orange, 
    paddingVertical: 15, letterSpacing: 10 
  },
  hint: { fontSize: 12, color: COLORS.textMuted, marginTop: 15, marginBottom: 25, textAlign: 'center' },
  
  button: { backgroundColor: COLORS.orange, padding: 18, borderRadius: 18, alignItems: 'center' },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: COLORS.white, fontSize: 18, fontWeight: 'bold' },
  switchButton: { marginTop: 20, alignItems: 'center' },
  switchText: { color: COLORS.textMuted, fontWeight: '600', textDecorationLine: 'underline' },
  
  footer: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
  footerText: { color: COLORS.textMuted, fontSize: 12, marginBottom: 5, fontWeight: '600' },
  copyright: { color: COLORS.textMuted, fontSize: 10 },
});
