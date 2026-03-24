import streamlit as st
import os
import sys

# Ajout du dossier racine au path pour les imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

# Imports des styles et utilitaires
from src.dashboard.styles.styles import apply_custom_css
from src.dashboard.views.scraping_analysis import render_scraping_analysis
from src.dashboard.views.chat_sandbox import render_chat_sandbox
from src.dashboard.views.performance import render_performance
from src.dashboard.views.user_feedback import render_user_feedback
from src.dashboard.views.live_logs import render_live_logs
from src.dashboard.views.ai_management import render_ai_management

# 1. Configuration de la page
st.set_page_config(page_title="Orange Control Center", layout="wide")

# 2. Application du style
apply_custom_css()

# 3. Sidebar Navigation
st.sidebar.image("https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Orange_logo.svg/1200px-Orange_logo.svg.png", width=100)
st.sidebar.title("Admin Console")

pages = {
    "Analyse du Scraping": render_scraping_analysis,
    "Assistant (Test)": render_chat_sandbox,
    "Retours Clients (App)": render_user_feedback,
    "Pilotage & IA": render_ai_management
}

selection = st.sidebar.selectbox("Navigation", list(pages.keys()))

# 4. Rendu de la page sélectionnée
pages[selection]()

# 5. Footer Sidebar
st.sidebar.divider()
st.sidebar.caption("© 2025 Orange PFE - Admin Control Center")
