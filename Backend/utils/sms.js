'use strict';
/**
 * SMS sending. Off until configured in Backend/.env:
 *
 *   SMS_PROVIDER=msg91            MSG91 Flow API (India, DLT)
 *   MSG91_AUTH_KEY=...            your MSG91 auth key
 *   MSG91_TEMPLATE_ID=...         a DLT-approved flow whose text is a single variable ##message##
 *   MSG91_TEMPLATE_<KIND>=...     optional: a flow per reminder kind (e.g. MSG91_TEMPLATE_CREDIT_DUE)
 *
 *   SMS_PROVIDER=webhook          any other gateway, through your own small HTTP endpoint
 *   SMS_WEBHOOK_URL=https://...   receives POST { to, message, kind } as JSON
 *   SMS_WEBHOOK_TOKEN=...         optional, sent as "Authorization: Bearer <token>"
 *
 * Indian numbers are sent as 91XXXXXXXXXX.
 */
const Logger = require('./logger');

const provider = () => String(process.env.SMS_PROVIDER || '').toLowerCase();

function isConfigured() {
  if (provider() === 'msg91') return !!(process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID);
  if (provider() === 'webhook') return !!process.env.SMS_WEBHOOK_URL;
  return false;
}

function describe() {
  return { configured: isConfigured(), provider: provider() || null };
}

/** 10-digit Indian mobile → 91XXXXXXXXXX; anything else → null. */
function normalizePhone(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  const ten = d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(ten) ? `91${ten}` : null;
}

async function post(url, body, headers) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: ctrl.signal });
    const text = await res.text();
    if (!res.ok) throw new Error(`${res.status} ${text.slice(0, 200)}`);
    return text;
  } finally {
    clearTimeout(timer);
  }
}

/** Send one SMS. Resolves { ok, error }. Never throws. */
async function sendSms(phone, message, kind = 'general') {
  if (!isConfigured()) return { ok: false, error: 'SMS is not set up' };
  const to = normalizePhone(phone);
  if (!to) return { ok: false, error: 'Not a valid mobile number' };
  try {
    if (provider() === 'msg91') {
      const template = process.env[`MSG91_TEMPLATE_${String(kind).toUpperCase()}`] || process.env.MSG91_TEMPLATE_ID;
      await post('https://control.msg91.com/api/v5/flow/', { template_id: template, short_url: '0', recipients: [{ mobiles: to, message }] },
        { authkey: process.env.MSG91_AUTH_KEY, accept: 'application/json' });
    } else {
      await post(process.env.SMS_WEBHOOK_URL, { to, message, kind },
        process.env.SMS_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.SMS_WEBHOOK_TOKEN}` } : {});
    }
    return { ok: true };
  } catch (error) {
    Logger.error(`SMS to ${to.slice(0, 4)}****** failed: ${error.message}`);
    return { ok: false, error: error.message.slice(0, 300) };
  }
}

module.exports = { sendSms, isConfigured, describe, normalizePhone };
