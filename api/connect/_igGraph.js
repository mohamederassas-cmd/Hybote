// Instagram-API fuer Live-Ansicht und Antwortfeld der Kundenseite (14.12.2026).
// Gleiche Abrufe wie im HQ (HYBOTE-HQ-CRM/server/src/services/inboxInstagram.ts, dort live erprobt):
// me/conversations?platform=instagram, je Gespraech messages.limit(25){...}, Senden ueber POST me/messages.
// Instagram bremst die Gespraechs-Abrufe (etwa 2 je Sekunde und Konto). Deshalb: Liste kurz zwischenspeichern,
// Nachrichten nur neu laden, wenn sich updated_time des Gespraechs geaendert hat.
const GRAPH = 'https://graph.instagram.com/v24.0';
const TIMEOUT_MS = 8000;
const SEND_TIMEOUT_MS = 20000;
const MAX_CONVERSATIONS = 10;
const MESSAGES_PER_CONVERSATION = 25;
const LIST_CACHE_MS = 4000;
const MSG_FIELDS = `messages.limit(${MESSAGES_PER_CONVERSATION}){id,created_time,from,to,message,attachments,is_unsupported,story,shares}`;
const REPLY_WINDOW_MS = 24 * 60 * 60 * 1000;

class IgGraphError extends Error {
  constructor(kind, info = {}) {
    super(kind);
    this.kind = kind; // auth | permission | window | not_found | rate | unknown | failed
    this.status = info.status || 0;
    this.code = info.code || '';
    this.subcode = info.subcode || '';
    this.detail = String(info.detail || '').slice(0, 200);
  }
}

function classify(status, payload) {
  const err = (payload && payload.error) || {};
  const code = String(err.code || '');
  const subcode = String(err.error_subcode || '');
  const message = String(err.message || '');
  const info = { status, code, subcode, detail: message };
  if (code === '190' || status === 401) return new IgGraphError('auth', info);
  if (subcode === '2534022' || /outside of allowed window|after 24 hours/i.test(message)) return new IgGraphError('window', info);
  if (code === '10' || code === '200' || code === '230' || /permission/i.test(message)) return new IgGraphError('permission', info);
  if (['4', '17', '32', '613'].includes(code) || status === 429) return new IgGraphError('rate', info);
  if (code === '100' || status === 404) return new IgGraphError('not_found', info);
  if (status >= 500 || status === 0) return new IgGraphError('unknown', info);
  return new IgGraphError('failed', info);
}

async function graph(path, { token, method = 'GET', body, timeoutMs = TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(`${GRAPH}/${path}`, {
      method,
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });
  } catch (error) {
    throw new IgGraphError('unknown', { detail: error && error.name === 'AbortError' ? 'timeout' : 'network' });
  } finally {
    clearTimeout(timer);
  }
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || (payload && payload.error)) throw classify(res.status, payload);
  return payload;
}

function sameId(a, b) { return Boolean(a) && Boolean(b) && String(a) === String(b); }
function sameName(a, b) { return Boolean(a) && Boolean(b) && String(a).toLowerCase() === String(b).toLowerCase(); }
function isOwn(person, own) { return Boolean(person) && (sameId(person.id, own.id) || sameName(person.username, own.username)); }

function messageText(m) {
  const text = String((m && m.message) || '').trim();
  if (text) return text;
  if (m && m.story) return '[Story reply]';
  if (m && m.shares) return '[Shared post]';
  if (m && m.attachments) return '[Attachment]';
  if (m && m.is_unsupported) return '[Unsupported message]';
  return '';
}

/** Gegenueber eines Gespraechs: Teilnehmer, der nicht das eigene Konto ist. */
function counterpart(conv, messages, own) {
  const participants = (conv && conv.participants && Array.isArray(conv.participants.data)) ? conv.participants.data : [];
  const fromParticipants = participants.find((p) => p && !isOwn(p, own));
  if (fromParticipants && fromParticipants.id) return { id: String(fromParticipants.id), username: String(fromParticipants.username || '') };
  for (const m of messages) {
    if (m && m.from && !isOwn(m.from, own)) return { id: String(m.from.id || ''), username: String(m.from.username || '') };
    const to = m && m.to && Array.isArray(m.to.data) ? m.to.data.find((p) => p && !isOwn(p, own)) : null;
    if (to) return { id: String(to.id || ''), username: String(to.username || '') };
  }
  return { id: '', username: '' };
}

function normText(value) { return String(value || '').replace(/\s+/g, ' ').trim().toLowerCase(); }

/** Ein Gespraech fuer die Seite aufbereiten. `assistantTexts` = Texte, die der Assistent laut n8n-Verlauf schrieb. */
function shapeThread(conv, rawMessages, own, assistantTexts = new Set(), now = Date.now()) {
  const messages = (rawMessages || []).filter(Boolean).slice().sort((a, b) => String(a.created_time || '').localeCompare(String(b.created_time || '')));
  const other = counterpart(conv, messages, own);
  const shaped = [];
  let lastInboundMs = 0;
  for (const m of messages) {
    const text = messageText(m);
    if (!text || !m.id) continue;
    const outgoing = isOwn(m.from, own);
    const createdAt = String(m.created_time || '');
    const ms = Date.parse(createdAt);
    if (!outgoing && Number.isFinite(ms) && ms > lastInboundMs) lastInboundMs = ms;
    const role = outgoing ? (assistantTexts.has(normText(text)) ? 'assistant' : 'owner') : 'inbound';
    shaped.push({ id: String(m.id), role, text, createdAt });
  }
  const last = shaped[shaped.length - 1];
  const replyUntil = lastInboundMs ? new Date(lastInboundMs + REPLY_WINDOW_MS).toISOString() : '';
  const label = other.username ? `@${other.username}` : (other.id ? `Instagram user …${other.id.slice(-6)}` : 'Instagram user');
  return {
    threadId: String(conv.id),
    label,
    username: other.username,
    recipientId: other.id,
    messageCount: shaped.length,
    lastMessageAt: last ? last.createdAt : String(conv.updated_time || ''),
    preview: last ? last.text.slice(0, 100) : '',
    lastInboundAt: lastInboundMs ? new Date(lastInboundMs).toISOString() : '',
    replyUntil,
    canReply: Boolean(other.id) && lastInboundMs > 0 && now < lastInboundMs + REPLY_WINDOW_MS,
    messages: shaped
  };
}

// Zwischenspeicher je Function-Instanz (warm). Schluessel enthalten den Mandanten, nie den Token.
const listCache = new Map();
const messageCache = new Map();
function trimCache(map, max = 400) { if (map.size > max) map.clear(); }

async function listConversations(tenantKey, token) {
  const hit = listCache.get(tenantKey);
  if (hit && Date.now() - hit.at < LIST_CACHE_MS) return hit.list;
  const qs = new URLSearchParams({ platform: 'instagram', fields: 'id,updated_time,participants', limit: String(MAX_CONVERSATIONS) });
  const payload = await graph(`me/conversations?${qs.toString()}`, { token });
  const list = (Array.isArray(payload && payload.data) ? payload.data : []).filter((c) => c && c.id).slice(0, MAX_CONVERSATIONS);
  listCache.set(tenantKey, { at: Date.now(), list });
  trimCache(listCache);
  return list;
}

async function conversationMessages(tenantKey, token, conv, { fresh = false } = {}) {
  const key = `${tenantKey}|${conv.id}|${conv.updated_time || ''}`;
  if (!fresh && conv.updated_time && messageCache.has(key)) return messageCache.get(key);
  const payload = await graph(`${encodeURIComponent(conv.id)}?${new URLSearchParams({ fields: `participants,${MSG_FIELDS}` }).toString()}`, { token });
  const messages = Array.isArray(payload && payload.messages && payload.messages.data) ? payload.messages.data : [];
  const result = { participants: payload && payload.participants, messages };
  if (conv.updated_time) { messageCache.set(key, result); trimCache(messageCache); }
  return result;
}

/** Live-Gespraeche eines Kontos, neueste zuerst. Hoechstens drei Abrufe gleichzeitig. */
async function liveThreads({ tenantKey, token, own, assistantTexts }) {
  const list = await listConversations(tenantKey, token);
  const results = new Array(list.length);
  let next = 0;
  async function worker() {
    while (next < list.length) {
      const index = next; next += 1;
      const conv = list[index];
      const detail = await conversationMessages(tenantKey, token, conv);
      results[index] = shapeThread({ ...conv, participants: conv.participants || detail.participants }, detail.messages, own, assistantTexts);
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  return results.filter(Boolean).sort((a, b) => String(b.lastMessageAt).localeCompare(String(a.lastMessageAt)));
}

/** Ein Gespraech frisch von Instagram (fuer die Pruefung vor dem Senden, ohne Zwischenspeicher). */
async function freshThread({ tenantKey, token, own, threadId }) {
  const detail = await conversationMessages(tenantKey, token, { id: threadId }, { fresh: true });
  return shapeThread({ id: threadId, participants: detail.participants }, detail.messages, own);
}

async function sendText({ token, recipientId, text }) {
  const payload = await graph('me/messages', { token, method: 'POST', body: { recipient: { id: String(recipientId) }, message: { text } }, timeoutMs: SEND_TIMEOUT_MS });
  return { messageId: String((payload && payload.message_id) || '') };
}

/** Nach dem Senden: Liste und Gespraech beim naechsten Abruf neu laden. */
function forgetTenant(tenantKey) {
  listCache.delete(tenantKey);
  for (const key of messageCache.keys()) if (key.startsWith(`${tenantKey}|`)) messageCache.delete(key);
}

function resetCachesForTests() { listCache.clear(); messageCache.clear(); }

module.exports = {
  IgGraphError, GRAPH, REPLY_WINDOW_MS, MAX_CONVERSATIONS,
  liveThreads, freshThread, sendText, forgetTenant, shapeThread, normText, resetCachesForTests
};
