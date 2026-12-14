// Instagram-Callback (31.10.2026): Code → Kurz-Token → Langzeit-Token (etwa 60 Tage, verlaengerbar) → Nachrichten-Abo
// (subscribed_apps) → Profil lesen → n8n-Credential (httpQueryAuth) → Zeile in ig_tenants → zurueck zur Kundenseite.
// Der Token verlaesst n8n nie. Query Auth statt Bearer-Header (01.11.2026): refresh_access_token nimmt den Token nur
// als Parameter access_token, sonst scheitert die woechentliche Verlaengerung im Tower-Workflow.
const crypto = require('node:crypto');
const { verifyInviteToken } = require('../../meta/_invite.js');
const { verifyState, parseCookies, safeEqual, redirectToPage, clientFingerprint, queryOf, baseUrl } = require('../_state.js');
const { configured, ensureCredential, writeAuditRow } = require('../_n8n.js');
const { connectInstagram, failInstagram, storeReplyToken } = require('../_igTenant.js');
const { sealReplyToken } = require('../_igToken.js');
const { SCOPE } = require('./ig-start.js');

const GRAPH = 'https://graph.instagram.com';

async function json(res, code = 'IG_TOKEN_FAILED') {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.error || payload.error_type) {
    const e = new Error(code);
    e.detail = String((payload.error && (payload.error.message || payload.error)) || payload.error_message || res.status).slice(0, 200);
    throw e;
  }
  return payload;
}

module.exports = async function handler(request, response) {
  const query = queryOf(request);
  const cookies = parseCookies(request.headers.cookie);
  const inviteToken = cookies.hybote_connect_invite || '';
  const fail = (error) => redirectToPage(response, inviteToken, { error });
  if (request.method !== 'GET') return fail('METHOD_NOT_ALLOWED');
  if (query.get('error')) return fail(query.get('error_reason') === 'user_denied' ? 'OAUTH_DENIED' : 'OAUTH_FAILED');
  const state = verifyState(query.get('state') || '');
  if (!state || state.ch !== 'instagram' || !safeEqual(state.n, cookies.hybote_connect_nonce)) return fail('STATE_INVALID');
  const invite = verifyInviteToken(inviteToken);
  if (!invite || invite.channel !== 'instagram' || invite.inviteId !== state.jti) return fail('STATE_INVALID');
  // Instagram haengt "#_" an den Code an.
  const code = String(query.get('code') || '').replace(/#_$/, '');
  if (code.length < 10) return fail('OAUTH_FAILED');
  if (!process.env.IG_APP_ID || !process.env.IG_APP_SECRET || !configured()) return fail('NOT_CONFIGURED');
  const fingerprint = clientFingerprint(request);
  try {
    const short = await json(await fetch('https://api.instagram.com/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({ client_id: process.env.IG_APP_ID, client_secret: process.env.IG_APP_SECRET, grant_type: 'authorization_code', redirect_uri: `${baseUrl()}/api/connect/ig/callback`, code }).toString()
    }));
    const long = await json(await fetch(`${GRAPH}/access_token?${new URLSearchParams({ grant_type: 'ig_exchange_token', client_secret: process.env.IG_APP_SECRET, access_token: short.access_token })}`));
    // Ohne Abo schickt Meta keine DMs an den Webhook. Scheitert es, lieber Fehler (Kunde versucht es erneut) als still "verbunden".
    const subscription = await json(await fetch(`${GRAPH}/v24.0/me/subscribed_apps?${new URLSearchParams({ subscribed_fields: 'messages', access_token: long.access_token })}`, { method: 'POST', headers: { Accept: 'application/json' } }), 'IG_SUBSCRIBE_FAILED');
    if (subscription.success !== true) { const e = new Error('IG_SUBSCRIBE_FAILED'); e.detail = 'success!=true'; throw e; }
    const profile = await json(await fetch(`${GRAPH}/me?${new URLSearchParams({ fields: 'user_id,username,account_type', access_token: long.access_token })}`));
    const igUserId = String(profile.user_id || short.user_id || '');
    const username = String(profile.username || '');
    const expiresAt = long.expires_in ? new Date(Date.now() + Number(long.expires_in) * 1000) : null;
    const credential = await ensureCredential({
      type: 'httpQueryAuth',
      name: `IG · ${String(invite.company || '').slice(0, 50)} · ${igUserId}`,
      data: { name: 'access_token', value: long.access_token }
    });
    await connectInstagram({ invite, igUserId, username, accountType: profile.account_type, credentialId: credential.id, scopes: Array.isArray(short.permissions) ? short.permissions.join(',') : SCOPE, expiresAt, fingerprint });
    // Antwortfeld (14.12.2026): verschluesselte Kopie fuer Live-Ansicht und „Send reply“ auf dieser Seite.
    // Nur mit IG_TOKEN_KEY; scheitert es, bleibt die Verbindung trotzdem gueltig (Seite zeigt dann den alten Weg).
    const sealed = sealReplyToken({ tenantKey: invite.tenantKey, token: long.access_token, expiresAt: expiresAt ? expiresAt.getTime() : 0 });
    // Scheitert das Speichern, sichtbar machen (Log + Protokollzeile, nie der Token), statt still weiterzumachen.
    if (sealed) {
      await storeReplyToken(invite.tenantKey, sealed).catch(async (error) => {
        const detail = `${error.message}:${error.status || ''}:${error.detail || ''}:col${error.columnStatus || ''}`.slice(0, 300);
        console.warn(`ig_reply_copy_failed tenant=${invite.tenantKey} ${detail}`);
        await writeAuditRow({ event_id: crypto.randomUUID(), at: new Date().toISOString(), ip_hash: fingerprint || '', invite_id: invite.inviteId, company_name: invite.company, waba_id: '', phone_number_id: '', outcome: 'IG_REPLY_COPY_FAILED', detail }).catch(() => null);
      });
    } else {
      console.warn(`ig_reply_copy_skipped tenant=${invite.tenantKey} key_missing`);
    }
    // Benutzername und Kontotyp zeigt die Erfolgsseite (Nutzung von instagram_business_basic, sichtbar fuer das App Review).
    return redirectToPage(response, inviteToken, { result: 'ok', account: username, type: String(profile.account_type || '') });
  } catch (error) {
    await failInstagram({ invite, detail: `${error.message}:${error.detail || error.status || ''}`, fingerprint });
    return fail(error.message === 'N8N_API_ERROR' || error.message === 'IG_TABLE_MISSING' ? 'SERVER_ERROR' : 'OAUTH_FAILED');
  }
};
