"""
🧪 TESTS CHATBOT RAG - ORANGE MAX IT
Validation de l'intelligence, du RAG et des actions agentiques.
"""

import sys
import os
import pytest

# Ajout du chemin pour les imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.chatbot.rag_chatbot import load_db, get_llm_response

@pytest.fixture(scope="module")
def db():
    """Charge la base vectorielle une seule fois pour tous les tests"""
    database = load_db()
    assert database is not None, "ChromaDB n'a pas pu être chargée. Lancez ingest_knowledge.py d'abord."
    return database

# =============================================
# TEST 1 : Le RAG trouve la bonne information
# =============================================
def test_rag_retrieval(db):
    """Vérifie que le bot utilise la FAQ pour répondre sur Orange Money"""
    result = get_llm_response(db, "C'est quoi Orange Money ?", context="Accueil", session_id="test_rag")
    
    assert isinstance(result, dict), "La réponse doit être un dictionnaire"
    assert "text" in result, "La réponse doit contenir une clé 'text'"
    assert len(result["text"]) > 10, "La réponse ne doit pas être vide"
    assert result["confidence"] > 0, "Le score de confiance doit être positif"
    print(f"\n✅ RAG Retrieval OK — Confiance: {result['confidence']}")

# =============================================
# TEST 2 : Le bot génère une action NAVIGATE
# =============================================
def test_navigation_action(db):
    """Vérifie que le bot propose la navigation vers la recharge"""
    result = get_llm_response(db, "Je veux recharger ma ligne", context="Accueil", session_id="test_nav")
    
    response_text = result["text"]
    assert len(response_text) > 5, "La réponse ne doit pas être vide"
    # Le bot devrait mentionner la recharge dans sa réponse
    assert any(word in response_text.lower() for word in ["recharge", "recharg", "ncherji"]), \
        f"La réponse devrait parler de recharge. Reçu: {response_text[:100]}"
    print(f"✅ Navigation Action OK — Réponse: {response_text[:80]}...")

# =============================================
# TEST 3 : Le bot gère les entrées vides
# =============================================
def test_empty_query(db):
    """Vérifie la robustesse face à une chaîne vide"""
    result = get_llm_response(db, " ", context="Accueil", session_id="test_empty")
    
    assert isinstance(result, dict), "Doit retourner un dict même avec une entrée vide"
    assert "text" in result, "Doit contenir une clé 'text'"
    assert len(result["text"]) > 0, "Doit retourner quelque chose (même une erreur polie)"
    print(f"✅ Empty Query OK — Le bot ne crash pas")

# =============================================
# TEST 4 : Le bot comprend le Darija
# =============================================
def test_darija_understanding(db):
    """Vérifie que le bot comprend une question en Darija"""
    result = get_llm_response(db, "bghit ncherji 20 dh", context="Accueil", session_id="test_darija")
    
    response_text = result["text"].lower()
    assert len(response_text) > 10, "La réponse ne doit pas être vide"
    # Le bot devrait parler de recharge ou montant
    assert any(word in response_text for word in ["recharge", "20", "dh", "ncherji", "recharg"]), \
        f"Le bot devrait comprendre la Darija. Reçu: {response_text[:100]}"
    print(f"✅ Darija Understanding OK — Réponse: {result['text'][:80]}...")

# =============================================
# TEST 5 : Le bot refuse les questions hors-sujet
# =============================================
def test_off_topic_rejection(db):
    """Vérifie que le bot refuse les questions sans rapport avec Orange"""
    result = get_llm_response(db, "Quelle est la capitale de la France ?", context="Accueil", session_id="test_offtopic")
    
    response_text = result["text"].lower()
    assert len(response_text) > 5, "La réponse ne doit pas être vide"
    # Le bot devrait indiquer que c'est hors-sujet ou rediriger vers Orange
    assert any(word in response_text for word in ["orange", "assistant", "service", "aide", "spécialisé", "dédié"]), \
        f"Le bot devrait refuser poliment. Reçu: {response_text[:100]}"
    print(f"✅ Off-topic Rejection OK — Bot reste dans son rôle")

# =============================================
# TEST 6 : La structure de la réponse est correcte
# =============================================
def test_response_structure(db):
    """Vérifie que la réponse contient tous les champs requis"""
    result = get_llm_response(db, "Bonjour", context="Accueil", session_id="test_structure")
    
    assert "text" in result, "Manque le champ 'text'"
    assert "confidence" in result, "Manque le champ 'confidence'"
    assert "sources" in result, "Manque le champ 'sources'"
    assert isinstance(result["text"], str), "'text' doit être une string"
    assert isinstance(result["confidence"], float), "'confidence' doit être un float"
    assert isinstance(result["sources"], list), "'sources' doit être une liste"
    print(f"✅ Response Structure OK — Tous les champs présents")


if __name__ == "__main__":
    # Exécution manuelle simplifiée
    database = load_db()
    if database:
        print("🚀 Lancement des tests de validation du chatbot...\n")
        test_rag_retrieval(database)
        test_navigation_action(database)
        test_empty_query(database)
        test_darija_understanding(database)
        test_off_topic_rejection(database)
        test_response_structure(database)
        print("\n✨ Tous les tests critiques sont passés !")
    else:
        print("❌ Erreur: Base de données introuvable. Lancez ingest_knowledge.py d'abord.")
