"use client";

import { useEffect, useState } from "react";

function b64ToBytes(b64: string) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function bytesToB64(bytes: Uint8Array) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export default function HomePage() {
  const [label, setLabel] = useState("X_API_KEY");
  const [secret, setSecret] = useState("");
  const [pubkey, setPubkey] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [dropId, setDropId] = useState<string>("");

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/pubkey");
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(json.error || "Failed to load pubkey");
        return;
      }
      setPubkey(json.publicKey);
    })();
  }, []);

  async function createDrop() {
    setStatus("Encrypting in your browser...");
    setDropId("");

    if (!pubkey) {
      setStatus("Missing public key");
      return;
    }

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      b64ToBytes(pubkey),
      { name: "AES-GCM" },
      false,
      ["encrypt"]
    );

    const nonce = crypto.getRandomValues(new Uint8Array(12));
    const plaintext = enc.encode(secret);
    const plaintextSlice = plaintext.buffer.slice(
      plaintext.byteOffset,
      plaintext.byteOffset + plaintext.byteLength
    );
    const ciphertext = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: nonce },
      key,
      plaintextSlice as any
    );

    setStatus("Uploading encrypted drop...");
    const res = await fetch("/api/drop", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        label,
        nonce: bytesToB64(nonce),
        ciphertext: bytesToB64(new Uint8Array(ciphertext)),
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus(json.error || "Upload failed");
      return;
    }

    setDropId(json.dropId);
    setStatus("Drop created. Send ONLY the dropId to your bot.");
    setSecret("");
  }

  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>KeyDrop</h1>
      <p style={{ opacity: 0.8 }}>
        Encrypt secrets <b>in your browser</b>, store ciphertext, and let your bot retrieve them <b>once</b>.
        Don’t paste secrets into Telegram.
      </p>

      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 14 }}>
        <div style={{ display: "grid", gap: 10 }}>
          <label>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Label (optional)</div>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              style={{ width: "100%", padding: 10 }}
            />
          </label>

          <label>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Secret</div>
            <textarea
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              rows={6}
              placeholder="Paste secret here. It will be encrypted client-side."
              style={{ width: "100%", padding: 10, fontFamily: "ui-monospace, SFMono-Regular" }}
            />
          </label>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <button onClick={createDrop} disabled={!secret.trim()} style={{ padding: "10px 14px" }}>
              Create encrypted drop
            </button>
            {dropId ? (
              <code style={{ padding: "6px 10px", background: "#f6f6f6", borderRadius: 8 }}>
                dropId: {dropId}
              </code>
            ) : null}
          </div>

          {status ? <div style={{ opacity: 0.85 }}>{status}</div> : null}
        </div>
      </div>

      <p style={{ marginTop: 16, opacity: 0.7, fontSize: 12 }}>
        Notes: this MVP uses AES-GCM with a shared symmetric key held by the bot. For multi-user / hosted SaaS, we’d upgrade
        to public-key encryption (sealed boxes) per agent.
      </p>
    </main>
  );
}
