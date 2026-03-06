import { randomBytes } from 'node:crypto';

// MVP: symmetric AES key (32 bytes) shared by UI (public) and bot (private).
// For true public-key encryption, we'd switch to libsodium sealed boxes.

const key = randomBytes(32);
const b64 = key.toString('base64');

console.log('KEYDROP_PUBLIC_KEY=' + b64);
console.log('KEYDROP_PRIVATE_KEY=' + b64);
