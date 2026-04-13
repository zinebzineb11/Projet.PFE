import os
from dotenv import load_dotenv
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import SentenceTransformerEmbeddings
from langchain_groq import ChatGroq
import redis
import json

load_dotenv()

DB_DIR = os.path.join("data", "chroma_db")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_KEY_CHAT = os.getenv("GROQ_API_KEY_CHAT", GROQ_API_KEY)
CHAT_MODE = os.getenv("CHAT_MODE", "cloud")
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")

# --- REDIS or dict fallback ---
try:
    r = redis.Redis(host=REDIS_HOST, port=6379, db=0, decode_responses=True, socket_connect_timeout=2)
    r.ping()
    print("[OK] Connecte a Redis")
except Exception:
    from collections import defaultdict
    r = defaultdict(list)

MAX_HISTORY = 6


def get_session_history(session_id: str) -> list:
    """Returns the last MAX_HISTORY messages for this session."""
    if isinstance(r, dict):
        return r[session_id][-MAX_HISTORY:]
    raw = r.get(f"session:{session_id}")
    return json.loads(raw)[-MAX_HISTORY:] if raw else []


def add_to_history(session_id: str, role: str, content: str) -> None:
    """Appends a message to session history and trims to MAX_HISTORY."""
    history = get_session_history(session_id)
    history.append({"role": role, "content": content})
    history = history[-MAX_HISTORY:]
    if isinstance(r, dict):
        r[session_id] = history
    else:
        r.set(f"session:{session_id}", json.dumps(history), ex=3600)


def set_session_language(session_id: str, lang: str) -> None:
    """Saves the user's language preference to Redis with 1h expiry."""
    if isinstance(r, dict):
        r[f"lang:{session_id}"] = lang
    else:
        r.set(f"lang:{session_id}", lang, ex=3600)


def get_session_language(session_id: str) -> str:
    """Gets the user's language preference. Defaults to Darija."""
    if isinstance(r, dict):
        return r.get(f"lang:{session_id}", "Darija")
    val = r.get(f"lang:{session_id}")
    return val if val else "Darija"


def load_db():
    """Loads the ChromaDB vector database. Returns None on failure."""
    if not os.path.exists(DB_DIR):
        print("[WARN] Base de données introuvable.")
        return None
    try:
        embedding_function = SentenceTransformerEmbeddings(
            model_name="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
        )
        db = Chroma(persist_directory=DB_DIR, embedding_function=embedding_function)
        print("[OK] Base ChromaDB chargée.")
        return db
    except Exception as e:
        print(f"[WARN] Erreur chargement ChromaDB: {e}")
        return None


def get_llm_response(db, query: str, context: str = "Accueil", session_id: str = "default") -> dict:
    """
    Main chatbot function. Handles:
    1. Language selection gate (first message)
    2. Recharge parcours state machine (deterministic)
    3. Normal RAG + LLM flow for all other queries
    """
    history = get_session_history(session_id)

    # ------------------------------------------------------------------
    # STEP 0 — Language selection gate (only on very first message)
    # ------------------------------------------------------------------
    if not history:
        query_lower = query.strip().lower()
        if any(kw in query_lower for kw in ["français", "francais", "f", "fr"]):
            lang = "Français"
        elif any(kw in query_lower for kw in ["darija", "d", "darja", "arabe"]):
            lang = "Darija"
        else:
            lang = None

        if lang is None:
            return {
                "text": "Bonjour ! Marhaba ! 👋\nDans quelle langue préférez-vous continuer ?",
                "quick_replies": [
                    {"label": "Français", "value": "Français"},
                    {"label": "Darija",   "value": "Darija"},
                ],
                "actions": [],
                "confidence": 1.0,
                "sources": ["Système"],
            }

        set_session_language(session_id, lang)
        add_to_history(session_id, "user", lang)

        if lang == "Français":
            welcome = "C'est noté ! Sur quoi puis-je vous aider ?"
            replies = [
                {"label": "Recharger ma ligne",  "value": "recharge"},
                {"label": "Payer ma facture",    "value": "facture"},
                {"label": "La Fibre d'Orange",   "value": "fibre"},
                {"label": "Autre chose",         "value": "autre"},
            ]
        else:
            welcome = "Wakha ! Fash n9der n3awnk lyouma ?"
            replies = [
                {"label": "T3bi2a (Recharge)",   "value": "recharge"},
                {"label": "Nkhales lfactura",    "value": "facture"},
                {"label": "La Fibre d'Orange",   "value": "fibre"},
                {"label": "Sou2al akhar",        "value": "autre"},
            ]

        add_to_history(session_id, "assistant", welcome)
        return {
            "text": welcome,
            "quick_replies": replies,
            "actions": [],
            "confidence": 1.0,
            "sources": ["Système"],
        }

    # ------------------------------------------------------------------
    # PARCOURS CHECK — deterministic state machine
    # ------------------------------------------------------------------
    from src.chatbot.parcours_service import (
        is_recharge_trigger,
        is_facture_trigger,
        get_parcours_state,
        handle_parcours,
    )

    language = get_session_language(session_id)
    parcours = get_parcours_state(session_id)

    if "paiement validé" in query.lower() or "paiement facture validé" in query.lower():
        if parcours.get("active"):
            return handle_parcours(session_id, query, language)
        else:
            return {
                "text": "", # Silence pour éviter les doublons
                "quick_replies": [],
                "actions": [],
                "confidence": 1.0,
                "sources": ["System"]
            }

    if parcours.get("active") or is_recharge_trigger(query) or is_facture_trigger(query):
        parcours_result = handle_parcours(session_id, query, language)
        if parcours_result is not None:
            add_to_history(session_id, "user", query)
            add_to_history(session_id, "assistant", parcours_result.get("text", ""))
            return parcours_result
        # None = parcours didn't handle it → fall through to RAG

    # ------------------------------------------------------------------
    # NORMAL RAG + LLM FLOW
    # ------------------------------------------------------------------
    try:
        llm = ChatGroq(
            temperature=0,
            groq_api_key=GROQ_API_KEY_CHAT,
            model_name="llama-3.3-70b-versatile",
        )
    except Exception as e:
        print(f"[ERR] LLM Init: {e}")
        llm = None

    rag_context = ""
    confidence_score = 0.5
    if db:
        try:
            docs_and_scores = db.similarity_search_with_score(query, k=2)
            rag_context = "\n".join([d[0].page_content for d in docs_and_scores])
            if docs_and_scores:
                confidence_score = round(1.0 / (1.0 + docs_and_scores[0][1]), 2)
        except Exception:
            rag_context = ""

    history_text = "\n".join([f"{m['role'].upper()}: {m['content']}" for m in history])

    prompt = f"""Tu es l'assistant de l'application Max it d'Orange Maroc.
Reponds de facon courte et professionnelle. Utilise la langue de l'utilisateur.

CONNAISSANCES FAQ :
{rag_context}

HISTORIQUE :
{history_text}

REQUETE : {query}
ASSISTANT :"""

    try:
        if llm:
            response = llm.invoke(prompt)
            final_text = response.content.strip()
            add_to_history(session_id, "user", query)
            add_to_history(session_id, "assistant", final_text)
            return {
                "text": final_text,
                "quick_replies": [],
                "actions": [],
                "confidence": confidence_score,
                "sources": ["FAQ Orange"],
            }
    except Exception as e:
        return {
            "text": f"Désolé, une erreur s'est produite : {str(e)}",
            "quick_replies": [],
            "actions": [],
            "confidence": 0.0,
            "sources": [],
        }

    return {
        "text": "Désolé, le service est temporairement indisponible.",
        "quick_replies": [],
        "actions": [],
        "confidence": 0.0,
        "sources": [],
    }
