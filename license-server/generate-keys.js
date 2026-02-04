/**
 * Génère plusieurs clés et les ajoute à keys.json
 * Usage: node generate-keys.js <monthly|lifetime> <nombre>
 * Ex: node generate-keys.js monthly 10
 * Ex: node generate-keys.js lifetime 5
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const KEYS_FILE = path.join(__dirname, 'keys.json');

function randomKey(prefix) {
  const part = () => crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${part()}-${part()}`;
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
const count = Math.max(1, parseInt(process.argv[3], 10) || 5);

if (type !== 'monthly' && type !== 'lifetime') {
  console.log('Usage: node generate-keys.js <monthly|lifetime> [nombre]');
  console.log('Ex: node generate-keys.js monthly 10');
  console.log('Ex: node generate-keys.js lifetime 5');
  process.exit(1);
}

const prefix = type === 'monthly' ? 'ERIS-1M' : 'ERIS-LT';
const data = loadKeys();
const added = [];

for (let i = 0; i < count; i++) {
  let key;
  do {
    key = randomKey(prefix);
  } while (data.keys[key]);
  data.keys[key] = { type: type };
  added.push(key);
}

saveKeys(data);
console.log('Clés ajoutées (' + type + ') :');
added.forEach(k => console.log('  ' + k));
