// Antwortfeld der Kundenseite (14.12.2026): verschluesselte Zugangskopie, Live-Ansicht direkt von Instagram,
// Antwort von Hand ueber ig/reply. n8n und Instagram sind nachgebaut (global.fetch), es geht nichts nach aussen.
const assert = require('node:assert/strict');
const test = require('node:test');

const { sealReplyToken, openReplyToken, replyCopyEnabled } = require('../api/connect/_igToken.js');
const { storeReplyToken } = require('../api/connect/_igTenant.js');
const { resetCachesForTests } = require('../api/connect/_igGraph.js');
const messagesHandler = require('../api/connect/_handlers/ig-messages.js');
const replyHandler = require('../api/connect/_handlers/ig-reply.js');
const { signInviteToken } = require('../api/meta/_invite.js');

const ORIGINAL_ENV = { ...process.env };
const ORIGINAL_FETCH = global.fetch;
const KEY = 'c'.repeat(64);
const OWN_ID = '17841400000000001';
const CUSTOMER_ID = '9988776655';

function configure() {
  process.env.META_INVITE_SECRET = 'b'.repeat(64);
  process.env.N8N_BASE_URL = 'https://n8n.example.test';
  process.env.N8N_API_KEY = 'test-n8n-key';
  process.env.N8N_IG_TENANT_TABLE_ID = 'ig-tenants-table';
  process.env.N8N_ONBOARDING_LOG_TABLE_ID = 'log-table';
  process.env.IG_TOKEN_KEY = KEY;
  resetCachesForTests();
}

test.beforeEach(configure);
test.afterEach(() => { process.env = { ...ORIGINAL_ENV }; global.fetch = ORIGINAL_FETCH; });

function makeInvite(tenantKey, channel = 'instagram') {
  return signInviteToken({ company: 'Test Estates', email: 'owner@example.test', tenantKey, language: 'en', inviteId: `inv-${tenantKey}`, channel });
}

function createResponse() {
  return {
    headers: {}, statusCode: 200,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; }
  };
}

let ipCounter = 1;
function replyRequest(body, { origin = 'https://hybote.ai', csrf = 'csrf-ok', cookieCsrf = 'csrf-ok', method = 'POST', ip } = {}) {
  return {
    method,
    url: '/api/connect/ig/reply',
    headers: {
      origin,
      cookie: cookieCsrf ? `hybote_connect_csrf=${cookieCsrf}` : '',
      'x-hybote-csrf': csrf,
      'x-forwarded-for': ip || `10.0.0.${ipCounter++}`
    },
    body: JSON.stringify(body)
  };
}

function jsonResponse(payload, status = 200) {
  return { ok: status >= 200 && status < 300, status, async json() { return payload; } };
}

const iso = (msAgo) => new Date(Date.now() - msAgo).toISOString();
const HOUR = 60 * 60 * 1000;

/** Nachgebautes n8n + Instagram. Gibt die Liste der Aufrufe zurueck. */
function mockWorld({ tenantKey, row = {}, conversations, detail, send, history = [] }) {
  const calls = [];
  global.fetch = async (url, options = {}) => {
    const u = String(url);
    calls.push({ url: u, options });
    if (u.includes('/data-tables/ig-tenants-table/rows?')) {
      return jsonResponse({ data: [{ tenant_key: tenantKey, username: 'hyboteai', account_type: 'BUSINESS', ig_user_id: OWN_ID, status: 'connected', history_table_id: history.length ? 'hist-1' : '', ...row }] });
    }
    if (u.includes('/data-tables/hist-1/rows?')) return jsonResponse({ data: history });
    if (u.includes('/data-tables/log-table/rows/upsert')) return jsonResponse({ data: [] });
    if (u.startsWith('https://graph.instagram.com/v24.0/me/conversations')) return conversations();
    if (u.startsWith('https://graph.instagram.com/v24.0/me/messages')) return send(JSON.parse(options.body), options);
    if (u.startsWith('https://graph.instagram.com/v24.0/')) return detail(u);
    throw new Error(`Unexpected fetch: ${u}`);
  };
  return calls;
}

function conversationDetail({ lastInboundAgo = HOUR, extra = [] } = {}) {
  return jsonResponse({
    participants: { data: [{ id: OWN_ID, username: 'hyboteai' }, { id: CUSTOMER_ID, username: 'lena.buyer' }] },
    messages: { data: [
      ...extra,
      { id: 'm3', created_time: iso(lastInboundAgo), from: { id: CUSTOMER_ID, username: 'lena.buyer' }, message: 'Is the 2BR in Marina still available?' },
      { id: 'm2', created_time: iso(lastInboundAgo + 60000), from: { id: OWN_ID, username: 'hyboteai' }, message: 'Happy to help! What budget range do you have in mind?' },
      { id: 'm1', created_time: iso(lastInboundAgo + 120000), from: { id: CUSTOMER_ID, username: 'lena.buyer' }, message: 'Hi there' }
    ] }
  });
}

// ---------- Zugangskopie ----------

test('sealed token opens only for its own tenant, not when tampered, expired or without key', () => {
  const sealed = sealReplyToken({ tenantKey: 'tenant-a', token: 'IGAA-secret', expiresAt: Date.now() + 86400000 });
  assert.match(sealed, /^v1\./);
  assert.ok(!sealed.includes('IGAA-secret'));
  assert.equal(openReplyToken(sealed, 'tenant-a').token, 'IGAA-secret');
  assert.equal(openReplyToken(sealed, 'tenant-b'), null);
  const parts = sealed.split('.');
  parts[3] = parts[3].slice(0, -2) + (parts[3].endsWith('A') ? 'BB' : 'AA');
  assert.equal(openReplyToken(parts.join('.'), 'tenant-a'), null);
  const expired = sealReplyToken({ tenantKey: 'tenant-a', token: 'old', expiresAt: Date.now() - 1000 });
  assert.equal(openReplyToken(expired, 'tenant-a'), null);
  process.env.IG_TOKEN_KEY = '';
  assert.equal(replyCopyEnabled(), false);
  assert.equal(sealReplyToken({ tenantKey: 'tenant-a', token: 'x', expiresAt: 0 }), null);
  assert.equal(openReplyToken(sealed, 'tenant-a'), null);
});

test('storeReplyToken writes the copy directly when the column exists, without touching columns', async () => {
  const calls = [];
  global.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), method: options.method || 'GET', body: options.body ? JSON.parse(options.body) : null });
    if (String(url).includes('/columns')) throw new Error('columns must not be touched');
    return jsonResponse({ ok: true });
  };
  await storeReplyToken('tenant-store', 'v1.sealed');
  const upserts = calls.filter((c) => c.url.endsWith('/rows/upsert'));
  assert.equal(upserts.length, 1);
  assert.equal(upserts[0].body.data.reply_token_enc, 'v1.sealed');
  assert.equal(upserts[0].body.filter.filters[0].value, 'tenant-store');
  assert.deepEqual(Object.keys(upserts[0].body.data).sort(), ['reply_token_enc', 'tenant_key', 'updated_at']);
});

test('storeReplyToken creates a missing column and writes again once', async () => {
  const calls = [];
  let upsertCount = 0;
  global.fetch = async (url, options = {}) => {
    const method = options.method || 'GET';
    calls.push({ url: String(url), method, body: options.body ? JSON.parse(options.body) : null });
    if (String(url).endsWith('/rows/upsert')) { upsertCount += 1; return upsertCount === 1 ? jsonResponse({ message: 'unknown column reply_token_enc' }, 400) : jsonResponse({ ok: true }); }
    if (String(url).endsWith('/columns') && method === 'GET') return jsonResponse({ data: [{ name: 'tenant_key' }] });
    return jsonResponse({ ok: true });
  };
  await storeReplyToken('tenant-missing-col', 'v1.sealed');
  const post = calls.find((c) => c.url.endsWith('/columns') && c.method === 'POST');
  assert.deepEqual(post.body, { name: 'reply_token_enc', type: 'string' });
  assert.equal(upsertCount, 2);
});

test('storeReplyToken reports the error when the column cannot be created', async () => {
  global.fetch = async (url, options = {}) => {
    if (String(url).endsWith('/rows/upsert')) return jsonResponse({ message: 'unknown column' }, 400);
    if (String(url).includes('/columns')) return jsonResponse({ message: 'Forbidden' }, 403);
    return jsonResponse({ ok: true });
  };
  await assert.rejects(storeReplyToken('tenant-no-scope', 'v1.sealed'), (error) => error.message === 'N8N_API_ERROR' && error.status === 400 && error.columnStatus === 403);
});

// ---------- Live-Ansicht ----------

test('ig/messages reads live threads from Instagram when a reply copy exists', async () => {
  const tenantKey = 'live-tenant';
  const sealed = sealReplyToken({ tenantKey, token: 'IGAA-live', expiresAt: Date.now() + 86400000 });
  const calls = mockWorld({
    tenantKey,
    row: { reply_token_enc: sealed },
    history: [{ wa_id: CUSTOMER_ID, role: 'assistant', text: 'Happy to help!  What budget range do you have in mind?' }],
    conversations: () => jsonResponse({ data: [{ id: 'aWdfConv1', updated_time: iso(HOUR) }] }),
    detail: () => conversationDetail()
  });
  const res = createResponse();
  await messagesHandler({ method: 'GET', url: `/api/connect/ig/messages?token=${encodeURIComponent(makeInvite(tenantKey))}`, headers: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.mode, 'live');
  assert.equal(res.body.replyEnabled, true);
  assert.equal(res.body.account.username, 'hyboteai');
  assert.equal(JSON.stringify(res.body).includes('IGAA-live'), false, 'token never reaches the browser');
  assert.equal(JSON.stringify(res.body).includes('reply_token_enc'), false);
  const [thread] = res.body.threads;
  assert.equal(thread.threadId, 'aWdfConv1');
  assert.equal(thread.label, '@lena.buyer');
  assert.equal(thread.recipientId, CUSTOMER_ID);
  assert.equal(thread.canReply, true);
  assert.deepEqual(thread.messages.map((m) => m.role), ['inbound', 'assistant', 'inbound']);
  const graphCall = calls.find((c) => c.url.includes('graph.instagram.com'));
  assert.equal(graphCall.options.headers.Authorization, 'Bearer IGAA-live');
  assert.equal(graphCall.url.includes('IGAA-live'), false, 'token only in the header, never in the URL');
});

test('ig/messages falls back to history and asks for reconnect when Instagram rejects the copy', async () => {
  const tenantKey = 'reauth-tenant';
  const sealed = sealReplyToken({ tenantKey, token: 'IGAA-dead', expiresAt: Date.now() + 86400000 });
  mockWorld({
    tenantKey,
    row: { reply_token_enc: sealed },
    conversations: () => jsonResponse({ error: { code: 190, message: 'Error validating access token' } }, 400),
    detail: () => { throw new Error('not reached'); }
  });
  const res = createResponse();
  await messagesHandler({ method: 'GET', url: `/api/connect/ig/messages?token=${encodeURIComponent(makeInvite(tenantKey))}`, headers: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.mode, 'history');
  assert.equal(res.body.replyEnabled, false);
  assert.equal(res.body.reauth, true);
});

test('ig/messages keeps the old read-only path for connections without a copy', async () => {
  const tenantKey = 'old-tenant';
  mockWorld({ tenantKey, conversations: () => { throw new Error('no graph call expected'); }, detail: () => { throw new Error('no graph call expected'); } });
  const res = createResponse();
  await messagesHandler({ method: 'GET', url: `/api/connect/ig/messages?token=${encodeURIComponent(makeInvite(tenantKey))}`, headers: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.mode, 'history');
  assert.equal(res.body.reauth, false);
});

// ---------- Antworten ----------

test('ig/reply guards: method, origin, csrf, invite, channel, text, thread', async () => {
  const tenantKey = 'guard-tenant';
  const ok = { inviteToken: makeInvite(tenantKey), threadId: 'aWdfConv1', text: 'Hello' };
  const cases = [
    [replyRequest(ok, { method: 'GET' }), 405, 'METHOD_NOT_ALLOWED'],
    [replyRequest(ok, { origin: 'https://evil.example' }), 403, 'ORIGIN_NOT_ALLOWED'],
    [replyRequest(ok, { csrf: 'other' }), 403, 'CSRF_VALIDATION_FAILED'],
    [replyRequest({ ...ok, inviteToken: 'bad.token' }), 401, 'INVITE_INVALID'],
    [replyRequest({ ...ok, inviteToken: makeInvite(tenantKey, 'email') }), 403, 'INVITE_CHANNEL_MISMATCH'],
    [replyRequest({ ...ok, text: '   ' }), 400, 'TEXT_EMPTY'],
    [replyRequest({ ...ok, text: 'x'.repeat(1001) }), 400, 'TEXT_TOO_LONG'],
    [replyRequest({ ...ok, threadId: '../me/messages' }), 400, 'THREAD_INVALID']
  ];
  global.fetch = async () => { throw new Error('nothing may be fetched'); };
  for (const [request, status, code] of cases) {
    const res = createResponse();
    await replyHandler(request, res);
    assert.equal(res.statusCode, status, code);
    assert.equal(res.body.code, code);
  }
});

test('ig/reply refuses without a stored copy', async () => {
  const tenantKey = 'nocopy-tenant';
  mockWorld({ tenantKey, conversations: () => { throw new Error('x'); }, detail: () => { throw new Error('x'); } });
  const res = createResponse();
  await replyHandler(replyRequest({ inviteToken: makeInvite(tenantKey), threadId: 'aWdfConv1', text: 'Hello' }), res);
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, 'REPLY_NOT_AVAILABLE');
});

test('ig/reply sends to the verified customer of the thread and logs without text', async () => {
  const tenantKey = 'send-tenant';
  const sealed = sealReplyToken({ tenantKey, token: 'IGAA-send', expiresAt: Date.now() + 86400000 });
  let sentBody = null;
  let sentHeaders = null;
  const calls = mockWorld({
    tenantKey,
    row: { reply_token_enc: sealed },
    conversations: () => { throw new Error('list not needed'); },
    detail: () => conversationDetail(),
    send: (body, options) => { sentBody = body; sentHeaders = options.headers; return jsonResponse({ recipient_id: CUSTOMER_ID, message_id: 'mid.sent.1' }); }
  });
  const res = createResponse();
  await replyHandler(replyRequest({ inviteToken: makeInvite(tenantKey), threadId: 'aWdfConv1', text: 'Yes, it is available. Viewing tomorrow?' }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.messageId, 'mid.sent.1');
  assert.deepEqual(sentBody, { recipient: { id: CUSTOMER_ID }, message: { text: 'Yes, it is available. Viewing tomorrow?' } });
  assert.equal(sentHeaders.Authorization, 'Bearer IGAA-send');
  const auditCall = calls.find((c) => c.url.includes('/data-tables/log-table/rows/upsert'));
  const audit = JSON.parse(auditCall.options.body).data;
  assert.equal(audit.outcome, 'IG_REPLY_OK');
  assert.equal(audit.detail.includes('Viewing'), false, 'message text never lands in the log');
});

test('ig/reply blocks when the last customer message is older than 24 hours', async () => {
  const tenantKey = 'window-tenant';
  const sealed = sealReplyToken({ tenantKey, token: 'IGAA-win', expiresAt: Date.now() + 86400000 });
  let sent = false;
  mockWorld({
    tenantKey, row: { reply_token_enc: sealed },
    conversations: () => { throw new Error('x'); },
    detail: () => conversationDetail({ lastInboundAgo: 25 * HOUR }),
    send: () => { sent = true; return jsonResponse({}); }
  });
  const res = createResponse();
  await replyHandler(replyRequest({ inviteToken: makeInvite(tenantKey), threadId: 'aWdfConv1', text: 'Hello' }), res);
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, 'WINDOW_CLOSED');
  assert.equal(sent, false);
});

test('ig/reply answers 404 for a thread that does not belong to the account', async () => {
  const tenantKey = 'foreign-tenant';
  const sealed = sealReplyToken({ tenantKey, token: 'IGAA-f', expiresAt: Date.now() + 86400000 });
  mockWorld({
    tenantKey, row: { reply_token_enc: sealed },
    conversations: () => { throw new Error('x'); },
    detail: () => jsonResponse({ error: { code: 100, message: 'Unsupported get request' } }, 400),
    send: () => { throw new Error('must not send'); }
  });
  const res = createResponse();
  await replyHandler(replyRequest({ inviteToken: makeInvite(tenantKey), threadId: 'aWdfForeign', text: 'Hello' }), res);
  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, 'THREAD_NOT_FOUND');
});

test('ig/reply reports an unclear outcome on timeout and never resends', async () => {
  const tenantKey = 'timeout-tenant';
  const sealed = sealReplyToken({ tenantKey, token: 'IGAA-t', expiresAt: Date.now() + 86400000 });
  let attempts = 0;
  mockWorld({
    tenantKey, row: { reply_token_enc: sealed },
    conversations: () => { throw new Error('x'); },
    detail: () => conversationDetail(),
    send: () => { attempts += 1; const e = new Error('aborted'); e.name = 'AbortError'; throw e; }
  });
  const res = createResponse();
  await replyHandler(replyRequest({ inviteToken: makeInvite(tenantKey), threadId: 'aWdfConv1', text: 'Hello' }), res);
  assert.equal(res.statusCode, 504);
  assert.equal(res.body.code, 'SEND_UNKNOWN');
  assert.equal(attempts, 1);
});

test('ig/reply maps Instagram window error 2534022 to WINDOW_CLOSED', async () => {
  const tenantKey = 'meta-window-tenant';
  const sealed = sealReplyToken({ tenantKey, token: 'IGAA-w', expiresAt: Date.now() + 86400000 });
  mockWorld({
    tenantKey, row: { reply_token_enc: sealed },
    conversations: () => { throw new Error('x'); },
    detail: () => conversationDetail(),
    send: () => jsonResponse({ error: { code: 10, error_subcode: 2534022, message: 'This message is sent outside of allowed window.' } }, 400)
  });
  const res = createResponse();
  await replyHandler(replyRequest({ inviteToken: makeInvite(tenantKey), threadId: 'aWdfConv1', text: 'Hello' }), res);
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, 'WINDOW_CLOSED');
});

test('ig/reply brakes after 12 messages from one device in 15 minutes', async () => {
  const tenantKey = 'brake-tenant';
  const sealed = sealReplyToken({ tenantKey, token: 'IGAA-b', expiresAt: Date.now() + 86400000 });
  mockWorld({
    tenantKey, row: { reply_token_enc: sealed },
    conversations: () => { throw new Error('x'); },
    detail: () => conversationDetail(),
    send: () => jsonResponse({ message_id: 'mid' })
  });
  let last;
  for (let i = 0; i < 13; i += 1) {
    last = createResponse();
    await replyHandler(replyRequest({ inviteToken: makeInvite(tenantKey), threadId: 'aWdfConv1', text: `Hello ${i}` }, { ip: '10.9.9.9' }), last);
  }
  assert.equal(last.statusCode, 429);
  assert.equal(last.body.code, 'TOO_MANY_ATTEMPTS');
});
