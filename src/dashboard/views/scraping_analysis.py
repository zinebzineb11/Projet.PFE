import streamlit as st
import pandas as pd
import plotly.express as px
from ..utils.data_loader import load_reviews

def render_scraping_analysis():
    st.title("Analyse des Avis Clients (Play Store)")
    df = load_reviews()
    
    if df is not None:
        # Ligne de métriques épurée (sans deltas % et sans émojis)
        col1, col2, col3, col4 = st.columns(4)
        col1.metric("Total des avis", len(df))
        
        pos = len(df[df['sentiment'] == 'Positif'])
        neg = len(df[df['sentiment'] == 'Négatif'])
        
        col2.metric("Avis Positifs", pos)
        col3.metric("Avis Négatifs", neg)
        
        # Explication : La note moyenne est calculée à partir des scores (1 à 5) 
        # donnés par les utilisateurs sur le Play Store.
        avg_score = df['score'].mean()
        col4.metric("Note Client Moyenne", f"{avg_score:.1f}/5")

        # Mise en page : Supprimer le graphe de droite (Évolution) et centrer le Pie Chart
        st.write("---")
        c_left, c_mid, c_right = st.columns([1, 2, 1])
        with c_mid:
            st.subheader("Répartition des Sentiments")
            fig = px.pie(df, names='sentiment', color='sentiment', 
                         color_discrete_map={'Positif':'#2ECC71', 'Négatif':'#E74C3C', 'Neutre':'#BDC3C7'},
                         hole=0.4)
            st.plotly_chart(fig, use_container_width=True)
            
        st.write("---")
        st.subheader("Liste des Avis Clients Négatifs")
        
        # Sélection et formatage des données
        view_df = df[df['sentiment'] == 'Négatif'][['at', 'content', 'score']].copy()
        
        # Convertir la date en format plus lisible (ex: 10 Mars 2026)
        view_df['at'] = pd.to_datetime(view_df['at']).dt.strftime('%d/%m/%Y %H:%M')
        
        # Renommage des colonnes pour le dashboard
        view_df = view_df.rename(columns={
            'at': 'Date de l\'avis', 
            'content': 'Message du Client', 
            'score': 'Note (1-5)'
        })
        
        # Affichage avec une barre de recherche intégrée (Streamlit le fait par défaut)
        # On utilise une hauteur fixe pour que ça ne prenne pas toute la page
        st.dataframe(
            view_df, 
            use_container_width=True, 
            hide_index=True,
            height=400 
        )
    else:
        st.warning("Aucune donnée de scraping trouvée. Veuillez lancer la synchronisation des données.")
