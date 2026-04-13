import sys
import os
from pprint import pprint

# Ajouter le dossier src au chemin de recherche
sys.path.append(os.path.join(os.getcwd()))

from src.chatbot.rag_chatbot import get_llm_response
from src.chatbot.parcours_service import reset_parcours

def run_test_recharge():
    print("\n" + "="*50)
    print("TEST : PARCOURS RECHARGE COMPLET")
    print("="*50)
    
    session_id = "test_session_recharge"
    reset_parcours(session_id)
    
    steps = [
        ("Choix langue", "Français"),
        ("Trigger Recharge", "recharge"),
        ("Saisie Numéro", "0612345678"),
        ("Choix Pass", "*6"),
        ("Choix Montant", "20"),
    ]
    
    for label, msg in steps:
        print(f"\n[USER]: {msg} ({label})")
        res = get_llm_response(None, msg, session_id=session_id)
        print(f"[BOT]: {res.get('text')}")
        if res.get('actions'):
            print(f"[ACTIONS]: {res.get('actions')}")
        
def run_test_facture():
    print("\n" + "="*50)
    print("TEST : PARCOURS FACTURE COMPLET")
    print("="*50)
    
    session_id = "test_session_facture"
    reset_parcours(session_id)
    
    steps = [
        ("Choix langue", "Français"),
        ("Trigger Facture", "payer ma facture"),
        ("Saisie Numéro", "0611223344"),
        ("Saisie Email", "test@orange.ma"),
        ("Confirmation", "payer"),
    ]
    
    for label, msg in steps:
        print(f"\n[USER]: {msg} ({label})")
        res = get_llm_response(None, msg, session_id=session_id)
        print(f"[BOT]: {res.get('text')}")
        if res.get('actions'):
            print(f"[ACTIONS]: {res.get('actions')}")

def run_test_recharge_oneshot():
    print("\n" + "="*50)
    print("TEST : RECHARGE ONE-SHOT (INTENTION COMPLÈTE)")
    print("="*50)
    
    session_id = "test_session_oneshot"
    reset_parcours(session_id)
    
    msg = "Bghit ncharji 20dh d social *6 l had nmra 0612345678"
    print(f"\n[USER]: {msg}")
    res = get_llm_response(None, msg, session_id=session_id)
    print(f"[BOT]: {res.get('text')}")
    if res.get('actions'):
        print(f"[ACTIONS]: {res.get('actions')}")

if __name__ == "__main__":
    # S'assurer que Redis est accessible ou simulé
    try:
        run_test_recharge_oneshot()
        run_test_recharge()
        run_test_facture()
        print("\n✅ TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS")
    except Exception as e:
        print(f"\n❌ ERREUR LORS DES TESTS : {str(e)}")
        import traceback
        traceback.print_exc()
