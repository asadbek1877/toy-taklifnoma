// Telegram bot: Mini App'ga kirish eshigi, xolos.
//  • chatga HECH QANDAY xabar, bildirishnoma yoki fayl yuborilmaydi — hammasi ilova ichida ko'rinadi;
//  • chatdagi eski xabarlar o'chirib boriladi (Telegram faqat oxirgi 48 soatdagilarni o'chirishga ruxsat beradi);
//  • menyu tugmasi ilovani ochadi.

const telegram = require('./telegram');

// Mini App manzili (faqat https). Tartib:
//  1) WEBAPP_URL — qo'lda berilgan (masalan alohida hosting)
//  2) Render o'zi beradigan RENDER_EXTERNAL_URL + /app/ — backend Mini App'ni o'zi tarqatadi (src/index.js)
const webAppUrl = [
  process.env.WEBAPP_URL,
  process.env.RENDER_EXTERNAL_URL && `${process.env.RENDER_EXTERNAL_URL.replace(/\/$/, '')}/app/`,
].find((u) => u && u.startsWith('https://'));

const appUrl = (query) => (webAppUrl ? `${webAppUrl.replace(/\/$/, '')}/?${query}` : null);

const MENU_TEXT = 'Таклифнома 💌';
const menuButton = (url) => ({ type: 'web_app', text: MENU_TEXT, web_app: { url } });

const DESCRIPTIONS = {
  '': "💍 To'y taklifnomalari. Pastdagi «Таклифнома» tugmasi ilovani ochadi.",
  ru: '💍 Свадебные приглашения. Кнопка «Таклифнома» внизу открывает приложение.',
  ja: '💍 結婚式の招待状。下の «Таклифнома» ボタンでアプリが開きます。',
};

// Bot haqida ma'lumot (username va Main Mini App bor-yo'qligi) — bir marta so'raladi
let mePromise = null;
function getMe() {
  if (!mePromise) {
    mePromise = telegram.call('getMe').catch((err) => {
      mePromise = null; // keyingi safar qayta urinamiz
      if (process.env.BOT_USERNAME) return { username: process.env.BOT_USERNAME.replace(/^@/, '') };
      throw err;
    });
  }
  return mePromise;
}

// Havolalar:  w_<kod> — umumiy taklifnoma, g_<token> — shaxsiy, c_<token> — hammuallifga taklif.
// Main Mini App sozlangan bo'lsa ?startapp= — ilova to'g'ridan-to'g'ri ochiladi, chatda iz qolmaydi.
async function startLink(prefix, code) {
  const me = await getMe();
  return `https://t.me/${me.username}?${me.has_main_web_app ? 'startapp' : 'start'}=${prefix}_${code}`;
}

// Chatni tozalash: shu xabardan oldingi 99 ta (va kerak bo'lsa o'zi). Topilmagan/eski xabarlarni Telegram o'tkazib yuboradi.
async function clearChat(chatId, lastId, includeLast) {
  const ids = [];
  for (let id = Math.max(1, lastId - 99); id < lastId + (includeLast ? 1 : 0); id++) ids.push(id);
  if (!ids.length) return;
  await telegram.call('deleteMessages', { chat_id: chatId, message_ids: ids });
}

async function handleUpdate(update) {
  const msg = update.message;
  if (!msg || !msg.chat || msg.chat.type !== 'private') return;
  const chatId = msg.chat.id;
  const start = /^\/start(?:@\w+)?(?:\s+(\S+))?/.exec(msg.text || '');

  // Eski ?start= havolalari: xabar yubormasdan, shu chatning menyu tugmasini o'sha taklifnomaga yo'naltiramiz.
  if (start && webAppUrl) {
    const m = /^([wgc])_([\w-]{4,40})$/.exec(start[1] || '');
    const button = m ? menuButton(appUrl(`${m[1]}=${encodeURIComponent(m[2])}`)) : { type: 'default' };
    await telegram.call('setChatMenuButton', { chat_id: chatId, menu_button: button })
      .catch((e) => console.error('[bot] menyu:', e.message));
  }

  // /start qatori chatda qoladi (bo'sh chatda menyu tugmasi o'rnida START chiqadi), keyingi safar o'chiriladi.
  await clearChat(chatId, msg.message_id, !start).catch((e) => console.error('[bot] tozalash:', e.message));
}

let poller = null;
function startBot() {
  if (poller) return;
  if (webAppUrl) {
    telegram.call('setChatMenuButton', { menu_button: menuButton(webAppUrl) })
      .then(() => console.log('Menyu tugmasi o\'rnatildi:', webAppUrl))
      .catch((e) => console.error('[bot] menyu:', e.message));
    telegram.call('setMyCommands', { commands: [{ command: 'start', description: 'Taklifnomani ochish 💌' }] })
      .catch((e) => console.error('[bot] buyruqlar:', e.message));
    Object.entries(DESCRIPTIONS).forEach(([language_code, description]) => {
      telegram.call('setMyDescription', { description, ...(language_code && { language_code }) })
        .catch((e) => console.error('[bot] tavsif:', e.message));
    });
  } else {
    console.warn('[bot] WEBAPP_URL / RENDER_EXTERNAL_URL yo\'q — menyu tugmasi o\'rnatilmadi');
  }
  poller = telegram.startPolling(handleUpdate);
}
async function stopBot() {
  if (poller) await poller.stop();
  poller = null;
}

module.exports = { startBot, stopBot, startLink, appUrl };
