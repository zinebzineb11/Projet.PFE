import socket
import os
import re

def get_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # Ne se connecte pas réellement, permet juste de voir l'IP sortante
        s.connect(('8.8.8.8', 1))
        IP = s.getsockname()[0]
    except Exception:
        IP = '127.0.0.1'
    finally:
        s.close()
    return IP

def update_mobile_api(ip):
    api_file = os.path.join("mobile-app", "src", "constants", "api.js")
    if not os.path.exists(api_file):
        print(f"Erreur: {api_file} non trouvé")
        return False
    
    with open(api_file, "r", encoding="utf-8") as f:
        content = f.read()
    
    # Remplacer l'adresse (IP ou localhost) par la nouvelle IP
    new_url = f"http://{ip}:8000"
    # Expression régulière qui capture localhost OU une adresse IP (ex: 192.168...)
    updated_content = re.sub(r"http://(localhost|[\d\.]+):8000", new_url, content)
    
    with open(api_file, "w", encoding="utf-8") as f:
        f.write(updated_content)
    
    print(f"✅ API Mobile mise à jour avec l'IP: {ip}")
    return True

if __name__ == "__main__":
    local_ip = get_ip()
    update_mobile_api(local_ip)
