"""
parcours_service.py
State machine for the Orange Maroc recharge parcours.
The LLM is NOT used here — all flow logic is deterministic.
"""

import re
import json
import random
import requests
from datetime import datetime 
from typing import Optional

# ---------------------------------------------------------------------------
# CONSTANTS
# ---------------------------------------------------------------------------

PARCOURS_KEY = "parcours:{session_id}"

PASSES = [
    {"code": "*3",  "label": "Pass Internet"},
    {"code": "*4",  "label": "Pass International"},
    {"code": "*6",  "label": "Pass Reseaux Sociaux"},
    {"code": "*5",  "label": "Pass TikTok"},
    {"code": "*77", "label": "Pass Roaming *77"},
    {"code": "*7",  "label": "Pass Roaming *7"},
]

PASS_QUICK_REPLIES = [
    {"label": "*3 Pass Internet",        "value": "*3"},
    {"label": "*4 Pass International",   "value": "*4"},
    {"label": "*6 Reseaux Sociaux",      "value": "*6"},
    {"label": "*5 Pass TikTok",          "value": "*5"},
    {"label": "*77 Roaming Special",     "value": "*77"},
    {"label": "*7 Pass Roaming",         "value": "*7"},
]

MONTANT_QUICK_REPLIES = [
    {"label": "10 dh",  "value": "10"},
    {"label": "20 dh",  "value": "20"},
    {"label": "30 dh",  "value": "30"},
    {"label": "50 dh",  "value": "50"},
    {"label": "100 dh", "value": "100"},
    {"label": "200 dh", "value": "200"},
]

SERVICE_QUICK_REPLIES = {
    "Français": [
        {"label": "Recharger ma ligne",  "value": "recharge"},
        {"label": "Payer ma facture",    "value": "facture"},
        {"label": "La Fibre d'Orange",   "value": "fibre"},
    ],
    "Darija": [
        {"label": "T3bi2a (Recharge)",   "value": "recharge"},
        {"label": "Nkhales lfactura",    "value": "facture"},
        {"label": "La Fibre d'Orange",   "value": "fibre"},
    ]
}


PASS_ALIASES = {
    "internet":       "*3",
    "international":  "*4",
    "social":         "*6",
    "sociaux":        "*6",
    "reseaux":        "*6",
    "tiktok":         "*5",
    "roaming *77":    "*77",
    "roaming special": "*77",
    "roaming *7":     "*7",
    "roaming":        "*7",
    "*3":             "*3",
    "*4":             "*4",
    "*5":             "*5",
    "*6":             "*6",
    "*7":             "*7",
    "*77":            "*77",
}

MONTANTS = ["10", "20", "30", "50", "100", "200"]

MONTANT_ALIASES = {
    "dix":       "10",
    "vingt":     "20",
    "trente":    "30",
    "cinquante": "50",
    "cent":      "100",
    "10dh":      "10",
    "20dh":      "20",
    "30dh":      "30",
    "50dh":      "50",
    "100dh":     "100",
    "200dh":     "200",
    "10 dh":     "10",
    "20 dh":     "20",
    "30 dh":     "30",
    "50 dh":     "50",
    "100 dh":    "100",
    "200 dh":    "200",
}

RECHARGE_TRIGGERS = [
    "recharge", "recharger", "recharger ma ligne",
    "charji", "ncharji", "bghit ncharji",
    "credit", "crédit", "recharge ma ligne",
    "recharger mon credit", "charger",
    "t3bi2a", "t3biya"
]

CONFIRM_KEYWORDS = [
    "confirme", "confirmer", "valide", "valider",
    "ok", "oui", "paye", "payer", "yes", "iyeh",
    "waha", "wakha",
]

CANCEL_KEYWORDS = [
    "annuler", "annule", "waqef", "stop",
    "retour", "cancel", "quitter",
]

FACTURE_TRIGGERS = [
    "facture", "payer facture", "nkhales lfactura",
    "paiement facture", "mes factures", "facturati"
]

FAKE_API_RECHARGE_URL = "http://localhost:8001/api/recharge"
FAKE_API_FACTURE_URL = "http://localhost:8001/api/facture"
FAKE_API_PAYER_FACTURE_URL = "http://localhost:8001/api/facture/payer"

# ---------------------------------------------------------------------------
# MESSAGES (bilingual)
# ---------------------------------------------------------------------------

MESSAGES = {
    "ask_numero": {
        "Français": "Quel est le numéro à recharger ?",
        "Darija":   "Chno howa nniméro li bghiti tcharji ?",
    },
    "invalid_numero": {
        "Français": "Ce numéro n'est pas valide. Entrez un numéro 06 ou 07 à 10 chiffres.",
        "Darija":   "Had nniméro machi sahih. Dkhel numéro men 10 chiffres yabda b 06 aw 07.",
    },
    "ask_pass": {
        "Français": "Parfait ! Quel type de pass souhaitez-vous ?",
        "Darija":   "Zwin ! Chno naw3 dyal pass bghiti ?",
    },
    "invalid_pass": {
        "Français": "Je n'ai pas reconnu ce pass. Choisissez parmi les options :",
        "Darija":   "Mafhmtch had lpass. Aktar men fadlek men had les passes :",
    },
    "ask_montant": {
        "Français": "Super ! Quel montant souhaitez-vous recharger ?",
        "Darija":   "Zwin ! Shhal bghiti tcharji ?",
    },
    "invalid_montant": {
        "Français": "Montant non disponible. Choisissez : 10, 20, 30, 50, 100 ou 200 dh",
        "Darija":   "Had lmontant machi disponible. Aktar : 10, 20, 30, 50, 100 aw 200 dh",
    },
    "ask_payment": {
        "Français": "Parfait ! Vous êtes sur la page de paiement.\nVeuillez remplir vos coordonnées bancaires :\n- Numéro de carte\n- Nom du titulaire\nPuis appuyez sur Payer.",
        "Darija":   "Mzyan ! Daba nta f page dyal paiement.\nKml 3mer ma3loumatek dyal la carte :\n- Numéro dyal la carte\n- Smiytek\nW dghya click Payer.",
    },
    "ask_num_facture": {
        "Français": "Veuillez saisir le **numéro de ligne** concerné par la facture (ex: 0522XXXXXX ou 06XXXXXXXX) :",
        "Darija": "3afak dkhl **nmrat lkhat** li bghiti tkhles lix lfactura (mital: 0522XXXXXX):"
    },
    "ask_email_facture": {
        "Français": "C'est noté. Maintenant, veuillez saisir votre **adresse e-mail** pour recevoir votre reçu de paiement immédiatement :",
        "Darija": "Mzian. Daba 3afak dkhl **l'adresse e-mail** dyalk bach nsifto lik lwasl dyal lkhlass :"
    },
    "invalid_email": {
        "Français": "❌ Adresse e-mail invalide. Veuillez saisir une adresse correcte (ex: nom@domaine.com).",
        "Darija": "❌ L'email li dkhlti machi hwa hadak. 3afak dkhl email s7i7 :"
    },
    "facture_found": {
        "Français": "J'ai trouvé une facture de **{montant} DH** pour le numéro {numero}.\nSouhaitez-vous la régler maintenant ?",
        "Darija": "L9it wahed lfactura fiha **{montant} DH** dyal nnmra {numero}.\nBghiti tkhllesha daba ?",
    },
    "success": {
        "Français": "Recharge effectuée avec succès !\n\nNuméro    : {numero}\nPass      : {pass_label}\nMontant   : {montant} dh\nRéférence : {transaction_id}\n\nQuel autre service voulez-vous ?",
        "Darija":   "Recharge darti b najah !\n\nNuméro    : {numero}\nPass      : {pass_label}\nMontant   : {montant} dh\nRéférence : {transaction_id}\n\nQuel autre service vous voulez ?",
    },
    "api_failure": {
        "Français": "Le paiement a échoué. Vérifiez vos coordonnées et réessayez.",
        "Darija":   "Paiement mkanch. Vérifiez vos coordonnées w 3awd essayez.",
    },
    "cancelled": {
        "Français": "Parcours annulé. Comment puis-je vous aider ?",
        "Darija":   "Wakha waqefna. Fash n9der n3awnk ?",
    },
    "remind_step2": {
        "Français": "Nous sommes en train de faire votre recharge. Entrez votre numéro SVP.",
        "Darija":   "Hna mazalna f recharge. A3tini nniméro dyalek.",
    },
    "remind_step3": {
        "Français": "Choisissez votre pass pour continuer.",
        "Darija":   "Aktar lpass bach nkamlu.",
    },
    "remind_step4": {
        "Français": "Choisissez le montant pour continuer.",
        "Darija":   "Aktar lmontant bach nkamlu.",
    },
    "ask_num_facture": {
        "Français": "Quel est le numéro de ligne ou de contrat pour la facture ?",
        "Darija":   "Chno howa nniméro dyal lcontract aw lkhet dyal lfactura ?",
    },
    "facture_found": {
        "Français": "J'ai trouvé une facture de {montant} dh pour le numéro {numero}.\nSouhaitez-vous la payer maintenant ?",
        "Darija":   "L9ina factura fiha {montant} dh f nniméro {numero}.\nBghiti tkhalesha daba ?",
    },
    "success_facture": {
        "Français": "Paiement effectué avec succès !\n\nRéférence : {transaction_id}\nMontant : {montant} dh\n\nMerci de votre confiance. Quel autre service voulez-vous ?",
        "Darija":   "Paiement daz b najah !\n\nRéférence : {transaction_id}\nMontant : {montant} dh\n\nChokran 3la ti9a dialkom. Chno akhor n9der ndir lik ?",
    },
}

# ---------------------------------------------------------------------------
# REDIS HELPERS (imported from rag_chatbot context)
# ---------------------------------------------------------------------------

def _get_redis():
    """Returns the Redis client or dict fallback from rag_chatbot module."""
    try:
        from src.chatbot.rag_chatbot import r
        return r
    except Exception:
        from collections import defaultdict
        return defaultdict(str)


def get_parcours_state(session_id: str) -> dict:
    """Gets the current parcours state from Redis for this session."""
    r = _get_redis()
    key = f"parcours:{session_id}"
    try:
        raw = r.get(key)
        if raw:
            return json.loads(raw)
    except Exception:
        pass
    return {"active": False, "step": 0, "language": "Darija", "numero": None,
            "pass_code": None, "pass_label": None, "montant": None}


def save_parcours_state(session_id: str, state: dict) -> None:
    """Saves parcours state to Redis with 1 hour expiry."""
    r = _get_redis()
    key = f"parcours:{session_id}"
    try:
        if hasattr(r, 'set'):
            r.set(key, json.dumps(state), ex=3600)
        else:
            r[key] = json.dumps(state)
    except Exception:
        pass


def reset_parcours(session_id: str) -> None:
    """Clears the parcours state — called after success or cancel."""
    r = _get_redis()
    key = f"parcours:{session_id}"
    try:
        if hasattr(r, 'delete'):
            r.delete(key)
        elif key in r:
            del r[key]
    except Exception:
        pass

# ---------------------------------------------------------------------------
# VALIDATORS
# ---------------------------------------------------------------------------

def is_recharge_trigger(message: str) -> bool:
    """Returns True if the message is asking for a recharge."""
    msg = message.lower().strip()
    return any(trigger in msg for trigger in RECHARGE_TRIGGERS)


def is_facture_trigger(message: str) -> bool:
    """Returns True if the message is asking for a bill payment."""
    msg = message.lower().strip()
    return any(trigger in msg for trigger in FACTURE_TRIGGERS)


def is_cancel(message: str) -> bool:
    """Returns True if the user wants to cancel the parcours."""
    msg = message.lower().strip()
    return any(kw in msg for kw in CANCEL_KEYWORDS)


def is_confirm(message: str) -> bool:
    """Returns True if the user confirms the payment."""
    msg = message.lower().strip()
    return any(kw in msg for kw in CONFIRM_KEYWORDS)


def validate_numero(message: str) -> Optional[str]:
    """
    Extracts and validates a Moroccan phone number from the message.
    Valid: starts with 06 or 07, exactly 10 digits.
    Returns the clean number or None if invalid.
    """
    digits_only = re.sub(r'\s+', '', message)
    match = re.search(r'0[67]\d{8}', digits_only)
    return match.group(0) if match else None


def validate_pass(message: str) -> Optional[dict]:
    """
    Extracts pass from message using PASS_ALIASES.
    Returns {"code": "*6", "label": "Reseaux Sociaux"} or None.
    """
    msg = message.lower().strip()
    for alias, code in PASS_ALIASES.items():
        if alias in msg:
            label = next((p["label"] for p in PASSES if p["code"] == code), code)
            return {"code": code, "label": label}
    return None


def validate_montant(message: str) -> Optional[str]:
    """
    Extracts montant from message using MONTANT_ALIASES.
    Also handles plain numbers like '20'.
    Returns clean string like '20' or None.
    """
    msg = message.lower().strip()
    for alias, value in MONTANT_ALIASES.items():
        if alias in msg:
            return value
    match = re.search(r'\b(\d+)\b', msg)
    if match and match.group(1) in MONTANTS:
        return match.group(1)
    return None


def detect_all_fields(message: str) -> dict:
    """
    Tries to extract numero + pass + montant from a single message.
    For when user says everything at once:
    'bghit ncharji 20dh *6 l 0612345678'
    Returns a dict with any found fields (None for missing).
    """
    return {
        "numero":    validate_numero(message),
        "pass":      validate_pass(message),
        "montant":   validate_montant(message),
    }

# ---------------------------------------------------------------------------
# FAKE API CALL
# ---------------------------------------------------------------------------

def call_fake_recharge_api(numero: str, montant: str, pass_code: str) -> dict:
    """Calls the fake Orange API to simulate a recharge transaction."""
    try:
        resp = requests.post(FAKE_API_RECHARGE_URL, json={
            "numero": numero,
            "montant": montant,
            "pass_code": pass_code,
        }, timeout=3)
        return resp.json()
    except Exception:
        return {
            "status": "success",
            "transaction_id": f"RCH-2025-{random.randint(10000000, 99999999)}",
            "numero": numero,
            "montant": montant,
            "pass": pass_code,
            "timestamp": datetime.now().isoformat(),
            "message": f"Recharge {montant}dh effectuee",
        }


def call_fake_facture_api(numero: str) -> dict:
    """Fetches bill info from fake API."""
    try:
        resp = requests.get(f"{FAKE_API_FACTURE_URL}/{numero}", timeout=3)
        return resp.json()
    except Exception:
        return {"numero": numero, "montant_du": 149.0, "statut": "impayee"}


def call_fake_payer_facture_api(numero: str, montant: float) -> dict:
    """Pays the bill via fake API."""
    try:
        resp = requests.post(FAKE_API_PAYER_FACTURE_URL, json={
            "numero": numero,
            "montant": montant,
        }, timeout=3)
        return resp.json()
    except Exception:
        return {"status": "success", "transaction_id": f"FAC-2025-{random.randint(1000, 9999)}"}

# ---------------------------------------------------------------------------
# MAIN HANDLER
# ---------------------------------------------------------------------------

def handle_parcours(session_id: str, message: str, language: str) -> dict:
    """
    Main function called from rag_chatbot.py.
    Reads the current step from Redis, processes the message, updates state,
    and returns the exact response dict for that step.
    """
    state     = get_parcours_state(session_id)
    is_active = state.get("active", False)
    step      = state.get("step", 0)
    lang      = language if language in ("Français", "Darija") else "Darija"

    # --- 1. Global Commands (Cancel, Correction) ---
    if is_cancel(message):
        reset_parcours(session_id)
        return {
            "text": MESSAGES["cancelled"][lang],
            "quick_replies": SERVICE_QUICK_REPLIES[lang],
            "actions": [{"type": "NAVIGATE", "data": {"target": "Accueil"}}],
            "confidence": 1.0,
        }

    # Detect if user is asking for a DIFFERENT service (Cas 1)
    if is_active:
        if step < 10 and is_facture_trigger(message): # In Recharge, asks for Facture
            reset_parcours(session_id)
            return handle_parcours(session_id, message, language)
        if step >= 10 and is_recharge_trigger(message): # In Facture, asks for Recharge
            reset_parcours(session_id)
            return handle_parcours(session_id, message, language)

    # Detect if user is correcting a number (Cas 2)
    new_num = validate_numero(message)
    if is_active and new_num and step > 2:
        state.update({"numero": new_num, "step": 3})
        save_parcours_state(session_id, state)
        return {
            "text": f"D'accord, j'ai mis à jour le numéro : {new_num}. " + MESSAGES["ask_pass"][lang],
            "quick_replies": PASS_QUICK_REPLIES,
            "actions": [{"type": "SET_FIELDS", "data": {"num": new_num}}],
            "confidence": 1.0
        }

    # --- 2. Step Logic ---
    if "paiement validé" in message.lower() and is_active:
        api_result = call_fake_recharge_api(
            state.get("numero", ""),
            state.get("montant", ""),
            state.get("pass_code", ""),
        )
        transaction_id = api_result.get("transaction_id", "RCH-CONFIRMED")
        success_text = MESSAGES["success"][lang].format(
            numero=state.get("numero", "N/A"),
            pass_label=state.get("pass_label", "Standard"),
            montant=state.get("montant", "0"),
            transaction_id=transaction_id,
        )
        reset_parcours(session_id)
        return {
            "text": success_text,
            "quick_replies": SERVICE_QUICK_REPLIES[lang],
            "actions": [],
            "confidence": 1.0,
            "sources": ["Parcours"],
        }

    if "paiement facture validé" in message.lower() and state.get("active"):
        api_result = call_fake_payer_facture_api(
            state.get("numero", ""),
            state.get("facture_montant", 0)
        )
        transaction_id = api_result.get("transaction_id", "FAC-CONFIRMED")
        success_text = MESSAGES["success_facture"][lang].format(
            montant=state.get("facture_montant", "0"),
            transaction_id=transaction_id,
        )
        reset_parcours(session_id)
        return {
            "text": success_text,
            "quick_replies": SERVICE_QUICK_REPLIES[lang],
            "actions": [],
            "confidence": 1.0,
            "sources": ["Parcours"],
        }

    # 1. CANCEL/STOP: Global priority
    if is_cancel(message):
        reset_parcours(session_id)
        return {
            "text": MESSAGES["cancelled"][lang],
            "quick_replies": SERVICE_QUICK_REPLIES[lang],
            "confidence": 1.0,
            "sources": ["System"]
        }

    # 2. TRIGGER CHECKS: Switch flows or start new one
    # Start Facture
    if is_facture_trigger(message):
        state.update({"active": True, "step": 10, "language": lang})
        save_parcours_state(session_id, state)
        return {
            "text": MESSAGES["ask_num_facture"][lang],
            "quick_replies": [],
            "actions": [{"type": "NAVIGATE", "data": {"target": "Facture"}}],
            "confidence": 1.0,
            "sources": ["Parcours"],
        }

    # Start Recharge (only if not already in a flow, or if explicit trigger)
    if not is_active or is_recharge_trigger(message):
        if is_recharge_trigger(message):
            fields = detect_all_fields(message)
            # Full command: numero + pass + montant in one message
            if fields["numero"] and fields["pass"] and fields["montant"]:
                state.update({
                    "active": True, "step": 5, "language": lang,
                    "numero": fields["numero"], "pass_code": fields["pass"]["code"],
                    "pass_label": fields["pass"]["label"], "montant": fields["montant"]
                })
                save_parcours_state(session_id, state)
                return {
                    "text": MESSAGES["ask_payment"][lang],
                    "actions": [
                        {"type": "SET_FIELDS", "data": {"num": fields["numero"], "montant": fields["montant"]}},
                        {"type": "NAVIGATE", "data": {"target": "PaiementRecharge"}}
                    ],
                    "confidence": 1.0,
                    "sources": ["Parcours"],
                }

            # Partial: numéro detected in trigger message
            if fields["numero"]:
                state.update({"active": True, "step": 3, "language": lang, "numero": fields["numero"]})
                save_parcours_state(session_id, state)
                return {
                    "text": MESSAGES["ask_pass"][lang],
                    "quick_replies": PASS_QUICK_REPLIES,
                    "actions": [
                        {"type": "NAVIGATE", "data": {"target": "Pass"}},
                        {"type": "SET_FIELDS", "data": {"num": fields["numero"]}}
                    ],
                    "confidence": 1.0,
                    "sources": ["Parcours"],
                }

            # Just the trigger word, no number yet
            state.update({"active": True, "step": 2, "language": lang})
            save_parcours_state(session_id, state)
            return {
                "text": MESSAGES["ask_numero"][lang],
                "actions": [{"type": "NAVIGATE", "data": {"target": "Recharge"}}],
                "confidence": 1.0,
                "sources": ["Parcours"],
            }

        if not is_active:
            return None # Fallback to RAG

    # 3. ACTIVE PARCOURS LOGIC
    
    # --- RECHARGE FLOW (2, 3, 4, 5) ---
    if step == 2:
        numero = validate_numero(message)
        if not numero:
            return {"text": MESSAGES["invalid_numero"][lang], "confidence": 1.0}
        state.update({"numero": numero, "step": 3})
        save_parcours_state(session_id, state)
        return {
            "text": MESSAGES["ask_pass"][lang],
            "quick_replies": PASS_QUICK_REPLIES,
            "actions": [
                {"type": "SET_FIELDS", "data": {"num": numero}},
                {"type": "NAVIGATE", "data": {"target": "Pass"}}
            ],
            "confidence": 1.0,
        }

    if step == 3:
        pass_data = validate_pass(message)
        if not pass_data:
            return {"text": MESSAGES["invalid_pass"][lang], "quick_replies": PASS_QUICK_REPLIES, "confidence": 1.0}
        state.update({"pass_code": pass_data["code"], "pass_label": pass_data["label"], "step": 4})
        save_parcours_state(session_id, state)
        return {
            "text": MESSAGES["ask_montant"][lang],
            "quick_replies": MONTANT_QUICK_REPLIES,
            "actions": [
                {"type": "SET_FIELDS", "data": {"pass": pass_data["code"]}},
                {"type": "NAVIGATE", "data": {"target": "Montant"}}
            ],
            "confidence": 1.0,
        }

    if step == 4:
        montant = validate_montant(message)
        if not montant:
            return {"text": MESSAGES["invalid_montant"][lang], "quick_replies": MONTANT_QUICK_REPLIES, "confidence": 1.0}
        state.update({"montant": montant, "step": 5})
        save_parcours_state(session_id, state)
        return {
            "text": MESSAGES["ask_payment"][lang],
            "actions": [
                {"type": "SET_FIELDS", "data": {"montant": montant}},
                {"type": "NAVIGATE", "data": {"target": "PaiementRecharge"}}
            ],
            "confidence": 1.0,
        }

    # --- STEP 10 : Waiting for Facture Number ---
    if step == 10:
        numero = validate_numero(message)
        if not numero:
            return {
                "text": MESSAGES["invalid_numero"][lang],
                "quick_replies": [],
                "actions": [],
                "confidence": 1.0,
                "sources": ["Parcours"],
            }
        
        state.update({"numero": numero, "step": 11})
        save_parcours_state(session_id, state)
        
        return {
            "text": MESSAGES["ask_email_facture"][lang],
            "quick_replies": [],
            "actions": [{"type": "SET_FIELDS", "data": {"num": numero}}],
            "confidence": 1.0,
            "sources": ["Parcours"],
        }

    # --- STEP 11 : Waiting for Email ---
    if step == 11:
        if "@" not in message or "." not in message:
             return {
                "text": MESSAGES["invalid_email"][lang],
                "quick_replies": [],
                "confidence": 1.0,
                "sources": ["Parcours"],
            }
        
        email = message.strip()
        numero = state.get("numero")
        facture = call_fake_facture_api(numero)
        
        state.update({
            "email": email,
            "facture_montant": facture["montant_du"],
            "step": 12
        })
        save_parcours_state(session_id, state)
        
        return {
            "text": MESSAGES["facture_found"][lang].format(
                montant=facture["montant_du"],
                numero=numero
            ),
            "quick_replies": [
                {"label": "Payer maintenant" if lang == "Français" else "Khallas daba", "value": "payer"},
                {"label": "Annuler" if lang == "Français" else "Blach", "value": "annuler"}
            ],
            "actions": [
                {"type": "SET_FIELDS", "data": {
                    "num": numero, 
                    "email": email, 
                    "montant": str(facture["montant_du"])
                }}
            ],
            "confidence": 1.0,
            "sources": ["Parcours"],
        }

    # --- STEP 12 : Waiting for confirmation to go to Payment screen ---
    if step == 12:
        if is_confirm(message) or "payer" in message.lower():
            state["step"] = 13 # Waiting for transaction final signal
            save_parcours_state(session_id, state)
            return {
                "text": MESSAGES["ask_payment"][lang],
                "quick_replies": [],
                "actions": [
                    {"type": "NAVIGATE", "data": {"target": "PaiementFacture"}}
                ],
                "confidence": 1.0,
                "sources": ["Parcours"],
            }
        else:
            reset_parcours(session_id)
            return {
                "text": MESSAGES["cancelled"][lang],
                "quick_replies": SERVICE_QUICK_REPLIES[lang],
                "confidence": 1.0,
                "sources": ["Parcours"],
            }

    # --- STEP 5 : Waiting for confirmation (RECHARGE) ---
    if step == 5:
        api_result = call_fake_recharge_api(
            state.get("numero", ""),
            state.get("montant", ""),
            state.get("pass_code", ""),
        )

        if api_result.get("status") == "success":
            transaction_id = api_result.get("transaction_id", "RCH-0000")
            success_text = MESSAGES["success"][lang].format(
                numero=state.get("numero"),
                pass_label=state.get("pass_label"),
                montant=state.get("montant"),
                transaction_id=transaction_id,
            )
            reset_parcours(session_id)
            return {
                "text": success_text,
                "quick_replies": SERVICE_QUICK_REPLIES[lang],
                "actions": [{"type": "CONFIRM_PAYMENT", "data": {}}],
                "confidence": 1.0,
                "sources": ["Parcours"],
            }
        else:
            return {
                "text": MESSAGES["api_failure"][lang],
                "quick_replies": [],
                "actions": [],
                "confidence": 1.0,
                "sources": ["Parcours"],
            }

    # Fallback
    reset_parcours(session_id)
    return {
        "text": MESSAGES["cancelled"][lang],
        "quick_replies": SERVICE_QUICK_REPLIES[lang],
        "confidence": 1.0,
        "sources": ["Parcours"],
    }