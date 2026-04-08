import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, 
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { authService } from '../services/authService';

export const LoginScreen = ({ onLoginSuccess }) => {
  const [step, setStep] = useState(1); // 1: Identifiant, 2: Mot de passe
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleNextStep = () => {
    if (!identifier || identifier.length < 10) {
      Alert.alert("Erreur", "Entre ton numéro de ligne ou e-mail valide.");
      return;
    }
    setStep(2);
  };

  const handleLogin = async () => {
    if (!password) {
      Alert.alert("Erreur", "Entre ton mot de passe.");
      return;
    }

    setIsLoading(true);
    try {
      await authService.login(identifier, password);
      onLoginSuccess();
    } catch (error) {
      const errorMsg = error.response?.data?.detail || "Vérifiez vos identifiants.";
      Alert.alert("Connexion échouée", errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={styles.container}
    >
      {/* Header avec bouton retour */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => step === 2 ? setStep(1) : null} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.headerLabel}>Connexion 🔐</Text>
        
        {step === 1 ? (
          <View style={styles.stepContainer}>
            <Text style={styles.mainTitle}>Entre ton identifiant "Max it"</Text>
            <TextInput
              style={styles.input}
              placeholder="Numéro de ligne ou e-..."
              value={identifier}
              onChangeText={setIdentifier}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#999"
            />
            <TouchableOpacity style={styles.linkContainer}>
              <Text style={styles.linkLabel}>J'ai oublié mon adresse e-mail</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.stepContainer}>
            <Text style={styles.identifierPreview}>{identifier}</Text>
            <Text style={styles.mainTitle}>Entre ton mot de passe</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Mot de passe"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                placeholderTextColor="#999"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={24} color="black" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.rememberMe}>
               <View style={styles.checkbox} />
               <Text style={styles.rememberText}>Se souvenir de moi</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkContainer}>
              <Text style={styles.linkLabel}>J'ai oublié mon mot de passe</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Bouton flottant en bas à droite */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.nextButton, isLoading && styles.buttonDisabled]} 
          onPress={step === 1 ? handleNextStep : handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Ionicons name="arrow-forward" size={30} color="#666" />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  navBar: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 10 },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  content: { paddingHorizontal: 30, paddingTop: 20 },
  headerLabel: { fontSize: 22, color: 'black', marginBottom: 10 },
  mainTitle: { fontSize: 32, fontWeight: 'bold', color: 'black', marginBottom: 40, lineHeight: 40 },
  identifierPreview: { fontSize: 18, color: 'black', marginBottom: 5 },
  input: {
    borderBottomWidth: 2,
    borderBottomColor: '#FF6600', // Orange Maroc
    fontSize: 22,
    paddingVertical: 10,
    color: 'black',
  },
  passwordContainer: { flexDirection: 'row', alignItems: 'center' },
  eyeIcon: { position: 'absolute', right: 0, bottom: 15 },
  linkContainer: { marginTop: 40 },
  linkLabel: { color: 'black', fontSize: 14, fontWeight: 'bold' },
  rememberMe: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  checkbox: { width: 20, height: 20, borderWidth: 1, borderColor: '#ccc', borderRadius: 4, marginRight: 10 },
  rememberText: { color: '#666', fontSize: 14 },
  footer: { position: 'absolute', bottom: 40, right: 30 },
  nextButton: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: '#E0E0E0', // Gris clair comme sur le screen
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonDisabled: { opacity: 0.6 }
});
