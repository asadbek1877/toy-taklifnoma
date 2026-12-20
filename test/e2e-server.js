// Ishga tushirish:  USE_REAL_PG=1 node test/e2e-server.js   (haqiqiy PostgreSQL — tavsiya)  yoki  node test/e2e-server.js (pg-mem)
// Test stendi: haqiqiy backend (src/index.js) + PostgreSQL + soxta Telegram Bot API (HTTP, :3997).
// Boshqaruv porti :3998 (imzo, SQL, /start, Telegram'ga bo'lgan chaqiruvlar jurnali).
const path = require('path');
const crypto = require('crypto');
const http = require('http');
const ROOT = path.join(__dirname, '..') + '/'; // backend/
const TOKEN = '123456:TESTTOKEN';

process.env.TELEGRAM_BOT_TOKEN = TOKEN;
delete process.env.WEBAPP_URL;
process.env.RENDER_EXTERNAL_URL = 'https://toy-test.onrender.com';
process.env.PORT = '3999';
delete process.env.ALLOWED_ORIGIN;
process.env.TELEGRAM_API_URL = 'http://localhost:3997';
const REAL = process.env.USE_REAL_PG === '1'; // 1 = настоящий PostgreSQL (embedded), иначе pg-mem
async function main() {
  if (REAL) {
    const EmbeddedPostgres = (await import(require('url').pathToFileURL(path.join(ROOT, 'node_modules/embedded-postgres/dist/index.js')).href)).default;
    const dir = path.join(require('os').tmpdir(), 'toy-test-pg-' + Date.now());
    const epg = new EmbeddedPostgres({ databaseDir: dir, user: 'postgres', password: 'pw', port: 5439, persistent: false, initdbFlags: ['--encoding=UTF8', '--locale=C'] });
    await epg.initialise(); await epg.start(); await epg.createDatabase('test');
    process.env.DATABASE_URL = 'postgresql://postgres:pw@localhost:5439/test';
    process.on('exit', () => { try { epg.stop(); } catch (e) {} });
    process.on('SIGTERM', async () => { try { await epg.stop(); } catch (e) {} process.exit(0); });
    console.log('REAL PostgreSQL started');
  }
// --- pg -> pg-mem ---
if (!REAL) {
  const { newDb } = require('pg-mem');
  const db = newDb();
  const { Pool } = db.adapters.createPg();
  require.cache[require.resolve(ROOT + 'node_modules/pg')] = { exports: { Pool }, loaded: true, id: 'pg' };
}

// --- soxta Telegram Bot API: barcha chaqiruvlar yozib boriladi ---
const calls = [];
const queue = [];
let updateId = 0, messageId = 1000;
http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const method = req.url.split('/').pop();
    let params = {}; try { params = body ? JSON.parse(body) : {}; } catch (e) { params = { raw: body.slice(0, 100) }; }
    const send = (result) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify({ ok: true, result })); };
    if (method === 'getUpdates') {
      const flush = () => send(queue.splice(0).filter((u) => u.update_id >= (params.offset || 0)));
      return queue.length ? flush() : setTimeout(flush, 100);
    }
    calls.push({ method, params });
    if (method === 'getMe') return send({ id: 1, username: 'toygabot', has_main_web_app: true });
    send(true);
  });
}).listen(3997);

process.chdir(require('os').tmpdir()); // dotenv jangovar .env'ni olmasin
require(ROOT + 'src/index.js');
const realDb = require(ROOT + 'src/db.js');

// --- управляющий сервер для тестов ---
function sign(user, ageSec = 0) {
  const p = new URLSearchParams({ user: JSON.stringify(user), auth_date: String(Math.floor(Date.now() / 1000) - ageSec) });
  const dcs = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(TOKEN).digest();
  p.set('hash', crypto.createHmac('sha256', secret).update(dcs).digest('hex'));
  return p.toString();
}
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  try {
    if (u.pathname === '/__sign') {
      const user = { id: Number(u.searchParams.get('id')), first_name: u.searchParams.get('name') || 'Test', language_code: u.searchParams.get('lang') || 'ru' };
      if (u.searchParams.get('username')) user.username = u.searchParams.get('username');
      return res.end(JSON.stringify({ initData: sign(user), user }));
    }
    if (u.pathname === '/__calls') return res.end(JSON.stringify(calls));
    if (u.pathname === '/__sql') { // для проверки состояния и подготовки тестов
      const r = await realDb.pool.query(u.searchParams.get('q'), JSON.parse(u.searchParams.get('p') || '[]'));
      return res.end(JSON.stringify(r.rows));
    }
    if (u.pathname === '/__start') {
      const before = calls.length;
      const text = '/start' + (u.searchParams.get('payload') ? ' ' + u.searchParams.get('payload') : '');
      const chat = Number(u.searchParams.get('chat'));
      queue.push({ update_id: ++updateId, message: { message_id: ++messageId, chat: { id: chat, type: 'private' }, from: { id: chat, language_code: u.searchParams.get('lang') || 'ru' }, text } });
      return setTimeout(() => res.end(JSON.stringify(calls.slice(before))), 600);
    }
    res.statusCode = 404; res.end('{}');
  } catch (e) { res.statusCode = 500; res.end(JSON.stringify({ error: e.message })); }
}).listen(3998, () => console.log('control :3998, backend :3999 ready'));

}
main().catch((e) => { console.error('BOOT FAIL', e); process.exit(1); });
