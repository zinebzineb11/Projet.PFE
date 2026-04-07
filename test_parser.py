import re
import ast
import json

raw_text = 'Merci de nous avoir fourni votre numéro de téléphone, 0601020304. \n\n[ACTION: {"type": "SET_FIELDS", "data": {"num": "0601020304", "step": 2}}]\n\nQuel type de pass souhaitez-vous ? \n[QUICK_REPLIES: ["Pass Internet", "Pass Appels", "Pass Réseaux Sociaux"]]'

clean_text = re.sub(r'\[ACTION:.*?\]', '', raw_text, flags=re.DOTALL)
        
# Extraction Quick Replies générées par le LLM
quick_replies = []
qr_match = re.search(r'\[QUICK_REPLIES:\s*(\[.*?\])\s*\]', raw_text, re.DOTALL)
if qr_match:
    try:
        parsed = ast.literal_eval(qr_match.group(1))
        if isinstance(parsed, list):
            quick_replies.extend(parsed)
    except Exception as e:
        print(f"[WARN] Error parsing QUICK_REPLIES: {e}")

clean_text = re.sub(r'\[QUICK_REPLIES:.*?\]', '', clean_text, flags=re.DOTALL).strip()

print("Clean text:", clean_text)
print("Quick replies:", quick_replies)
