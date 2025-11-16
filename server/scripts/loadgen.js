import 'dotenv/config';
import fetch from 'node-fetch';
import { randomUUID } from 'crypto';

const API = process.env.API_URL || 'http://localhost:4000';
const rate = Number(process.env.LG_RATE || 50); // events per tick
const intervalMs = Number(process.env.LG_INTERVAL || 1000);

async function getToken() {
  const r = await fetch(`${API}/token`);
  const j = await r.json();
  return j.token;
}

const token = await getToken();

async function tick() {
  const now = Date.now();
  const events = Array.from({ length: rate }).map((_, i) => ({
    eventId: randomUUID(),
    ts: now,
    userId: `user-${1 + (i % 100)}`,
    sessionId: `sess-${1 + (i % 1000)}`,
    route: ['/', '/pricing', '/dashboard', '/login', '/settings'][i % 5],
    action: ['view', 'click', 'error'][i % 10 === 0 ? 2 : (i % 2)],
    metadata: {}
  }));
  await fetch(`${API}/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(events)
  });
}

console.log(`Loadgen started: ${rate}/tick every ${intervalMs}ms -> ${API}`);
setInterval(tick, intervalMs);

