# KeyDrop

Securely pass sensitive secrets to a bot **without pasting them into chat**.

## How it works
- Browser fetches `KEYDROP_PUBLIC_KEY` from the server.
- Browser encrypts the secret **client-side** (before upload).
- Server stores only ciphertext.
- Bot fetches ciphertext once, decrypts locally with `KEYDROP_PRIVATE_KEY`, and the drop is burned.

**This reduces risk, not eliminates it.** If your device or bot host is compromised, secrets can still be stolen.

## Deploy (Vercel)
Add Upstash Redis (or any Redis compatible) env vars:
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

KeyDrop keys:
- `KEYDROP_PUBLIC_KEY` (base64)
- `KEYDROP_PRIVATE_KEY` (base64)

Other:
- `DROP_TTL_SECONDS` (default 3600)

## Local keygen
```bash
npm run keygen
# prints KEYPDROP_PUBLIC_KEY and KEYPDROP_PRIVATE_KEY
```

## Consume (bot-side)
```bash
KEYDROP_BASE_URL="https://your-keydrop.vercel.app" \
KEYDROP_PRIVATE_KEY="..." \
node scripts/consume.mjs <dropId>
```

## API
- `GET /api/pubkey` → `{ publicKey }`
- `POST /api/drop` → `{ dropId }` (payload: `{ label?, ciphertext, nonce }`)
- `GET /api/drop/:id` → burns + returns `{ label?, ciphertext, nonce }`

## Notes
- The server never sees plaintext.
- Avoid sending private keys/seed phrases unless you fully trust your environment.
