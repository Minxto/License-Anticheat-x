/**
 * ErisAC - Serveur de licence
 * Clés 1 mois ou Lifetime. Au premier démarrage avec une clé, elle est liée à l'IP/serveur (server_id).
 * Réponse API: POST /validate avec body { "key": "XXX", "server_id": "sv_licenseKey du serveur FiveM" }
 */

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const KEYS_FILE = path.join(__dirname, 'keys.json');
const PORT = process.env.PORT || 3010;

function loadKeys() {
  try {
    const data = fs.readFileSync(KEYS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return { keys: {} };
  }
}

function saveKeys(data) {
  fs.writeFileSync(KEYS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.post('/validate', (req, res) => {
  const { key, server_id } = req.body || {};
  const keyClean = typeof key === 'string' ? key.trim() : '';
  const serverIdClean = typeof server_id === 'string' ? server_id.trim() : '';

  if (!keyClean || !serverIdClean) {
    return res.json({ valid: false, reason: 'Clé ou server_id manquant.' });
  }

  const data = loadKeys();
  const keyUpper = keyClean.toUpperCase();
  const keyData = data.keys[keyUpper];

  if (!keyData) {
    return res.json({ valid: false, reason: 'Clé invalide.' });
  }

  const now = Math.floor(Date.now() / 1000);
  const oneMonthSec = 30 * 24 * 60 * 60;

  if (!keyData.bound_server_id) {
    keyData.bound_server_id = serverIdClean;
    keyData.activated_at = now;
    if (keyData.type === 'lifetime') {
      keyData.expires_at = null;
    } else {
      keyData.expires_at = now + oneMonthSec;
    }
    saveKeys(data);
  }

  if (keyData.bound_server_id !== serverIdClean) {
    return res.json({ valid: false, reason: 'Cette clé est déjà utilisée sur un autre serveur.' });
  }

  if (keyData.type === 'lifetime' || keyData.expires_at === null) {
    return res.json({ valid: true, days_left: -1, lifetime: true });
  }

  if (now >= keyData.expires_at) {
    return res.json({ valid: false, reason: 'Clé expirée.' });
  }

  const daysLeft = Math.ceil((keyData.expires_at - now) / 86400);
  return res.json({ valid: true, days_left: daysLeft, lifetime: false });
});

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log('ErisAC License Server on port', PORT);
});
