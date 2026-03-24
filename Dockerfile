# Utiliser une image Python légère
FROM python:3.11-slim

# Éviter la génération de fichiers .pyc et activer le logging immédiat
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Installer les dépendances système nécessaires
RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Créer le répertoire de travail
WORKDIR /app

# Copier les fichiers de dépendances
COPY requirements.txt .

# Installer les dépendances Python avec un timeout étendu
RUN pip install --no-cache-dir --default-timeout=1000 -r requirements.txt

# Copier tout le projet
COPY . .

# Créer les dossiers de données s'ils n'existent pas
RUN mkdir -p data/raw data/processed data/chroma_db logs

# Exposer les ports pour FastAPI (8000) et Streamlit (8501)
EXPOSE 8000
EXPOSE 8501

# Commande par défaut (utilisera docker-compose pour choisir le service)
CMD ["python", "src/integration/api.py"]
