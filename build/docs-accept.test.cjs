// Online-Annahme mit gezeichneter Unterschrift (07.12.2026). Blob-Speicher und n8n sind nachgebaut (Module._load),
// es geht nichts ins Netz. Aufruf: node --test build/docs-accept.test.cjs
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const Module = require('node:module');
const test = require('node:test');
const zlib = require('node:zlib');

const SECRET = 's'.repeat(48);
const JTI = 'a'.repeat(32);
const blobs = new Map();
const puts = [];
let row = null;
const rowUpdates = [];

const fakeBlob = {
  async get(pathname) {
    const body = blobs.get(pathname);
    return body ? { statusCode: 200, stream: new Blob([body]).stream() } : null;
  },
  async put(pathname, body, options) {
    puts.push({ pathname, options, at: rowUpdates.length });
    blobs.set(pathname, Buffer.from(body));
    return { pathname, url: `https://blob.test/${pathname}` };
  }
};
const fakeN8n = {
  async n8nJson(path, options = {}) {
    if (!options.method) return { data: row ? [row] : [] };
    const parsed = JSON.parse(options.body);
    const status = parsed.filter.filters.find((f) => f.columnName === 'status');
    if (row && (!status || status.value === row.status)) { rowUpdates.push(parsed.data); Object.assign(row, parsed.data); }
    return {};
  }
};
const originalLoad = Module._load;
Module._load = function load(request, parent, isMain) {
  if (request === '@vercel/blob') return fakeBlob;
  if (request.endsWith('connect/_n8n.js')) return fakeN8n;
  return originalLoad.call(this, request, parent, isMain);
};
const handler = require('../api/docs/[...path].js');
const { parseSignature } = handler;

function b64url(buffer) { return buffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function token() {
  const payload = b64url(Buffer.from(JSON.stringify({ v: 1, jti: JTI, num: 'HYB-A-2026-0001', exp: Math.floor(Date.now() / 1000) + 3600 })));
  return `${payload}.${b64url(crypto.createHmac('sha256', SECRET).update(payload).digest())}`;
}
function png(width = 360, height = 120) {
  const raw = Buffer.alloc((width + 1) * height, 255);
  for (let y = 0; y < height; y++) raw[y * (width + 1)] = 0;
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const dataUrl = (buf) => `data:image/png;base64,${buf.toString('base64')}`;
function response() {
  return {
    headers: {}, statusCode: 200,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
    send(payload) { this.body = payload; return this; }
  };
}
async function accept(extra) {
  const res = response();
  await handler({
    method: 'POST', url: '/api/docs/accept', headers: { 'x-forwarded-for': '203.0.113.9', 'user-agent': 'QA' },
    body: { d: token(), name: 'Erika Muster', role: 'Geschäftsführerin', email: 'erika@example.test', confirm: true, ...extra }
  }, res);
  return res;
}

test.beforeEach(() => {
  process.env.DOC_ACCEPT_SECRET = SECRET;
  process.env.DOCS_BLOB_TOKEN = 'blob-test';
  process.env.N8N_BASE_URL = 'https://n8n.test';
  process.env.N8N_API_KEY = 'k';
  process.env.N8N_OPS_DOCS_TABLE_ID = 'docs';
  blobs.clear(); puts.length = 0; rowUpdates.length = 0;
  blobs.set(`angebote/${JTI}/manifest.json`, Buffer.from(JSON.stringify({ jti: JTI, number: 'HYB-A-2026-0001', company: 'Beispiel GmbH', language: 'de', items: [], documents: [] })));
  row = { jti: JTI, status: 'VIEWED', viewed_at: '2026-12-07T10:00:00Z' };
});

test('parseSignature: nur echtes PNG in sinnvoller Größe', () => {
  assert.ok(parseSignature(dataUrl(png())));
  assert.equal(parseSignature('data:image/jpeg;base64,AAAA'), null);
  assert.equal(parseSignature(`data:image/png;base64,${Buffer.from('<svg onload=alert(1)>').toString('base64')}`), null);
  assert.equal(parseSignature(dataUrl(png(40, 20))), null, 'zu klein');
  assert.equal(parseSignature(dataUrl(Buffer.concat([png(), Buffer.alloc(160000)]))), null, 'zu groß');
});

test('Annahme ohne Unterschrift: 400 SIGNATURE_REQUIRED, nichts geschrieben', async () => {
  const res = await accept({});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, 'SIGNATURE_REQUIRED');
  assert.equal(row.status, 'VIEWED');
  assert.equal(puts.length, 0);
});

test('Annahme mit ungültigem Bild: 400 SIGNATURE_INVALID, nichts geschrieben', async () => {
  const res = await accept({ signature: 'data:image/png;base64,AAAA' });
  assert.equal(res.body.code, 'SIGNATURE_INVALID');
  assert.equal(row.status, 'VIEWED');
  assert.equal(puts.length, 0);
});

test('Annahme mit Unterschrift: Bild zuerst im privaten Speicher, dann ACCEPTED', async () => {
  const image = png();
  const res = await accept({ signature: dataUrl(image) });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.state, 'accepted');
  assert.equal(puts.length, 1);
  assert.equal(puts[0].pathname, `angebote/${JTI}/signature.png`);
  assert.deepEqual([puts[0].options.access, puts[0].options.contentType, puts[0].options.addRandomSuffix, puts[0].options.allowOverwrite], ['private', 'image/png', false, true]);
  assert.equal(puts[0].at, 0, 'Bild vor der Statusänderung');
  assert.ok(blobs.get(`angebote/${JTI}/signature.png`).equals(image));
  assert.equal(row.status, 'ACCEPTED');
  assert.equal(row.accepted_name, 'Erika Muster');
  assert.equal(row.accepted_ip, '203.0.113.9');
  assert.equal(row.needs_sync, 'yes');
});

test('Schon angenommen: kein zweites Bild', async () => {
  row.status = 'ACCEPTED';
  const res = await accept({ signature: dataUrl(png()) });
  assert.equal(res.statusCode, 200);
  assert.equal(puts.length, 0);
});
