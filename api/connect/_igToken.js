// Verschluesselte Kopie des Instagram-Zugangs fuer das Antwortfeld auf hybote.ai/connect.html (14.12.2026).
//
// Warum: Meta lehnte instagram_business_manage_messages am 14.12.2026 zum zweiten Mal ab. Der Pruefer will sehen,
// wie ein Mensch IN UNSERER APP eine Nachricht abschickt und wie sie in Instagram ankommt. Bis dahin lag der
// Zugang nur als n8n-Credential vor, die Webseite konnte also weder Gespraeche direkt lesen noch antworten.
//
// Regeln:
// - AES-256-GCM, Schluessel nur in Vercel (IG_TOKEN_KEY, 32 Byte als 64 Hex-Zeichen oder Base64). Ohne Schluessel
//   speichert und liest die Seite keine Kopie, alles laeuft wie vor dem 14.12.
// - Zusatzdaten (AAD) = Mandant: eine Kopie passt nur zu ihrem eigenen tenant_key.
// - Die Seite verlaengert die Kopie NICHT selbst. Die woechentliche Verlaengerung des Assistenten (n8n) soll nicht
//   mit einer zweiten Verlaengerung ins Gehege kommen. Laeuft die Kopie ab, zeigt die Seite „neu verbinden“.
const crypto = require('node:crypto');

const VERSION = 'v1';

function b64url(buffer) { return Buffer.from(buffer).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function fromB64url(value) { return Buffer.from(String(value).replace(/-/g, '+').replace(/_/g, '/'), 'base64'); }

/** Schluessel aus IG_TOKEN_KEY (64 Hex-Zeichen oder Base64/Base64url mit 32 Byte), sonst null. */
function tokenKey() {
  const raw = String(process.env.IG_TOKEN_KEY || '').trim();
  if (!raw) return null;
  const key = /^[0-9a-f]{64}$/i.test(raw) ? Buffer.from(raw, 'hex') : fromB64url(raw);
  return key.length === 32 ? key : null;
}

function replyCopyEnabled() { return Boolean(tokenKey()); }

function aad(tenantKey) { return Buffer.from(`ig-reply:${String(tenantKey || '')}`, 'utf8'); }

/** Zugang verschluesseln. `expiresAt` in Millisekunden (oder null). Ohne Schluessel: null. */
function sealReplyToken({ tenantKey, token, expiresAt }) {
  const key = tokenKey();
  if (!key || !token || !tenantKey) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(aad(tenantKey));
  const plain = Buffer.from(JSON.stringify({ t: String(token), e: Number(expiresAt) || 0, s: Date.now() }), 'utf8');
  const sealed = Buffer.concat([cipher.update(plain), cipher.final()]);
  return [VERSION, b64url(iv), b64url(cipher.getAuthTag()), b64url(sealed)].join('.');
}

/** Kopie entschluesseln: { token, expiresAt, storedAt } oder null (fehlt, falscher Mandant, manipuliert, abgelaufen). */
function openReplyToken(sealed, tenantKey, now = Date.now()) {
  const key = tokenKey();
  if (!key || !sealed || !tenantKey) return null;
  const parts = String(sealed).split('.');
  if (parts.length !== 4 || parts[0] !== VERSION) return null;
  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, fromB64url(parts[1]));
    decipher.setAAD(aad(tenantKey));
    decipher.setAuthTag(fromB64url(parts[2]));
    const plain = Buffer.concat([decipher.update(fromB64url(parts[3])), decipher.final()]).toString('utf8');
    const data = JSON.parse(plain);
    if (!data || typeof data.t !== 'string' || !data.t) return null;
    const expiresAt = Number(data.e) || 0;
    if (expiresAt && expiresAt <= now) return null;
    return { token: data.t, expiresAt: expiresAt || null, storedAt: Number(data.s) || null };
  } catch (_error) {
    return null;
  }
}

module.exports = { replyCopyEnabled, sealReplyToken, openReplyToken };
