import os
import sys

# Ajout du dossier racine au path pour les imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from src.data_collection.playstore_scraper import scrape_reviews, save_to_csv, APP_ID, LANG, COUNTRY, OUTPUT_FILE as RAW_FILE
from src.data_collection.cleaner import process_reviews, OUTPUT_FILE as CLEANED_FILE
from src.analysis.sentiment_analysis import run_analysis
from src.analysis.topic_modeling import run_topic_modeling
from src.utils.logger import get_logger
from src.integration.feedback_loop import main as run_feedback_loop

logger = get_logger("Orchestrator")

def run_full_pipeline():
    """
    Exécute toute la chaîne de traitement de données :
    """
    logger.info("="*50)
    logger.info("DÉMARRAGE DU PIPELINE DE SYNCHRONISATION GLOBAL")
    logger.info("="*50)

    # 1. Scraping
    logger.info("--- ÉTAPE 1 : Scraping Play Store ---")
    reviews = scrape_reviews(APP_ID, LANG, COUNTRY)
    if reviews:
        save_to_csv(reviews, RAW_FILE)
    else:
        logger.warning("[-] Aucun avis récupéré.")
        return False

    # 2. Cleaning
    logger.info("--- ÉTAPE 2 : Nettoyage NLP ---")
    process_reviews(RAW_FILE, CLEANED_FILE)

    # 3. Sentiment Analysis
    logger.info("--- ÉTAPE 3 : Analyse de Sentiments (LLM Llama 3) ---")
    run_analysis()

    # 4. Topic Modeling
    logger.info("--- ÉTAPE 4 : Topic Modeling (NMF) ---")
    run_topic_modeling()

    # 5. Feedback Loop
    logger.info("--- ÉTAPE 5 : Génération de Suggestions FAQ ---")
    run_feedback_loop()

    logger.info("="*50)
    logger.info("PIPELINE TERMINÉ AVEC SUCCÈS - SYSTÈME À JOUR")
    logger.info("="*50)
    
    return True

if __name__ == "__main__":
    run_full_pipeline()
