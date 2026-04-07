"""
fake_orange_api.py
Fake Orange Maroc internal API — runs on port 8001.
Simulates recharge, solde, facture and wallet endpoints.
"""

import random
import string
from datetime import datetime, timedelta
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Fake Orange Maroc API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def random_transaction_id(prefix: str) -> str:
    """Generates a random transaction reference like RCH-2025-12345678."""
    return f"{prefix}-2025-{random.randint(10000000, 99999999)}"


# ---------------------------------------------------------------------------
# REQUEST MODELS
# ---------------------------------------------------------------------------

class RechargeRequest(BaseModel):
    """Input for recharge endpoint."""
    numero: str
    montant: str
    pass_code: str


class FacturePaiementRequest(BaseModel):
    """Input for facture payment endpoint."""
    numero: str
    montant: float
    moyen_paiement: str = "Carte bancaire"


# ---------------------------------------------------------------------------
# ENDPOINTS
# ---------------------------------------------------------------------------

@app.post("/api/recharge")
def recharge(req: RechargeRequest):
    """
    Simulates a mobile recharge transaction.
    Always returns success for the PFE demo.
    """
    return {
        "status": "success",
        "transaction_id": random_transaction_id("RCH"),
        "numero": req.numero,
        "montant": req.montant,
        "pass": req.pass_code,
        "timestamp": datetime.now().isoformat(),
        "message": f"Recharge {req.montant}dh effectuee avec succes",
    }


@app.get("/api/solde/{numero}")
def get_solde(numero: str):
    """
    Returns the simulated balance and active pass for a given number.
    """
    return {
        "numero": numero,
        "solde_credit": round(random.uniform(5, 150), 2),
        "forfait_actif": "*6 Social 30dh",
        "date_expiration": (datetime.now() + timedelta(days=15)).strftime("%Y-%m-%d"),
        "data_restante": f"{round(random.uniform(0.1, 5.0), 1)} Go",
    }


@app.get("/api/facture/{numero}")
def get_facture(numero: str):
    """
    Returns the simulated unpaid invoice for a given number.
    """
    return {
        "numero": numero,
        "montant_du": round(random.uniform(100, 500), 2),
        "date_echeance": (datetime.now() + timedelta(days=5)).strftime("%Y-%m-%d"),
        "statut": "impayee",
    }


@app.post("/api/facture/payer")
def payer_facture(req: FacturePaiementRequest):
    """
    Simulates the payment of an invoice.
    Always returns success for the PFE demo.
    """
    return {
        "status": "success",
        "transaction_id": random_transaction_id("FAC"),
        "montant_paye": req.montant,
        "moyen_paiement": req.moyen_paiement,
        "timestamp": datetime.now().isoformat(),
        "message": f"Facture de {req.montant}dh payee avec succes",
    }


@app.get("/api/wallet/{numero}")
def get_wallet(numero: str):
    """
    Returns the simulated Orange Money wallet balance.
    """
    return {
        "numero": numero,
        "solde_wallet": round(random.uniform(50, 2000), 2),
        "statut": "actif",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
