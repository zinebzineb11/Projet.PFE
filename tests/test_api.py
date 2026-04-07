"""
🧪 TESTS API FASTAPI - ORANGE MAX IT
Validation des endpoints de l'API backend.
"""

import sys
import os
import pytest
import requests
import time

# ConfigurationY7UJI
API_BASE = "http://localhost:8000"

# =============================================
# HELPER : Vérifier si l'API tourne
# =============================================
def api_is_running():
    try:
        r = requests.get(f"{API_BASE}/health", timeout=3)
        return r.status_code == 200
    except:
        return False

@pytest.fixture(scope="module", autouse=True)
def check_api():
    """Vérifie que l'API est lancée avant de tester"""
    if not api_is_running():
        pytest.skip("⚠️ L'API n'est pas lancée. Faites: python src/integration/api.py")

# =============================================
# TEST 1 : Health Check
# =============================================
def test_health_endpoint():
    """Vérifie que /health renvoie un statut healthy"""
    r = requests.get(f"{API_BASE}/health")
    
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "healthy"
    assert data["db_loaded"] == True
    print(f"\n✅ Health Check OK — Mode: {data['llm_mode']}, Uptime: {data['uptime']}")

# =============================================
# TEST 2 : Chat Endpoint (Réponse normale)
# =============================================
def test_chat_endpoint():
    """Vérifie que /chat répond correctement à une question"""
    payload = {
        "query": "Comment recharger mon crédit ?",
        "session_id": "test_api_chat",
        "context": "Accueil"
    }
    r = requests.post(f"{API_BASE}/chat", json=payload)
    
    assert r.status_code == 200
    data = r.json()
    assert "response" in data
    assert len(data["response"]) > 10
    assert "session_id" in data
    assert data["session_id"] == "test_api_chat"
    print(f"✅ Chat Endpoint OK — Réponse: {data['response'][:80]}...")

# =============================================
# TEST 3 : Chat avec actions (Navigation)
# =============================================
def test_chat_with_actions():
    """Vérifie que /chat renvoie des actions quand approprié"""
    payload = {
        "query": "Je veux recharger 50dh pour le 0661234567",
        "session_id": "test_api_actions",
        "context": "Accueil"
    }
    r = requests.post(f"{API_BASE}/chat", json=payload)
    
    assert r.status_code == 200
    data = r.json()
    assert "actions" in data
    assert isinstance(data["actions"], list)
    # Le bot devrait proposer au moins une action
    print(f"✅ Chat Actions OK — Actions reçues: {len(data['actions'])}")

# =============================================
# TEST 4 : Feedback Endpoint
# =============================================
def test_feedback_endpoint():
    """Vérifie que /feedback enregistre bien un retour"""
    payload = {
        "session_id": "test_api_feedback",
        "query": "Comment recharger ?",
        "response": "Vous pouvez recharger via l'app.",
        "is_positive": True,
        "context": "Recharge"
    }
    r = requests.post(f"{API_BASE}/feedback", json=payload)
    
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "success"
    print(f"✅ Feedback Endpoint OK — Feedback positif enregistré")

# =============================================
# TEST 5 : Stats Endpoint
# =============================================
def test_stats_endpoint():
    """Vérifie que /stats renvoie les métriques"""
    r = requests.get(f"{API_BASE}/stats")
    
    assert r.status_code == 200
    data = r.json()
    assert "total_messages_processed" in data
    assert "active_sessions" in data
    print(f"✅ Stats OK — Messages traités: {data['total_messages_processed']}")

# =============================================
# TEST 6 : Requête invalide (query vide)
# =============================================
def test_empty_query_handling():
    """Vérifie que l'API gère une requête avec un espace"""
    payload = {
        "query": " ",
        "session_id": "test_empty",
        "context": "Accueil"
    }
    r = requests.post(f"{API_BASE}/chat", json=payload)
    
    # L'API ne devrait pas crasher (200 ou 422 sont acceptables)
    assert r.status_code in [200, 422]
    print(f"✅ Empty Query Handling OK — Status: {r.status_code}")


if __name__ == "__main__":
    if not api_is_running():
        print("❌ L'API n'est pas lancée ! Faites: python src/integration/api.py")
        exit(1)
    
    print("🚀 Lancement des tests API...\n")
    test_health_endpoint()
    test_chat_endpoint()
    test_chat_with_actions()
    test_feedback_endpoint()
    test_stats_endpoint()
    test_empty_query_handling()
    print("\n✨ Tous les tests API sont passés !")
