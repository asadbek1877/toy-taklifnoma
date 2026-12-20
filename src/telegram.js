// Telegram Bot API uchun kichik mijoz (tashqi kutubxonasiz, Node'ning o'z fetch'i).
// Ilova chatga HECH QANDAY xabar yubormaydi — shu sababli bu yerda send* metodlari yo'q:
// faqat menyu tugmasi, buyruqlar, tavsif, yangilanishlarni o'qish va eski xabarlarni o'chirish.

const API = () => (process.env.TELEGRAM_API_URL || 'https://api.telegram.org').replace(/\/$/, '');

class TelegramError extends Error {
  constructor(method, code, description) {
    super(`${method}: ${code} ${description}`); // token URL'da — xato matniga hech qachon qo'shilmaydi
    this.code = code;
  }
}

async function call(method, params = {}, { timeoutMs = 10000, signal } = {}) {
  const timeout = AbortSignal.timeout(timeoutMs);
  const res = await fetch(`${API()}/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const body = await res.json().catch(() => null);
  if (!body || !body.ok) throw new TelegramError(method, (body && body.error_code) || res.status, (body && body.description) || 'javob noto\'g\'ri');
  return body.result;
}

// Long polling. handler(update) xatosi sikl'ni to'xtatmaydi.
function startPolling(handler, { allowedUpdates = ['message'] } = {}) {
  const stopper = new AbortController();
  let offset = 0;
  const pause = (ms) => new Promise((resolve) => {
    const t = setTimeout(resolve, ms);
    stopper.signal.addEventListener('abort', () => { clearTimeout(t); resolve(); }, { once: true });
  });
  const done = (async () => {
    while (!stopper.signal.aborted) {
      try {
        const updates = await call('getUpdates', { offset, timeout: 30, allowed_updates: allowedUpdates }, { timeoutMs: 40000, signal: stopper.signal });
        for (const u of updates) {
          offset = u.update_id + 1;
          Promise.resolve().then(() => handler(u)).catch((e) => console.error('[telegram] update:', e.message));
        }
        if (!updates.length) await pause(100);
      } catch (err) {
        if (stopper.signal.aborted) break;
        console.error('[telegram] polling:', err.message);
        await pause(err.code === 401 ? 60000 : 3000); // 409 — deploy paytida eski nusxa hali ishlayapti
      }
    }
  })();
  return { stop: () => { stopper.abort(); return done; } };
}

module.exports = { call, startPolling, TelegramError };
