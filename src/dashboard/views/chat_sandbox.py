import streamlit as st
from ..utils.data_loader import get_chatbot_db
from src.chatbot.rag_chatbot import get_llm_response

def render_chat_sandbox():
    st.title("🤖 Sandbox de Test Chatbot")
    
    if "messages" not in st.session_state:
        st.session_state.messages = []

    for message in st.session_state.messages:
        with st.chat_message(message["role"]):
            st.markdown(message["content"])

    if prompt := st.chat_input("Testez une question (ex: Darija)..."):
        st.session_state.messages.append({"role": "user", "content": prompt})
        with st.chat_message("user"):
            st.markdown(prompt)

        db = get_chatbot_db()
        with st.chat_message("assistant"):
            if db:
                with st.spinner("Réflexion Groq/RAG..."):
                    res = get_llm_response(db, prompt, session_id="admin_test")
                    response = res["text"]
                    st.markdown(response)
                    st.caption(f"Confiance: {res['confidence']*100}% | Sources: {', '.join(res['sources'])}")
            else:
                response = "Erreur: Base vectorielle absente."
                st.error(response)
            
        st.session_state.messages.append({"role": "assistant", "content": response})
