import requests
import json

base = "http://127.0.0.1:8000"
# Login
r = requests.post(f"{base}/login", json={"phone": "0600000000", "code": "1234"})
token = r.json()["token"]

headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
requests.post(f"{base}/chat", headers=headers, json={"query": "Français", "session_id": "test_req_77", "context": "Accueil"})
    
r2 = requests.post(f"{base}/chat", headers=headers, json={
    "query": "0612345678",
    "session_id": "test_req_77",
    "context": "Accueil"
})
print("Result:")
print(json.dumps(r2.json(), indent=2))
