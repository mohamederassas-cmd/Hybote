// Antwort von Hand aus HYBOTE an ein Instagram-Gespraech (14.12.2026).
// Anlass: Meta lehnte instagram_business_manage_messages am 14.12.2026 ab, weil das Video keine Nachricht zeigte,
// die IN UNSERER APP gesendet wird und dann in Instagram ankommt. Dieses Feld ist genau dieser Weg.
//
// Regeln:
// - nur POST von hybote.ai (Herkunft + CSRF-Cookie wie beim IMAP-Weg), Einladung gueltig und Kanal Instagram
// - Text 1 bis 1000 Zeichen; das Gespraech muss zu diesem Konto gehoeren und die letzte Kundennachricht juenger
//   als 24 Stunden sein (wird bei Instagram nachgeprueft, nie dem Browser geglaubt)
// - Bremse: 12 Nachrichten je Geraet und Konto, 30 je Konto in 15 Minuten
// - hoechstens einmal: bei Zeitueberschreitung oder 5xx „unklar, bitte in Instagram nachsehen“, nie von selbst neu
// - Protokollzeile ohne Nachrichtentext
// Laeuft beim Kunden der Assistent, erkennt der n8n-Eingang die Nachricht als „Antwort des Inhabers“
// (Knoten „Eigene Sendung?“), der Assistent redet nicht dazwischen.
const crypto = require('node:crypto');
const { verifyInviteToken } = require('../../meta/_invite.js');
const { allowedOrigins, parseCookies, safeEqual, clientFingerprint, rateLimited, COOKIE_CSRF } = require('../_state.js');
const { config, writeAuditRow } = require('../_n8n.js');
const { getInstagramTenant, REPLY_COLUMN } = require('../_igTenant.js');
const { openReplyToken, replyCopyEnabled } = require('../_igToken.js');
const { freshThread, sendText, forgetTenant, IgGraphError } = require('../_igGraph.js');

const MAX_TEXT = 1000;
const THREAD_ID = /^[A-Za-z0-9_\-=.:]{6,200}$/;

function fail(response, status, code) { return response.status(status).json({ ok: false, code }); }

async function audit(invite, fingerprint, outcome, detail) {
  await writeAuditRow({
    event_id: crypto.randomUUID(), at: new Date().toISOString(), ip_hash: fingerprint || '', invite_id: invite.inviteId,
    company_name: invite.company, waba_id: '', phone_number_id: '', outcome, detail: String(detail || '').slice(0, 500)
  });
}

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.setHeader('Vary', 'Origin');
  if (request.method !== 'POST') { response.setHeader('Allow', 'POST'); return fail(response, 405, 'METHOD_NOT_ALLOWED'); }
  if (!allowedOrigins().has(request.headers.origin || '')) return fail(response, 403, 'ORIGIN_NOT_ALLOWED');
  const cookies = parseCookies(request.headers.cookie);
  if (!safeEqual(cookies[COOKIE_CSRF], request.headers['x-hybote-csrf'])) return fail(response, 403, 'CSRF_VALIDATION_FAILED');

  let body;
  try { body = typeof request.body === 'string' ? JSON.parse(request.body || '{}') : (request.body || {}); } catch (_error) { return fail(response, 400, 'INVALID_JSON'); }
  const invite = verifyInviteToken(String(body.inviteToken || '').slice(0, 4096));
  if (!invite) return fail(response, 401, 'INVITE_INVALID');
  if (invite.channel !== 'instagram') return fail(response, 403, 'INVITE_CHANNEL_MISMATCH');

  const threadId = String(body.threadId || '').trim();
  const text = String(body.text || '').replace(/\r\n/g, '\n').trim();
  if (!THREAD_ID.test(threadId)) return fail(response, 400, 'THREAD_INVALID');
  if (!text) return fail(response, 400, 'TEXT_EMPTY');
  if (Array.from(text).length > MAX_TEXT) return fail(response, 400, 'TEXT_TOO_LONG');

  const fingerprint = clientFingerprint(request);
  if (rateLimited(`ig-reply:${invite.tenantKey}:${fingerprint}`, 12) || rateLimited(`ig-reply-tenant:${invite.tenantKey}`, 30)) {
    return fail(response, 429, 'TOO_MANY_ATTEMPTS');
  }
  const cfg = config();
  if (!cfg.baseUrl || !cfg.apiKey || !replyCopyEnabled()) return fail(response, 503, 'NOT_CONFIGURED');

  let row;
  try { row = await getInstagramTenant(invite.tenantKey); } catch (_error) { return fail(response, 502, 'SERVER_ERROR'); }
  if (!row || String(row.status || '') !== 'connected') return fail(response, 409, 'REPLY_NOT_AVAILABLE');
  const sealed = String(row[REPLY_COLUMN] || '');
  if (!sealed) return fail(response, 409, 'REPLY_NOT_AVAILABLE');
  const access = openReplyToken(sealed, invite.tenantKey);
  if (!access) return fail(response, 409, 'REAUTH_REQUIRED');
  const own = { id: String(row.ig_user_id || ''), username: String(row.username || '') };

  // Vor dem Senden bei Instagram nachsehen: gehoert das Gespraech zu diesem Konto, an wen geht es, ist das Fenster offen?
  let thread;
  try {
    thread = await freshThread({ tenantKey: invite.tenantKey, token: access.token, own, threadId });
  } catch (error) {
    if (!(error instanceof IgGraphError)) return fail(response, 502, 'SERVER_ERROR');
    if (error.kind === 'auth') return fail(response, 409, 'REAUTH_REQUIRED');
    if (error.kind === 'not_found' || error.kind === 'failed') return fail(response, 404, 'THREAD_NOT_FOUND');
    if (error.kind === 'rate') return fail(response, 429, 'INSTAGRAM_BUSY');
    if (error.kind === 'permission') return fail(response, 403, 'PERMISSION_MISSING');
    return fail(response, 502, 'SERVER_ERROR');
  }
  if (!thread.recipientId) return fail(response, 404, 'THREAD_NOT_FOUND');
  if (!thread.canReply) return fail(response, 409, 'WINDOW_CLOSED');

  const threadTag = `thread:…${threadId.slice(-8)}`;
  try {
    const sent = await sendText({ token: access.token, recipientId: thread.recipientId, text });
    forgetTenant(invite.tenantKey);
    await audit(invite, fingerprint, 'IG_REPLY_OK', `${threadTag};len:${Array.from(text).length}`);
    return response.status(200).json({ ok: true, messageId: sent.messageId, sentAt: new Date().toISOString(), threadId });
  } catch (error) {
    const kind = error instanceof IgGraphError ? error.kind : 'unknown';
    await audit(invite, fingerprint, 'IG_REPLY_FAILED', `${threadTag};kind:${kind};code:${error.code || ''}/${error.subcode || ''}`);
    if (kind === 'unknown') { forgetTenant(invite.tenantKey); return fail(response, 504, 'SEND_UNKNOWN'); }
    if (kind === 'window') return fail(response, 409, 'WINDOW_CLOSED');
    if (kind === 'auth') return fail(response, 409, 'REAUTH_REQUIRED');
    if (kind === 'permission') return fail(response, 403, 'PERMISSION_MISSING');
    if (kind === 'rate') return fail(response, 429, 'INSTAGRAM_BUSY');
    return fail(response, 502, 'SEND_FAILED');
  }
};
