import streamlit as st
import requests

def render_performance():
    st.title("📈 Métriques en Temps Réel")
    try:
        health = requests.get("http://localhost:8000/health", timeout=1).json()
        stats = requests.get("http://localhost:8000/stats", timeout=1).json()
        
        c1, c2, c3 = st.columns(3)
        c1.metric("Total Messages", stats["total_messages_processed"])
        c2.metric("Sessions Uniques", stats["active_sessions"])
        c3.metric("Uptime Serveur", health["uptime"])
        
        st.success(f"Backend API : Connecté ({health['llm_mode'].upper()})")
    except:
        st.error("L'API Backend (port 8000) ne répond pas.")
        st.info("Lancez 'python src/integration/api.py' pour activer le monitoring.")
