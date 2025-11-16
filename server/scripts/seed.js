import 'dotenv/config';
import { MongoClient } from 'mongodb';
import { randomUUID } from 'crypto';

const uri = process.env.MONGODB_URI || 'mongodb://root:example@localhost:27017/?authSource=admin';
const client = new MongoClient(uri);
await client.connect();
const db = client.db('realtime_analytics');
const events = db.collection('raw_events');

const now = Date.now();
const sample = Array.from({ length: 50 }).map((_, i) => ({
  eventId: randomUUID(),
  ts: now - Math.floor(Math.random() * 30000),
  userId: `user-${1 + (i % 5)}`,
  sessionId: `sess-${1 + (i % 10)}`,
  route: ['/','/pricing','/dashboard','/login'][i % 4],
  action: ['view','click','error'][i % 3],
  metadata: { i }
}));

await events.insertMany(sample);
console.log('Seeded events:', sample.length);
await client.close();

