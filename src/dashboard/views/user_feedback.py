import streamlit as st
import os
import json
import pandas as pd

def render_user_feedback():
    st.title("Retours Clients (App Mobile)")
    f_path = "data/processed/user_feedback.jsonl"
    
    if os.path.exists(f_path):
        fbs = []
        with open(f_path, "r", encoding="utf-8") as f:
            for l in f: fbs.append(json.loads(l))
        df_fb = pd.DataFrame(fbs)
        
        # Formatage de la date et heure
        df_fb['time'] = pd.to_datetime(df_fb['timestamp'], unit='s').dt.strftime('%d/%m/%Y %H:%M')
        
        col1, col2 = st.columns(2)
        total = len(df_fb)
        pos = len(df_fb[df_fb['sentiment'] == 'Positif'])
        pos_perc = (pos / total) * 100 if total > 0 else 0
        
        col1.metric("Taux de Satisfaction", f"{pos_perc:.1f}%")
        col2.metric("Total des Feedbacks", total)
        
        st.write("---")
        st.subheader("Historique des Interactions")
        
        # Renommage pour plus de clarté
        view_df = df_fb[['time', 'query', 'response', 'sentiment', 'context']].copy()
        view_df = view_df.rename(columns={
            'time': 'Date/Heure',
            'query': 'Question de l\'utilisateur',
            'response': 'Réponse du Chatbot',
            'sentiment': 'Feedback',
            'context': 'Écran de l\'App'
        })
        
        st.dataframe(
            view_df.sort_values('Date/Heure', ascending=False), 
            use_container_width=True,
            hide_index=True,
            height=500
        )
    else:
        st.info("Aucun feedback enregistré pour le moment. Testez le chat sur l'application mobile.")
