'use strict';
/**
 * Audit trail: records every change made through the API (POST/PUT/PATCH/DELETE),
 * plus data exports, once the response has been sent. Never blocks or fails a request.
 */
const Logger = require('../utils/logger');

const SECRET = /pass|token|secret|otp|pin\b|aadhaar|pan_number|signature|image|photo|logo/i;
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const ALWAYS_LOG = [/^\/api\/backup/];
const SKIP = [/^\/api\/auth\/(verify|refresh)/];
const ACTIONS = { POST: 'create', PUT: 'update', PATCH: 'update', DELETE: 'delete' };

/** Top-level scalar fields only, secrets removed, arrays summarised; at most ~1500 chars. */
function summarize(body) {
  if (!body || typeof body !== 'object') return null;
  const out = {};
  for (const [k, v] of Object.entries(body)) {
    if (SECRET.test(k)) out[k] = '[hidden]';
    else if (Array.isArray(v)) out[k] = `[${v.length} item${v.length === 1 ? '' : 's'}]`;
    else if (v && typeof v === 'object') out[k] = '{…}';
    else if (typeof v === 'string' && v.length > 120) out[k] = `${v.slice(0, 120)}…`;
    else out[k] = v;
  }
  const text = JSON.stringify(out);
  return text === '{}' ? null : text.slice(0, 1500);
}

/** /api/sales/12/cancel → { entity: 'sales', entity_id: '12', action: 'cancel' } */
function describe(method, path) {
  const parts = path.replace(/^\/api\//, '').split('/').filter(Boolean);
  const entity = (parts[0] || '').slice(0, 60) || null;
  const idIndex = parts.findIndex((p, i) => i > 0 && /^\d+$/.test(p));
  const entity_id = idIndex > 0 ? parts[idIndex] : null;
  const tail = parts[parts.length - 1];
  let action = ACTIONS[method] || method.toLowerCase();
  if (parts.length > 1 && !/^\d+$/.test(tail)) action = tail.slice(0, 30);
  return { entity, entity_id, action };
}

function audit(req, res, next) {
  const path = (req.originalUrl || req.url || '').split('?')[0];
  const wanted = (MUTATING.has(req.method) || ALWAYS_LOG.some((r) => r.test(path))) && !SKIP.some((r) => r.test(path));
  if (!wanted || !path.startsWith('/api/')) return next();

  res.on('finish', () => {
    // Required lazily so a model problem can never stop the server from starting.
    let models;
    try { models = require('../models'); } catch { return; }
    if (!models.AuditLog) return;
    const user = req.user || {};
    const { entity, entity_id, action } = describe(req.method, path);
    const loginName = path.startsWith('/api/auth') && req.body ? req.body.username || req.body.email : null;
    models.AuditLog.create({
      user_id: user.employee_id || user.id || null,
      user_name: String(user.username || user.full_name || user.email || loginName || '').slice(0, 120) || null,
      method: req.method,
      path: path.slice(0, 255),
      entity,
      entity_id,
      action,
      status_code: res.statusCode,
      ip: String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim().slice(0, 64) || null,
      details: summarize(req.body),
      created_at: new Date(),
    }).catch((e) => Logger.warn(`audit log not written: ${e.message}`));
  });
  return next();
}

module.exports = { audit, summarize, describe };
