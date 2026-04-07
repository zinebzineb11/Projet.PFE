from fastapi import FastAPI, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
import sys
import os
import re
import json

# Ajout du dossier racine au path pour les imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from src.chatbot.rag_chatbot import load_db, get_llm_response

from fastapi.middleware.cors import CORSMiddleware
from jose import JWTError, jwt
from datetime import datetime, timedelta
import time
import psutil

# ============================================================
# CONFIGURATION
# ============================================================
app = FastAPI(title="Orange PFE - Chatbot API", version="2.1")

# --- MONITORING ---
start_time = time.time()
msg_count = 0

# --- JWT CONFIG ---
SECRET_KEY = os.getenv("JWT_SECRET", "orange-maxit-pfe-secret-key-2025")
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 24

# --- SECURITY ---
security = HTTPBearer()

# --- USERS FILE ---
USERS_FILE = os.path.join("data", "users.json")

def load_users():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

def save_users(users):
    os.makedirs(os.path.dirname(USERS_FILE), exist_ok=True)
    with open(USERS_FILE, "w", encoding="utf-8") as f:
        json.dump(users, f, ensure_ascii=False, indent=2)

# Ajout du middleware CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Chargement de la DB au démarrage
if os.path.exists(os.path.join("data", "chroma_db")):
    db = load_db()
else:
    db = None

# ============================================================
# AUTH HELPERS
# ============================================================
def create_token(phone: str, name: str):
    expire = datetime.utcnow() + timedelta(hours=TOKEN_EXPIRE_HOURS)
    payload = {
        "sub": phone,
        "name": name,
        "exp": expire
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        phone = payload.get("sub")
        if phone is None:
            raise HTTPException(status_code=401, detail="Token invalide")
        return {"phone": phone, "name": payload.get("name", "Client Orange")}
    except JWTError:
        raise HTTPException(status_code=401, detail="Token expiré ou invalide")

# ============================================================
# MODÈLES DE DONNÉES
# ============================================================
class LoginRequest(BaseModel):
    phone: str
    code: str  # Le code SMS (ex: 1234)

class RegisterRequest(BaseModel):
    phone: str
    name: str

class TokenResponse(BaseModel):
    token: str
    name: str
    phone: str

class ChatRequest(BaseModel):
    query: str
    session_id: str = "default"
    context: str = "Accueil"

class ChatResponse(BaseModel):
    response: str
    actions: list = []
    quick_replies: list = [] 
    session_id: str
    confidence: float = 0.0
    sources: list = []

class FeedbackRequest(BaseModel):
    session_id: str
    query: str
    response: str
    is_positive: bool
    context: str = "Accueil"

# ============================================================
# ENDPOINTS PUBLICS
# ============================================================

@app.get("/")
def read_root():
    return {"status": "Orange Chatbot API is online", "version": "2.1", "uptime": round(time.time() - start_time, 2)}

@app.get("/health")
def health_check():
    """Vérifie l'état de santé des composants."""
    return {
        "status": "success" if db is not None else "degraded",
        "database": "online" if db is not None else "offline",
        "llm_mode": os.getenv("CHAT_MODE", "cloud"),
        "timestamp": time.time()
    }

@app.get("/stats")
def get_stats():
    """Donne les métriques pour le dashboard."""
    return {
        "messages_count": msg_count,
        "uptime_seconds": int(time.time() - start_time),
        "cpu_usage": psutil.cpu_percent(),
        "ram_usage": psutil.virtual_memory().percent,
        "active_sessions": 1  # Simplifié pour le PFE
    }

@app.post("/login")
def login(request: LoginRequest):
    """
    Simule une connexion Orange Max it.
    """
    users = load_users()
    user = next((u for u in users if u["phone"] == request.phone), None)
    if not user:
        user = {"phone": request.phone, "name": f"Client {request.phone[-4:]}", "created_at": datetime.now().isoformat()}
        users.append(user)
        save_users(users)

    if not re.match(r'^\d{4,6}$', request.code):
        raise HTTPException(status_code=400, detail="Code SMS invalide")

    token = create_token(user["phone"], user["name"])
    return TokenResponse(token=token, name=user["name"], phone=user["phone"])

# ============================================================
# ENDPOINTS PROTÉGÉS
# ============================================================

@app.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest, user: dict = Depends(get_current_user)):
    global msg_count
    msg_count += 1
    if db is None:
        raise HTTPException(status_code=500, detail="Database Offline")
    
    try:
        result = get_llm_response(db, request.query, context=request.context, session_id=request.session_id)
        raw_text = result["text"]

        # Remove any inline [ACTION:...] tags from the displayed text
        clean_text = re.sub(r'\[ACTION:.*?\]', '', raw_text, flags=re.DOTALL).strip()

        # Actions come directly from the state machine result (parcours_service)
        # Fall back to parsing inline tags for RAG responses
        actions = result.get("actions", [])
        if not actions:
            matches = re.findall(r'\[ACTION:\s*(\{.*?\})\s*\]', raw_text, re.DOTALL)
            for match in matches:
                try:
                    actions.append(json.loads(match.replace("'", '"').strip()))
                except Exception as e:
                    print(f"[WARN] Action JSON invalide : {match} -> {e}")

        quick_replies = result.get("quick_replies", [])

        return ChatResponse(
            response=clean_text,
            actions=actions,
            quick_replies=quick_replies,
            session_id=request.session_id,
            confidence=result["confidence"],
            sources=result["sources"]
        )
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"\n[CRITICAL ERROR] Le serveur a crashé :\n{error_trace}")
        raise HTTPException(
            status_code=500, 
            detail={"message": str(e), "trace": error_trace}
        )

@app.post("/feedback")
def feedback_endpoint(request: FeedbackRequest, user: dict = Depends(get_current_user)):
    feedback_file = os.path.join("data", "feedback.json")
    feedback_data = {
        "timestamp": datetime.now().isoformat(),
        "user_phone": user["phone"],
        "session_id": request.session_id,
        "query": request.query,
        "response": request.response,
        "is_positive": request.is_positive,
        "context": request.context
    }
    
    feedbacks = []
    if os.path.exists(feedback_file):
        try:
            with open(feedback_file, "r", encoding="utf-8") as f:
                feedbacks = json.load(f)
        except: feedbacks = []
    
    feedbacks.append(feedback_data)
    with open(feedback_file, "w", encoding="utf-8") as f:
        json.dump(feedbacks, f, ensure_ascii=False, indent=2)
        
    return {"status": "success", "message": "Feedback enregistré"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
