// Liefert die Live-Konversationen (Threads + Nachrichtenverlauf) fuer ein verbundenes Instagram-Konto.
// Zugriff streng ueber das signierte Einladungs-Token (channel === 'instagram'); gelesen wird nur der eigene
// Mandant. Seit 14.12.2026 zwei Wege: „live“ (direkt von Instagram, mit Antwortfeld) und „history“ (n8n-Verlauf,
// nur lesen). Der Zugang selbst verlaesst den Server nie.
const { verifyInviteToken } = require('../../meta/_invite.js');
const { config } = require('../_n8n.js');
const { getInstagramTenant, listInstagramHistory, REPLY_COLUMN } = require('../_igTenant.js');
const { openReplyToken, replyCopyEnabled } = require('../_igToken.js');
const { liveThreads, IgGraphError, normText } = require('../_igGraph.js');
const { queryOf } = require('../_state.js');

const MAX_THREADS = 20;
const MAX_HISTORY_ROWS = 250;

function normalizeRole(value) {
  const role = String(value || '').trim().toLowerCase();
  if (role === 'assistant' || role === 'ai' || role === 'bot') return 'assistant';
  if (role === 'owner' || role === 'human' || role === 'agent' || role === 'echo') return 'owner';
  return 'inbound';
}

function parseTimestamp(value) {
  if (value === undefined || value === null || value === '') return 0;
  const raw = String(value).trim();
  if (/^\d{10,13}$/.test(raw)) {
    const num = Number(raw);
    return raw.length <= 10 ? num * 1000 : num;
  }
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : 0;
}

function threadLabel(threadId) {
  const clean = String(threadId || '').trim();
  if (clean.length > 6) return `Instagram User · …${clean.slice(-6)}`;
  return `Instagram User · ${clean}`;
}

function buildThreads(rows) {
  const byThread = new Map();
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const threadId = String(row.wa_id || '').trim();
    const text = String(row.text || '').trim();
    if (!threadId || !text) continue;
    const createdAt = String(row.created_at || row.createdAt || '');
    const msg = {
      id: String(row.id !== undefined && row.id !== null ? row.id : `${threadId}:${i}`),
      role: normalizeRole(row.role),
      text,
      createdAt,
      _ts: parseTimestamp(createdAt),
      _idx: i
    };
    if (!byThread.has(threadId)) byThread.set(threadId, []);
    byThread.get(threadId).push(msg);
  }

  const threads = [];
  for (const [threadId, list] of byThread.entries()) {
    list.sort((a, b) => {
      if (a._ts !== b._ts) return a._ts - b._ts;
      const aNum = Number(a.id);
      const bNum = Number(b.id);
      if (Number.isFinite(aNum) && Number.isFinite(bNum) && aNum !== bNum) return aNum - bNum;
      return a._idx - b._idx;
    });
    const last = list[list.length - 1];
    threads.push({
      threadId,
      label: threadLabel(threadId),
      messageCount: list.length,
      lastMessageAt: last.createdAt || '',
      preview: last.text.slice(0, 100),
      _lastTs: last._ts,
      messages: list.map(({ id, role, text, createdAt }) => ({ id, role, text, createdAt }))
    });
  }

  threads.sort((a, b) => b._lastTs - a._lastTs);
  return threads.slice(0, MAX_THREADS).map(({ threadId, label, messageCount, lastMessageAt, preview, messages }) => ({
    threadId, label, messageCount, lastMessageAt, preview, messages
  }));
}

// Texte, die der Assistent laut n8n-Verlauf geschrieben hat (Live-Ansicht kennzeichnet sie als „HYBOTE assistant“).
// Kurz zwischengespeichert, damit nicht jeder Abruf alle 5 Sekunden die n8n-Tabelle liest.
const assistantCache = new Map();
async function assistantTextsFor(tenantKey, historyRows, historyTableId) {
  const hit = assistantCache.get(tenantKey);
  if (!historyRows && hit && Date.now() - hit.at < 20000) return hit.texts;
  const rows = historyRows || (historyTableId ? await listInstagramHistory(historyTableId, MAX_HISTORY_ROWS).catch(() => []) : []);
  const texts = new Set(rows.filter((r) => r && normalizeRole(r.role) === 'assistant').map((r) => normText(r.text)).filter(Boolean));
  assistantCache.set(tenantKey, { at: Date.now(), texts });
  if (assistantCache.size > 500) assistantCache.clear();
  return texts;
}

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ ok: false, code: 'METHOD_NOT_ALLOWED' });
  }

  const token = queryOf(request).get('token') || '';
  const invite = verifyInviteToken(token);
  if (!invite) return response.status(401).json({ ok: false, code: 'INVITE_INVALID' });
  if (invite.channel !== 'instagram') return response.status(403).json({ ok: false, code: 'INVITE_CHANNEL_MISMATCH' });

  const cfg = config();
  if (!cfg.baseUrl || !cfg.apiKey) {
    return response.status(200).json({ ok: true, configured: false, mode: 'history', replyEnabled: false, reauth: false, account: null, threads: [] });
  }

  try {
    const row = await getInstagramTenant(invite.tenantKey);
    const connected = Boolean(row && String(row.status || '') === 'connected');
    const account = row
      ? {
          connected,
          username: String(row.username || ''),
          accountType: String(row.account_type || ''),
          igUserId: String(row.ig_user_id || ''),
          agentStatus: String(row.agent_status || ''),
          connectedAt: String(row.connected_at || '')
        }
      : { connected: false, username: '', accountType: '', igUserId: '', agentStatus: '', connectedAt: '' };

    const historyTableId = row && row.history_table_id ? String(row.history_table_id) : '';

    // Live-Weg (14.12.2026): mit verschluesselter Zugangskopie direkt von Instagram. Ohne Kopie (Verbindung vor
    // dem 14.12. oder IG_TOKEN_KEY fehlt) bleibt alles wie vorher: Verlauf aus n8n, nur lesen.
    const sealed = connected && row ? String(row[REPLY_COLUMN] || '') : '';
    const access = sealed ? openReplyToken(sealed, invite.tenantKey) : null;
    let reauth = Boolean(connected && sealed && replyCopyEnabled() && !access);
    if (access) {
      try {
        const assistantTexts = await assistantTextsFor(invite.tenantKey, null, historyTableId);
        const own = { id: account.igUserId, username: account.username };
        const threads = await liveThreads({ tenantKey: invite.tenantKey, token: access.token, own, assistantTexts });
        return response.status(200).json({ ok: true, configured: true, mode: 'live', replyEnabled: true, reauth: false, account, threads });
      } catch (error) {
        if (!(error instanceof IgGraphError)) throw error;
        if (error.kind === 'auth') reauth = true;
        else if (error.kind === 'rate') return response.status(429).json({ ok: false, code: 'INSTAGRAM_BUSY' });
        else return response.status(502).json({ ok: false, code: 'MESSAGES_UNAVAILABLE' });
      }
    }

    const historyRows = historyTableId ? await listInstagramHistory(historyTableId, MAX_HISTORY_ROWS) : [];
    const threads = buildThreads(historyRows);

    return response.status(200).json({ ok: true, configured: true, mode: 'history', replyEnabled: false, reauth, account, threads });
  } catch (_error) {
    return response.status(502).json({ ok: false, code: 'MESSAGES_UNAVAILABLE' });
  }
};
module.exports.buildThreads = buildThreads;
