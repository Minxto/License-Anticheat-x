# Déployer le serveur de licence (toi, le vendeur)

**Une seule fois** : tu héberges le serveur. Ensuite, tes clients n'ont **rien à lancer** – ils mettent leur clé et démarrent la ressource.

## Railway (gratuit, simple)

1. Va sur [railway.app](https://railway.app) et crée un compte.
2. **New Project** → **Deploy from GitHub** (ou **Empty Project**).
3. **Important** : si tu déploies tout le repo, va dans **Settings** du service → **Root Directory** → mets `license-server` (ou le chemin vers le dossier license-server).
4. Le **Dockerfile** dans license-server sera utilisé (évite l'erreur Railpack).
5. Clique sur **Generate Domain** pour obtenir une URL (ex. `https://erisac-xxx.railway.app`).
6. **Copie cette URL** et mets-la dans `shared.lua` :
   ```lua
   Config.License = {
       ServerURL = "https://ton-projet.railway.app",  -- ton URL Railway
       ...
   }
   ```

## Render (gratuit)

1. Va sur [render.com](https://render.com).
2. **New** → **Web Service**.
3. Connecte ton repo ou upload le dossier `license-server`.
4. Build command : `npm install`
5. Start command : `node server.js`
6. Render te donne une URL. Mets-la dans `Config.License.ServerURL`.

---

**Important** : Quand tu vends l'anticheat, le `ServerURL` est déjà dans la ressource. Le client met **uniquement sa clé** dans `Config.License.Key` et démarre – c'est tout.
