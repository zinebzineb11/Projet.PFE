import os
import pandas as pd
from langchain_groq import ChatGroq
from dotenv import load_dotenv

load_dotenv()

def get_ai_insights(reviews_df):
    """Génère un résumé intelligent des avis négatifs"""
    
    # On filtre les avis négatifs et on prend un échantillon représentatif
    neg_reviews = reviews_df[reviews_df['sentiment'] == 'Négatif']['cleaned_content'].dropna().tolist()
    
    if not neg_reviews:
        return "Aucun avis négatif détecté pour le moment. Félicitations !"
    
    # On limite le nombre d'avis pour ne pas dépasser le contexte LLM (échantillon de 20 max)
    sample_size = min(20, len(neg_reviews))
    sample_text = "\n- ".join(neg_reviews[:sample_size])
    
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return "Erreur : Clé API Groq manquante pour l'analyse IA."
        
    llm = ChatGroq(temperature=0.3, model_name="llama-3.3-70b-versatile", groq_api_key=api_key)
    
    prompt = f"""Tu es un analyste expert en expérience client (UX) pour Orange Maroc.
Voici une liste d'avis négatifs d'utilisateurs sur l'application "Max it" :
- {sample_text}

CONSIGNE :
1. Résume en 3 points clés les principaux problèmes techniques ou fonctionnels.
2. Propose 2 recommandations concrètes pour les équipes de développement d'Orange.
3. Sois très précis et professionnel. 

RÉPONSE EN FRANÇAIS :"""

    try:
        response = llm.invoke(prompt)
        return response.content
    except Exception as e:
        return f"Erreur lors de la génération de l'insight : {e}"

if __name__ == "__main__":
    # Test rapide
    path = os.path.join("data", "processed", "reviews_with_sentiment.csv")
    if os.path.exists(path):
        df = pd.read_csv(path)
        print("Génération de l'insight IA...")
        print(get_ai_insights(df))
    else:
        print("Erreur : Fichier d'analyse manquant.")
