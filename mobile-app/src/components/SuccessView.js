import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { COLORS } from '../constants/theme';

export const SuccessView = () => (
    <View style={styles.successContainer}>
        <View style={styles.successIconCircle}>
            <Text style={styles.checkmark}>✓</Text>
        </View>
        <Text style={styles.successTitle}>Opération Réussie !</Text>
        <Text style={styles.successSubtitle}>
          Votre demande a été validée avec succès par Orange Maroc.
        </Text>
        <View style={styles.infoBox}>
           <Text style={styles.infoText}>Un SMS de confirmation vous sera envoyé dans quelques instants.</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
  successContainer: { 
    padding: 30, alignItems: 'center', justifyContent: 'center', 
    backgroundColor: COLORS.white, borderRadius: 32, marginTop: 40,
    elevation: 8, shadowColor: COLORS.green, shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2, shadowRadius: 10
  },
  successIconCircle: { 
    width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.green, 
    justifyContent: 'center', alignItems: 'center', marginBottom: 25 
  },
  checkmark: { fontSize: 45, color: COLORS.white, fontWeight: 'bold' },
  successTitle: { fontSize: 22, fontWeight: '900', color: COLORS.black, marginBottom: 12 },
  successSubtitle: { fontSize: 15, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22, paddingHorizontal: 10 },
  infoBox: { marginTop: 30, backgroundColor: COLORS.lightGray, padding: 15, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: COLORS.green },
  infoText: { fontSize: 12, color: COLORS.textDark, textAlign: 'center' }
});
