import pandas as pd
from google_play_scraper import Sort, reviews, app
import os
import re

def clean_text(text):
    """Nettoyage de base pour les tests et le scraping"""
    if not text:
        return ""
    # Enlever les caractères spéciaux mais garder l'arabe et les accents
    text = re.sub(r'[^\w\s\u0600-\u06FFàâçéèêëîïôûùüÿñæœ]', ' ', text)
    # Enlever les espaces multiples
    text = re.sub(r'\s+', ' ', text).strip()
    return text

# Configuration pour Max it - Orange Maroc
APP_ID = 'com.orange.meditel.mediteletmoi' 
LANG = 'fr'
COUNTRY = 'ma'
OUTPUT_FILE = os.path.join("data", "raw", "reviews.csv")

def scrape_reviews(app_id=APP_ID, lang=LANG, country=COUNTRY):
    """Récupère les avis depuis le Play Store"""
    print(f"Extraction des avis pour {app_id}...")
    result, _ = reviews(
        app_id,
        lang=lang,
        country=country,
        sort=Sort.NEWEST,
        count=500
    )
    return result

def save_to_csv(result, filename=OUTPUT_FILE):
    """Sauvegarde les résultats dans un fichier CSV"""
    if result:
        df = pd.DataFrame(result)
        os.makedirs(os.path.dirname(filename), exist_ok=True)
        df.to_csv(filename, index=False, encoding='utf-8')
        print(f"✅ {len(result)} avis sauvegardés dans {filename}")
    else:
        print("❌ Aucun avis à sauvegarder.")

def scrape_maxit():
    res = scrape_reviews()
    save_to_csv(res)

if __name__ == "__main__":
    scrape_maxit()