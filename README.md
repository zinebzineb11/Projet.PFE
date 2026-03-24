#  Chatbot Intelligent Orange Maroc — Max it

> PFE : Benchmark, conception et développement d'un chatbot intelligent intégré aux parcours digitaux, enrichi par l'analyse automatique des feedback clients.

## Architecture

```
src/
├── chatbot/           # RAG Chatbot (ChromaDB + LLM)
├── analysis/          # Sentiment Analysis + Topic Modeling
├── data_collection/   # Play Store Scraper + Data Cleaning
├── integration/       # FastAPI API + Pipeline + Feedback Loop
├── dashboard/         # Streamlit Admin Dashboard
└── utils/             # Logger
mobile-app/            # React Native / Expo (Max it POC)
tests/                 # Unit & Integration Tests
```

## Prérequis

- **Python 3.11+**
- **Node.js 18+** et **npm**
- **Git**
- Un compte **Groq** (gratuit) : https://console.groq.com
- *(Optionnel)* **Docker** & **Docker Compose**
- *(Optionnel)* **Redis** pour la persistance des sessions
- *(Optionnel)* **Ollama** pour le mode local (on-premise)

## Installation Complète (depuis zéro)

### 1. Cloner le projet

```bash
git clone https://github.com/TON_USERNAME/projetPFE.git
cd projetPFE
```

### 2. Configurer l'environnement Python

```bash
# Créer un environnement virtuel
python -m venv venv

# Activer l'environnement
# Windows :
venv\Scripts\activate
# Mac/Linux :
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt
```

### 3. Configurer les variables d'environnement

```bash
# Copier le template
cp .env.example .env

# Éditer le fichier .env et ajouter ta clé Groq
# GROQ_API_KEY=gsk_TA_CLE_ICI
```

### 4. Initialiser la base de connaissances (ChromaDB)

```bash
python src/chatbot/ingest_knowledge.py
```

### 5. Lancer le Backend (API)

```bash
python src/integration/api.py
# → API disponible sur http://localhost:8000
```

### 6. Lancer le Dashboard Admin (dans un autre terminal)

```bash
streamlit run src/dashboard/app.py
# → Dashboard disponible sur http://localhost:8501
```

### 7. Lancer l'Application Mobile (dans un autre terminal)

```bash
cd mobile-app
npm install
npx expo start
# → Scanner le QR code avec l'app Expo Go sur ton téléphone
```

> **Important** : Dans `mobile-app/src/constants/api.js`, remplacer l'IP par celle de ta machine :
> ```js
> export const API_BASE_URL = "http://TON_IP_LOCALE:8000";
> ```
> Pour trouver ton IP : `ipconfig` (Windows) ou `ifconfig` (Mac/Linux).

## Lancement avec Docker (Alternative)

```bash
docker-compose up --build
# → API sur http://localhost:8000
# → Dashboard sur http://localhost:8501
```

## Lancer les Tests

```bash
# Tests du chatbot (nécessite ChromaDB + clé Groq)
python -m pytest tests/test_chatbot.py -v

# Tests NLP (hors ligne)
python -m pytest tests/test_nlp.py -v

# Tests API (nécessite que l'API soit lancée)
python -m pytest tests/test_api.py -v
```

## Lancer le Pipeline de Données

```bash
# Pipeline complet : Scraping → Nettoyage → Sentiment → Topics → FAQ Suggestions
python src/integration/pipeline_orchestrator.py
```

## Technologies

| Composant | Technologie |
|---|---|
| LLM | Llama 3.3 70B (via Groq Cloud ou Ollama Local) |
| RAG | ChromaDB + paraphrase-multilingual-MiniLM-L12-v2 |
| Backend | FastAPI + Redis |
| Mobile | React Native / Expo |
| Dashboard | Streamlit + Plotly |
| NLP | TF-IDF + NMF + LLM Sentiment Analysis |
| Auth | JWT (python-jose) |
| Déploiement | Docker Compose |
