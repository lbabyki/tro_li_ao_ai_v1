import crypto from 'node:crypto';
import fetch from 'node-fetch';

export default function (agenda) {
  agenda.define('webhook:deliver', { priority: 'high', concurrency: 10 }, async (job) => {
    const { url, payload, secret } = job.attrs.data || {};
    const body = JSON.stringify(payload || {});
    const sig = crypto.createHmac('sha256', secret || '').update(body).digest('hex');
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Signature': sig }, body });
    if (!res.ok) throw new Error(`Webhook failed: ${res.status}`);
  });
}

