import unittest
import sys
import os

# Ajout du dossier racine au path pour les imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.data_collection.cleaner import clean_text

class TestNLPProcessing(unittest.TestCase):
    
    def test_clean_text_basic(self):
        """Vérifie le nettoyage de base d'un texte"""
        input_text = "Ceci est un test !!! 😊 #Orange"
        # clean_text convertit en minuscules
        cleaned = clean_text(input_text)
        self.assertIn("ceci est un test", cleaned)
        self.assertIn("orange", cleaned)

    def test_clean_text_empty(self):
        """Vérifie que le nettoyeur gère les entrées vides"""
        self.assertEqual(clean_text(""), "")
        self.assertEqual(clean_text(None), "")

    def test_darija_handling(self):
        """Vérifie que le texte en Darija/Arabe n'est pas supprimé"""
        input_text = "التطبيق مزيان بزاف 5 stars"
        cleaned = clean_text(input_text)
        self.assertIn("التطبيق", cleaned)
        self.assertIn("مزيان", cleaned)

if __name__ == '__main__':
    unittest.main()
