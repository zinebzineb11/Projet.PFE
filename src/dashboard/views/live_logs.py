import streamlit as st

def render_live_logs():
    st.title("📜 Surveillance des Conversations")
    from src.chatbot.rag_chatbot import r
    sessions = []
    if isinstance(r, dict): sessions = list(r.keys())
    else: sessions = [k.replace("session:", "") for k in r.keys("session:*")]
    
    if sessions:
        sid = st.selectbox("Choisir une session active", sessions)
        from src.chatbot.rag_chatbot import get_session_history
        h = get_session_history(sid)
        for m in h:
            role_label = "**Utilisateur**" if m['role']=='user' else "**Bot**"
            st.write(f"{role_label} : {m['content']}")
    else:
        st.info("Aucune session en cours.")
