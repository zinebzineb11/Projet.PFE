"""
Script de Valorisation Croisée (Axe 4) - 100% IA Driven
"""

import os
import pandas as pd
import json
import re
from langchain_groq import ChatGroq
from dotenv import load_dotenv

load_dotenv()

# Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
SENTIMENT_FILE = os.path.join("data", "processed", "reviews_with_sentiment.csv")
INTERNAL_FEEDBACK_FILE = os.path.join("data", "processed", "user_feedback.jsonl")
FAQ_FILE = os.path.join("data", "faq_orange.txt")
OUTPUT_SUGGESTIONS = os.path.join("data", "processed", "faq_suggestions.json")

def load_negative_reviews():
    all_negatives = []
    
    # 1. Avis Play Store
    if os.path.exists(SENTIMENT_FILE):
        df = pd.read_csv(SENTIMENT_FILE)
        neg_play = df[df['sentiment'] == 'Négatif'].copy()
        # On utilise 'reason' ou 'content' comme texte de base
        neg_play['text_to_analyze'] = neg_play['reason'].fillna(neg_play['content'])
        neg_play['source_type'] = 'Play Store'
        all_negatives.append(neg_play[['text_to_analyze', 'source_type']])
    
    # 2. Feedback Interne (Like/Dislike)
    if os.path.exists(INTERNAL_FEEDBACK_FILE):
        try:
            with open(INTERNAL_FEEDBACK_FILE, "r", encoding="utf-8") as f:
                internal_data = [json.loads(line) for line in f]
            df_internal = pd.DataFrame(internal_data)
            if not df_internal.empty:
                neg_internal = df_internal[df_internal['sentiment'] == 'Négatif'].copy()
                neg_internal['text_to_analyze'] = neg_internal['query']
                neg_internal['source_type'] = 'Chatbot Feedback'
                all_negatives.append(neg_internal[['text_to_analyze', 'source_type']])
        except Exception as e:
            print(f"Erreur lecture feedback interne : {e}")

    if not all_negatives:
        return None
        
    return pd.concat(all_negatives, ignore_index=True)

def extract_main_issues(negatives_df, top_n=5):
    """Identifie les problèmes majeurs en croisant Play Store et Feedback Chatbot"""
    texts = negatives_df['text_to_analyze'].dropna().tolist()
    if not texts: return []

    llm = ChatGroq(temperature=0, model_name="llama-3.1-8b-instant", groq_api_key=GROQ_API_KEY)
    # Échantillonnage
    sample_text = "\n- ".join(texts[:60])
    
    prompt = f"""Voici une liste de problèmes signalés par les clients Orange Maroc (Avis Play Store et retours directs du Chatbot) :
    {sample_text}
    
    TA MISSION : Identifier les 5 thèmes de problèmes les plus fréquents ou bloquants.
    RÈGLE : Ta réponse doit être UNIQUEMENT une liste de thèmes séparés par des virgules.
    Format : Theme 1, Theme 2, Theme 3...
    """
    try:
        response = llm.invoke(prompt)
        content = response.content.strip()
        # Nettoyage si l'IA a mis des tirets ou des retours à la ligne
        content = content.replace('\n', ',').replace('-', '').replace('*', '')
        themes = [t.strip() for t in content.split(',') if len(t.strip()) > 3]
        
        # On s'assure de ne pas prendre des phrases d'introduction
        themes = [t for t in themes if "thèmes" not in t.lower() and "voici" not in t.lower()]
        
        print(f"✓ Thèmes identifiés par l'IA : {themes[:top_n]}")
        return themes[:top_n]
    except Exception as e:
        print(f"Erreur extraction : {e}")
        return ["Connexion App", "Recharge solde", "Service Client"]

def load_faq():
    if not os.path.exists(FAQ_FILE): return ""
    with open(FAQ_FILE, 'r', encoding='utf-8') as f:
        return f.read().lower()

def generate_llm_faq_entry(theme, reviews_df):
    """Génère une Q&A pour le chatbot basée sur un thème"""
    llm = ChatGroq(temperature=0.7, model_name="llama-3.1-8b-instant", groq_api_key=GROQ_API_KEY)
    
    # On cherche des exemples concrets pour le contexte
    keyword = theme.split()[0] if theme else ""
    relevant_samples = reviews_df[reviews_df['text_to_analyze'].str.contains(keyword, case=False, na=False)]
    samples = "\n- ".join(relevant_samples['text_to_analyze'].head(3).tolist())
    
    prompt = f"""Génère une FAQ Orange Maroc pour le thème précis : {theme}. 
    Avis clients réels pour inspiration :
    {samples}
    
    CONSIGNE : Réponds UNIQUEMENT avec une Question (Q:) et une Réponse (R:).
    Format :
    Q: [La question client]
    R: [La solution Orange]"""
    
    try:
        return llm.invoke(prompt).content
    except:
        return f"Q: Problème {theme}?\nR: Contactez le 121."

def save_suggestions(themes, reviews_df, faq_content):
    final_suggestions = []
    print(f"\n🤖 Création de solutions pour {len(themes)} sujets critiques...")

    for theme in themes:
        # On vérifie si le thème n'est pas déjà dans la FAQ
        if theme.lower() not in faq_content:
            ai_content = generate_llm_faq_entry(theme, reviews_df)
            
            # Extraction propre Q/R
            q = theme
            r = ai_content
            if "Q:" in ai_content and "R:" in ai_content:
                parts = ai_content.split("R:")
                q = parts[0].replace("Q:", "").strip()
                r = parts[1].strip()

            final_suggestions.append({
                "theme": theme,
                "question": q,
                "reponse": r
            })

    from datetime import datetime
    output_data = {
        "generated_at": datetime.now().strftime("%d/%m/%Y %H:%M"),
        "total_negative_reviews": len(reviews_df),
        "themes_analyzed": len(themes),
        "suggestions": final_suggestions
    }
    with open(OUTPUT_SUGGESTIONS, 'w', encoding='utf-8') as f:
        json.dump(output_data, f, ensure_ascii=False, indent=4)
    print(f"✓ Suggestions sauvegardées dans {OUTPUT_SUGGESTIONS}")

def main():
    print("\n" + "="*50)
    print("BOUCLE DE FEEDBACK (AXE 4) - IA DRIVEN")
    print("="*50)
    
    df = load_negative_reviews()
    if df is None or len(df) == 0: 
        print("Aucun avis négatif trouvé.")
        return

    themes = extract_main_issues(df)
    faq = load_faq()
    save_suggestions(themes, df, faq)

if __name__ == "__main__":
    main()
