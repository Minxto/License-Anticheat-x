/**
 * Ajouter une clé manuellement : node add-key.js <type> [valeur]
 * type = monthly | lifetime
 * valeur = la clé (ex: ErisAC-XXXX-XXXX-XXXX). Si omis, une clé aléatoire est générée.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const KEYS_FILE = path.join(__dirname, 'keys.json');

function randomKey() {
  const part = () => crypto.randomBytes(4).toString('hex').toUpperCase();
  return `ErisAC-${part()}-${part()}-${part()}`;
}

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

const type = (process.argv[2] || '').toLowerCase();
const customKey = process.argv[3];

if (type !== 'monthly' && type !== 'lifetime') {
  console.log('Usage: node add-key.js <monthly|lifetime> [clé personnalisée]');
  console.log('Ex: node add-key.js monthly');
  console.log('Ex: node add-key.js lifetime ErisAC-MON-CLE-PERSO');
  process.exit(1);
}

const key = (customKey && customKey.trim()) ? customKey.trim().toUpperCase() : randomKey();
const data = loadKeys();

if (data.keys[key]) {
  console.log('Cette clé existe déjà.');
  process.exit(1);
}

data.keys[key] = {
  type: type,
  bound_server_id: null,
  activated_at: null,
  expires_at: null
};
saveKeys(data);
console.log('Clé ajoutée:', key, '| Type:', type);
