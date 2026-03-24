import pandas as pd
import os
import json
import time
from langchain_groq import ChatGroq
from dotenv import load_dotenv

# Charge les variables d'environnement
load_dotenv()

# Configuration
INPUT_FILE = os.path.join("data", "processed", "reviews_cleaned.csv")
OUTPUT_FILE = os.path.join("data", "processed", "reviews_with_sentiment.csv")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# Initialisation du LLM 
llm = ChatGroq(
    temperature=0, 
    model_name="llama-3.3-70b-versatile", 
    groq_api_key=GROQ_API_KEY
)

def analyze_sentiment(text, current_idx, total_count, retries=3):
    """Analyse avec Groq Cloud (plus lent mais ne consomme pas d'espace disque)"""
    if not isinstance(text, str) or len(text.strip()) < 3:
        return 0, "Neutre", "Texte trop court"
    
    if not GROQ_API_KEY:
        return 0, "Neutre", "Clé API Groq manquante"

    # Print progress to terminal
    print(f"[{current_idx}/{total_count}] Analyse de : {text[:50]}...")

    prompt = f"""
    Analyse le sentiment de cet avis client sur l'application Orange Money Maroc (Français ou Darija) :
    "{text}"
    
    Réponds UNIQUEMENT au format JSON :
    {{
        "sentiment": "Positif" ou "Négatif" ou "Neutre",
        "score": (entre -1.0 et 1.0),
        "raison": "explication courte"
    }}
    """
    
    for attempt in range(retries):
        try:
            # Respect du Rate Limit (RPM 30)
            time.sleep(2.0) 
            
            response = llm.invoke(prompt)
            content = response.content.strip()
            
            # Extraction du JSON
            if "{" in content and "}" in content:
                start = content.find("{")
                end = content.rfind("}") + 1
                content = content[start:end]
            
            res = json.loads(content)
            return res.get("score", 0), res.get("sentiment", "Neutre"), res.get("raison", "N/A")
            
        except Exception as e:
            if "429" in str(e):
                time.sleep(5)
                continue
            return 0, "Neutre", f"Erreur: {str(e)}"
                
    return 0, "Neutre", "Échec"

def run_analysis():
    if not os.path.exists(INPUT_FILE):
        print(f"Erreur : Le fichier {INPUT_FILE} n'existe pas.")
        return

    df = pd.read_csv(INPUT_FILE)
    
    # Désactivation du mode démo pour l'analyse réelle
    limit_mode = False
    if limit_mode:
        df = df.head(15)
    
    total = len(df)
    print(f"🚀 Démarrage de l'analyse réelle sur {total} avis.")
    print("--------------------------------------------------")
    
    # On utilise une boucle for classique pour voir l'avancement proprement
    results = []
    STOP_FLAG = os.path.join("data", "stop_analysis.flag")
    
    for i, row in df.iterrows():
        # Vérification du bouton "STOP" (via un fichier flag)
        if os.path.exists(STOP_FLAG):
            print("\n🛑 ARRÊT FORCÉ DEMANDÉ PAR L'UTILISATEUR.")
            os.remove(STOP_FLAG)
            break
            
        res = analyze_sentiment(row['cleaned_content'], i+1, total)
        results.append(res)
    
    # Conversion en DataFrame et fusion
    res_df = pd.DataFrame(results, columns=['polarity', 'sentiment', 'reason'])
    df[['polarity', 'sentiment', 'reason']] = res_df
    
    print(f"Sauvegarde des résultats dans {OUTPUT_FILE}...")
    df.to_csv(OUTPUT_FILE, index=False, encoding='utf-8')
    
    print("\n✅ Analyse terminée avec succès !") 
    print(df['sentiment'].value_counts())

if __name__ == "__main__":
    run_analysis()