import streamlit as st

def apply_custom_css():
    st.markdown("""
        <style>
            .main { background-color: #f8f9fa; }
            
            /* Style pour les KPIs (st.metric) */
            [data-testid="stMetric"] {
                background-color: #ffffff;
                padding: 20px !important;
                border-radius: 12px !important;
                box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important;
                border-left: 5px solid #FF7900 !important;
                transition: transform 0.3s ease;
            }
            
            [data-testid="stMetric"]:hover {
                transform: translateY(-5px);
            }

            [data-testid="stMetricLabel"] {
                font-size: 1.1rem !important;
                color: #4a4a4a !important;
                font-weight: 600 !important;
            }
            
            [data-testid="stMetricValue"] {
                font-size: 2.2rem !important;
                color: #FF7900 !important;
            }

            .orange-text { color: #FF7900; font-weight: bold; }
            h1, h2, h3 { color: #000000; }
        </style>
        """, unsafe_allow_html=True)
