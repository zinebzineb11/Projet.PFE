import os
from dotenv import load_dotenv
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import SentenceTransformerEmbeddings
from langchain_groq import ChatGroq

# Charge le fichier .env automatiquement
load_dotenv()

# Configuration
DB_DIR = os.path.join("data", "chroma_db")

# --- CLÉS API GROQ ---
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
# Clé dédiée au chatbot (avec fallback sur la clé principale si absente)
GROQ_API_KEY_CHAT = os.getenv("GROQ_API_KEY_CHAT", GROQ_API_KEY)

# --- CONFIGURATION DU MODE ---
# "cloud" pour Groq (Vitesse), "local" pour Ollama (Sécurité/Souveraineté)
CHAT_MODE = os.getenv("CHAT_MODE", "cloud")

# --- HISTORIQUE (Redis pour les sessions) ---
import redis
import json

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")

try:
    # On tente localhost d'abord pour le mode sans Docker
    r = redis.Redis(host=REDIS_HOST, port=6379, db=0, decode_responses=True, socket_connect_timeout=2)
    r.ping()
    print(f"[OK] Connecte a Redis ({REDIS_HOST})")
except:
    print("Redis local absent, utilisation d'un dictionnaire (RAM)")
    from collections import defaultdict
    r = defaultdict(list)

MAX_HISTORY = 6

def get_session_history(session_id):
    if isinstance(r, dict):
        return r[session_id][-MAX_HISTORY:]
    
    # Depuis Redis
    history = r.get(f"session:{session_id}")
    return json.loads(history)[-MAX_HISTORY:] if history else []

def add_to_history(session_id, role, content):
    history = get_session_history(session_id)
    history.append({"role": role, "content": content})
    # Garder les MAX_HISTORY derniers messages
    history = history[-MAX_HISTORY:]
    
    if isinstance(r, dict):
        r[session_id] = history
    else:
        r.set(f"session:{session_id}", json.dumps(history), ex=3600) # Expire après 1h

def load_db():
    if not os.path.exists(DB_DIR):
        print(f"Erreur : La base de données {DB_DIR} n'existe pas. Lancez d'abord ingest_knowledge.py")
        return None

    # On utilise toujours le même embedding pour la recherche
    embedding_function = SentenceTransformerEmbeddings(model_name="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
    db = Chroma(persist_directory=DB_DIR, embedding_function=embedding_function)
    return db

def get_llm_response(db, query, context="Accueil", session_id="default"):
    """
    Génère une réponse avec RAG, historique de session et contexte de page.
    """
    print(f"[START] get_llm_response pour '{query[:20]}...'")
    
    # 0. Initialisation du LLM pour le raffinement et la réponse
    try:
        if CHAT_MODE == "local":
            from langchain_ollama import ChatOllama
            llm = ChatOllama(model="llama3.2:latest", temperature=0, base_url="http://localhost:11434")
        else:
            llm = ChatGroq(temperature=0, groq_api_key=GROQ_API_KEY_CHAT, model_name="llama-3.3-70b-versatile")
    except Exception as e:
        print(f"Erreur Init LLM: {str(e)}")
        llm = None

    # 1. Nettoyage et Raffinement Darija
    actual_query = query
    if query.startswith("[CONTEXTE:"):
        parts = query.split("]", 1)
        actual_query = parts[1].strip()
        if not context or context == "Accueil":
            context = parts[0].replace("[CONTEXTE:", "").strip()
    
    # 2. Recherche Vectorielle (RAG)
    search_query = actual_query
    print(f"[DB] [STEP 2] Recherche Vectorielle (ChromaDB)...")
    try:
        docs_and_scores = db.similarity_search_with_score(search_query, k=3)
        docs = [doc for doc, score in docs_and_scores]
        
        rag_context = ""
        sources = []
        
        if docs_and_scores:
            rag_context = "\n".join([doc.page_content for doc in docs])
            sources = [doc.metadata.get('source', 'FAQ Orange') for doc in docs]
            best_distance = docs_and_scores[0][1]
            
            # Formule pour convertir distance L2 en score 0-1
            # Plus la distance est petite, plus la confiance est haute
            confidence_score = round(1.0 / (1.0 + best_distance), 2)
            print(f"RAG trouve: {len(docs)} docs. (Distance: {best_distance:.4f}, Confiance: {confidence_score})")
        else:
            rag_context = "Aucune information pertinente trouvée dans la FAQ Orange Maroc."
            confidence_score = 0.0
            print(f"RAG: Aucun doc pertinent.")
    except Exception as e:
        print(f"Erreur RAG: {str(e)}")
        rag_context = "Erreur de recherche vectorielle."
        confidence_score = 0.0
        sources = ["Erreur Système"]

    # 4. Historique de session (Mémoire court-terme)
    print(f"[HIST] [STEP 3] Recuperation Historique...")
    history = get_session_history(session_id)
    history_text = "\n".join([f"{m['role'].upper()}: {m['content']}" for m in history])

    # 5. Prompt Engineering (Orange Brand Voice - Bilinguisme Natif)
    prompt = f"""Tu es l'assistant intelligent 'Max it' d'Orange Maroc. 
Tu es un expert du service client au Maroc.

DIRECTIVES DE LANGUE (IMPORTANT):
1. Analyse la langue de l'utilisateur.
2. Si l'utilisateur dit "Bonjour", "Hi", "Hello" ou "Salut", RÉPONDS EXCLUSIVEMENT EN FRANÇAIS.
3. Si l'utilisateur parle Darija (ou mélange), réponds en DARIJA MAROCAINE NATURELLE.
4. Si l'utilisateur parle Français, reste en Français professionnel.

CONTEXTE TECHNIQUE (FAQ ORANGE - SOURCE UNIQUE):
{rag_context}
(Note : L'app 'Max it' a été simplifiée pour se concentrer sur :
- Recharge & Facture : Parcours de 6 étapes (Ident, Catalog, Selection, Paiement, Saisie Carte, Code SMS).
- Boutique : Achat de Cartes SIM, eSIM et Smartphones.
- Wallet : Gestion du compte Orange Money, Solde et Transfert d'argent.
- Fibre : Éligibilité technique pour l'offre Fibre d'Orange.)

FORMATION - PARCOURS :
1. Numéro : Le client doit fournir un numéro mobile valide (06... ou 07...).
2. Pass/Services : Choix du montant ou de la facture.
3. Paiement : Choix du mode (Carte Bancaire obligatoire).
4. Sécurité : Le client doit ensuite saisir ses coordonnées de carte ET son code de vérification SMS (3D-Secure).

HISTORIQUE:
{history_text if history_text else "Conversation débutée."}

PAGE ACTUELLE: {context}

RÈGLES D'ACTION (CRITIQUE):
1. NAVIGATION : [ACTION: {{"type": "NAVIGATE", "data": {{"target": "Recharge" | "Facture" | "Wallet" | "Boutique" | "Fibre"}}}}]]
2. AUTO-REMPLISSAGE : [ACTION: {{"type": "SET_FIELDS", "data": {{"num": "X", "montant": "X", "pass": "X"}}}}]]
3. GUIDAGE : Si PAGE ACTUELLE est 'Recharge' ou 'Fibre', demande le numéro/nom ou propose les services.

EXEMPLES:
- "Bghit ncharji 20dh *6" -> [ACTION: {{"type": "NAVIGATE", "data": {{"target": "Recharge"}}}}]] [ACTION: {{"type": "SET_FIELDS", "data": {{"montant": "20", "pass": "*6"}}}}]]
- (Si sur recharge sans numéro) : "Veuillez saisir votre numéro Orange pour commencer."
- "Bghit nchouf la fibre orange" -> [ACTION: {{"type": "NAVIGATE", "data": {{"target": "Fibre"}}}}]]

USER QUERY: {actual_query}

ASSISTANT:"""

    # 6. Appel au LLM et traitement de la réponse
    print(f"[LLM] [STEP 4] Appel LLM ({CHAT_MODE})...")
    try:
        # On définit des valeurs par défaut pour éviter tout crash au return
        final_text = "Désolé, je rencontre une difficulté technique pour répondre."
        
        if llm:
            response = llm.invoke(prompt)
            if response and hasattr(response, 'content'):
                final_text = response.content.strip()
            
            # Nettoyage des préfixes éventuels du modèle
            final_text = final_text.replace("ASSISTANT:", "").replace("Assistant:", "").strip()
            
            # Sauvegarde dans la session (Mémoire)
            add_to_history(session_id, "user", actual_query)
            add_to_history(session_id, "assistant", final_text)
            print(f"[OK] [STEP 4 OK] Reponse generee.")
        
        return {
            "text": final_text,
            "confidence": round(confidence_score, 2),
            "sources": list(set(sources)) if sources else ["FAQ Orange"]
        }

    except Exception as e:
        import traceback
        print(f"Erreur lors de l'appel LLM:")
        traceback.print_exc()
        return {
            "text": f"Désolé, j'ai une erreur technique: {str(e)}", 
            "confidence": 0.0, 
            "sources": ["Système"]
        }

def get_response(db, query):
    response_data = get_llm_response(db, query, context="Dashboard", session_id="streamlit_user")
    return response_data.get("text", "Une erreur est survenue.")

def chat():
    db = load_db()
    if db is None:
        return

    print("\n--- CHATBOT ORANGE (EXPERT NATIF) ---")
    print("Posez votre question (ou tapez 'quit' pour quitter)\n")
    
    while True:
        query = input("\nVous : ")
        if query.lower() in ['quit', 'exit', 'q']:
            break
        
        print("Bot Reflection...", end="\r")
        response_data = get_llm_response(db, query, context="Console", session_id="cli_user")
        print(f"Bot ({response_data['confidence']*100}%): {response_data['text']}\n")

if __name__ == "__main__":
    chat()
