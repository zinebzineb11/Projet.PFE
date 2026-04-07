import sys
import os
from dotenv import load_dotenv

# Ajout du dossier racine pour les imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from src.chatbot.rag_chatbot import load_db, get_llm_response

load_dotenv()

print("Tentative de chargement de la base de données...")
db = load_db()

if db is None:
    print("[ERR] La base de données n'a pas pu être chargée. Le dossier 'data/chroma_db' est-il présent sur le disque C: ?")
else:
    print("[OK] Base de données chargée !")
    print("Tentative de discussion avec Llama-3...")
    try:
        response = get_llm_response(db, "Bonjour, je veux recharger ma ligne", session_id="diagnostic_test")
        print("[SUCCÈS] Réponse de l'IA :")
        print(response)
    except Exception as e:
        print(f"[ERR] Le cerveau de l'IA a crashé : {str(e)}")
