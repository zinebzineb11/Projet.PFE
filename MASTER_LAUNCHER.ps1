if (!(Test-Path ".env")) {
    Write-Host "ERREUR: Fichier .env manquant." -ForegroundColor Red
    Write-Host "Veuillez copier .env.example vers .env et ajouter votre GROQ_API_KEY." -ForegroundColor Yellow
    Pause
    Exit
}

# 0. SETUP AUTOMATIQUE (FIRST RUN)
Write-Host "Verification du Pare-feu (Port 8000)..." -ForegroundColor Cyan
netsh advfirewall firewall add rule name="Orange PFE API" dir=in action=allow protocol=TCP localport=8000 profile=any

Write-Host "Verification des dependances Python..." -ForegroundColor Yellow
pip install -r requirements.txt

if (!(Test-Path "data/chroma_db")) {
    Write-Host "Base de connaissances manquante. Creation de l'IA (RAG)..." -ForegroundColor Yellow
    python src/chatbot/ingest_knowledge.py
}

if (!(Test-Path "mobile-app/node_modules")) {
    Write-Host "Dependances Mobile manquantes. Installation..." -ForegroundColor Yellow
    Set-Location mobile-app
    npm install
    Set-Location ..
}

# 1. Mise a jour automatique de l'IP
Write-Host "Detection de l'IP locale..." -ForegroundColor Cyan
python setup_ip.py

# 2. Lancement du Backend (API)
Write-Host "Demarrage du Backend AI..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "python src/integration/api.py"

# 2.5 Lancement du Simulateur Orange (API Interne)
Write-Host "Demarrage du Simulateur Orange (Port 8001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "python src/integration/fake_orange_api.py"

# 3. Lancement du Dashboard
Write-Host "Demarrage du Dashboard..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "streamlit run src/dashboard/app.py"

# 4. Lancement de l'App Mobile (LAN) dans une NOUVELLE FENETRE
Write-Host "Demarrage d'Expo (QR Code) dans une nouvelle fenetre..." -ForegroundColor Magenta
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd mobile-app; npx expo start"

# FIN
Write-Host "-------------------------------------------" -ForegroundColor Cyan
Write-Host "✅ TOUT EST LANCE DANS 4 FENETRES SEPAREES !" -ForegroundColor Cyan
Write-Host "Bon courage pour votre soutenance." -ForegroundColor Cyan
Write-Host "-------------------------------------------" -ForegroundColor Cyan

# if code blocked run this : Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
# if you want to delete firewall rule : netsh advfirewall firewall delete rule name="Orange PFE API"