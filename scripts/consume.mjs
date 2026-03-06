import { createDecipheriv } from 'node:crypto';

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error('Missing ' + name);
  return v;
}

function b64ToBuf(b64) {
  return Buffer.from(b64, 'base64');
}

const dropId = process.argv[2];
if (!dropId) {
  console.error('Usage: node scripts/consume.mjs <dropId>');
  process.exit(2);
}

const baseUrl = required('KEYDROP_BASE_URL').replace(/\/$/, '');
const keyB64 = required('KEYDROP_PRIVATE_KEY');
const key = b64ToBuf(keyB64);

const res = await fetch(`${baseUrl}/api/drop/${encodeURIComponent(dropId)}`);
const json = await res.json();
if (!res.ok) {
  console.error('Fetch failed', res.status, json);
  process.exit(1);
}

const nonce = b64ToBuf(json.nonce);
const ct = b64ToBuf(json.ciphertext);

// AES-GCM: last 16 bytes are tag
const tag = ct.subarray(ct.length - 16);
const data = ct.subarray(0, ct.length - 16);

const decipher = createDecipheriv('aes-256-gcm', key, nonce);
decipher.setAuthTag(tag);

const pt = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');

console.log(JSON.stringify({ ok: true, dropId, label: json.label || null, secret: pt }, null, 2));
