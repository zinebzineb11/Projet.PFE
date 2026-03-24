import streamlit as st
import os
import json
import subprocess
from src.chatbot.ingest_knowledge import ingest_data

def render_ai_management():
    st.title("Pilotage & IA")
    
    st.header("1. Synchronisation et Maintenance")
    
    col_l, col_r = st.columns(2)
    with col_l:
        st.subheader("Analyse des retours")
        if st.button("Lancer l'analyse du pipeline", use_container_width=True):
            with st.spinner("Analyse en cours..."):
                subprocess.run(["python", "src/integration/pipeline_orchestrator.py"])
                st.success("Analyse terminée !")
            
    with col_r:
        st.subheader("Indexation")
        if st.button("Mettre à jour la base vectorielle", use_container_width=True):
            with st.spinner("Mise à jour de l'index..."):
                ingest_data()
                st.success("Indexation terminée !")

    # Section 2. Suggestions FAQ (Masquée temporairement)
    # st.divider()
    # st.header("2. Suggestions FAQ (IA)")
    # ... code masqué ...

    st.divider()
    st.header("3. Gestion de la base de connaissances")
    with open("data/faq_orange.txt", "r", encoding="utf-8") as f:
        full_faq = f.read()
    
    st.write("Édition directe du fichier source (FAQ)")
    edited_faq = st.text_area("Éditeur de texte", full_faq, height=300, label_visibility="collapsed")
    if st.button("Enregistrer les modifications"):
        with open("data/faq_orange.txt", "w", encoding="utf-8") as f:
            f.write(edited_faq)
        ingest_data()
        st.success("Modifications enregistrées et base ré-indexée !")
