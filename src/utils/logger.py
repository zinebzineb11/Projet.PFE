import logging
import os
from datetime import datetime

# Création du dossier de logs s'il n'existe pas
LOG_DIR = "logs"
if not os.path.exists(LOG_DIR):
    os.makedirs(LOG_DIR)

# Configuration du format des logs
log_filename = os.path.join(LOG_DIR, f"pipeline_{datetime.now().strftime('%Y%m%d')}.log")

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(log_filename, encoding='utf-8'),
        logging.StreamHandler()
    ]
)

def get_logger(name):
    """Retourne un logger configuré pour un module spécifique"""
    return logging.getLogger(name)
