import streamlit as st
import pandas as pd
import os
from src.chatbot.rag_chatbot import load_db

@st.cache_data
def load_reviews():
    path = os.path.join("data", "processed", "reviews_with_sentiment.csv")
    if os.path.exists(path):
        return pd.read_csv(path)
    return None

def get_chatbot_db():
    return load_db()
