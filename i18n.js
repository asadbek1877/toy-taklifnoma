// i18n.js — barcha matnlar 3 tilda (uz / ru / ja).
// script.js shu obyektdan `data-i18n` atributlari orqali matn oladi.
// Yangi matn qo'shsangiz — uchala tilda ham qo'shing.

const I18N = {
  uz: {
    // <html lang> va meta
    "meta.title": "Taklifnoma — Aziz & Malika",
    "lang.name": "O'zbekcha",

    // Konvert (intro)
    "envelope.hint": "Konvertni ochish uchun bosing",

    // Xat (letter)
    "letter.pretitle": "Taklifnoma",
    "letter.invite": "Sizni to'yimizga taklif qilamiz",
    "letter.and": "va",
    "letter.subtitle": "birga bo'lgan kunimizni biz bilan nishonlang",
    "scroll.hint": "Pastga suring",

    // Countdown
    "countdown.title": "To'yga qoldi",
    "countdown.days": "kun",
    "countdown.hours": "soat",
    "countdown.minutes": "daqiqa",
    "countdown.seconds": "soniya",
    "countdown.over": "Bugun — bizning kunimiz!",

    // Dastur (program)
    "program.title": "Kun dasturi",
    "program.nikoh.name": "Nikoh to'yi",
    "program.nikoh.time": "14:00",
    "program.nikoh.desc": "Nikoh marosimi va oilaviy tantana",
    "program.banquet.name": "Ziyofat",
    "program.banquet.time": "18:00",
    "program.banquet.desc": "Kechki bazm, musiqa va raqslar",

    // Manzil (venue)
    "venue.title": "Manzil",
    "venue.name": "«Grand Palace» to'yxonasi",
    "venue.address": "Toshkent sh., Amir Temur ko'chasi 1-uy",
    "venue.map": "Xaritada ochish",

    // Dress-code
    "dress.title": "Kiyim uslubi (dress-code)",
    "dress.desc": "Bayramona uslub. Quyidagi ranglar bizni juda xursand qiladi:",
    "dress.c1": "Marvarid",
    "dress.c2": "Tilla",
    "dress.c3": "Qaymoq",
    "dress.c4": "Zaytun",

    // RSVP
    "rsvp.title": "Kelasizmi?",
    "rsvp.desc": "Iltimos, 1-noyabrgacha javob bering",
    "rsvp.name": "Ism va familiya",
    "rsvp.namePlaceholder": "Masalan, Aziz Karimov",
    "rsvp.status": "Javobingiz",
    "rsvp.yes": "Ha, kelaman",
    "rsvp.no": "Afsuski, yo'q",
    "rsvp.count": "Mehmonlar soni",
    "rsvp.comment": "Izoh (ixtiyoriy)",
    "rsvp.commentPlaceholder": "Tilaklaringiz yoki savollaringiz...",
    "rsvp.submit": "Javobni yuborish",
    "rsvp.sending": "Yuborilmoqda...",
    "rsvp.successYes": "Rahmat! Sizni kutamiz 💛",
    "rsvp.successNo": "Rahmat javobingiz uchun. Sizni sog'inamiz!",
    "rsvp.errorName": "Iltimos, ismingizni kiriting",
    "rsvp.errorStatus": "Iltimos, javobni tanlang",
    "rsvp.errorNetwork": "Xatolik yuz berdi. Iltimos, birozdan so'ng qayta urinib ko'ring.",

    // Footer
    "footer.thanks": "Sizni ko'rishdan mamnun bo'lamiz",
    "footer.names": "Aziz & Malika",

    // Musiqa
    "music.on": "Musiqani yoqish",
    "music.off": "Musiqani o'chirish",
  },

  ru: {
    "meta.title": "Приглашение — Азиз & Малика",
    "lang.name": "Русский",

    "envelope.hint": "Нажмите, чтобы открыть конверт",

    "letter.pretitle": "Приглашение",
    "letter.invite": "Приглашаем вас на нашу свадьбу",
    "letter.and": "и",
    "letter.subtitle": "разделите с нами этот особенный день",
    "scroll.hint": "Листайте вниз",

    "countdown.title": "До свадьбы осталось",
    "countdown.days": "дней",
    "countdown.hours": "часов",
    "countdown.minutes": "минут",
    "countdown.seconds": "секунд",
    "countdown.over": "Сегодня — наш день!",

    "program.title": "Программа дня",
    "program.nikoh.name": "Церемония (никох)",
    "program.nikoh.time": "14:00",
    "program.nikoh.desc": "Церемония бракосочетания и семейное торжество",
    "program.banquet.name": "Банкет",
    "program.banquet.time": "18:00",
    "program.banquet.desc": "Вечерний приём, музыка и танцы",

    "venue.title": "Место проведения",
    "venue.name": "Ресторан «Grand Palace»",
    "venue.address": "г. Ташкент, ул. Амира Темура, д. 1",
    "venue.map": "Открыть на карте",

    "dress.title": "Дресс-код",
    "dress.desc": "Праздничный стиль. Нам будет приятно видеть эти цвета:",
    "dress.c1": "Жемчужный",
    "dress.c2": "Золотой",
    "dress.c3": "Кремовый",
    "dress.c4": "Оливковый",

    "rsvp.title": "Придёте?",
    "rsvp.desc": "Пожалуйста, ответьте до 1 ноября",
    "rsvp.name": "Имя и фамилия",
    "rsvp.namePlaceholder": "Например, Азиз Каримов",
    "rsvp.status": "Ваш ответ",
    "rsvp.yes": "Да, приду",
    "rsvp.no": "К сожалению, нет",
    "rsvp.count": "Количество гостей",
    "rsvp.comment": "Комментарий (необязательно)",
    "rsvp.commentPlaceholder": "Ваши пожелания или вопросы...",
    "rsvp.submit": "Отправить ответ",
    "rsvp.sending": "Отправляем...",
    "rsvp.successYes": "Спасибо! Будем вас ждать 💛",
    "rsvp.successNo": "Спасибо за ответ. Нам будет вас не хватать!",
    "rsvp.errorName": "Пожалуйста, введите имя",
    "rsvp.errorStatus": "Пожалуйста, выберите ответ",
    "rsvp.errorNetwork": "Произошла ошибка. Попробуйте ещё раз чуть позже.",

    "footer.thanks": "Будем рады видеть вас",
    "footer.names": "Азиз & Малика",

    "music.on": "Включить музыку",
    "music.off": "Выключить музыку",
  },

  ja: {
    "meta.title": "招待状 — アジズ & マリカ",
    "lang.name": "日本語",

    "envelope.hint": "封筒をタップして開く",

    "letter.pretitle": "招待状",
    "letter.invite": "私たちの結婚式にご招待いたします",
    "letter.and": "＆",
    "letter.subtitle": "特別な一日を一緒にお祝いください",
    "scroll.hint": "下にスクロール",

    "countdown.title": "結婚式まで",
    "countdown.days": "日",
    "countdown.hours": "時間",
    "countdown.minutes": "分",
    "countdown.seconds": "秒",
    "countdown.over": "今日が私たちの日です！",

    "program.title": "当日のプログラム",
    "program.nikoh.name": "挙式（ニコフ）",
    "program.nikoh.time": "14:00",
    "program.nikoh.desc": "結婚の儀式と家族のお祝い",
    "program.banquet.name": "披露宴",
    "program.banquet.time": "18:00",
    "program.banquet.desc": "夜の宴、音楽とダンス",

    "venue.title": "会場",
    "venue.name": "レストラン「Grand Palace」",
    "venue.address": "タシケント市 アミール・テムール通り1番地",
    "venue.map": "地図で開く",

    "dress.title": "ドレスコード",
    "dress.desc": "フォーマルスタイル。次の色を身につけていただけると嬉しいです：",
    "dress.c1": "パール",
    "dress.c2": "ゴールド",
    "dress.c3": "クリーム",
    "dress.c4": "オリーブ",

    "rsvp.title": "ご出席されますか？",
    "rsvp.desc": "11月1日までにお返事ください",
    "rsvp.name": "お名前",
    "rsvp.namePlaceholder": "例：アジズ・カリモフ",
    "rsvp.status": "ご回答",
    "rsvp.yes": "はい、出席します",
    "rsvp.no": "残念ながら欠席",
    "rsvp.count": "参加人数",
    "rsvp.comment": "コメント（任意）",
    "rsvp.commentPlaceholder": "お祝いの言葉やご質問など...",
    "rsvp.submit": "回答を送信",
    "rsvp.sending": "送信中...",
    "rsvp.successYes": "ありがとうございます！お待ちしております 💛",
    "rsvp.successNo": "ご回答ありがとうございます。お会いできず残念です！",
    "rsvp.errorName": "お名前を入力してください",
    "rsvp.errorStatus": "回答を選択してください",
    "rsvp.errorNetwork": "エラーが発生しました。しばらくしてからもう一度お試しください。",

    "footer.thanks": "お会いできることを楽しみにしています",
    "footer.names": "アジズ & マリカ",

    "music.on": "音楽を再生",
    "music.off": "音楽を停止",
  },
};

// script.js global sifatida ishlatadi
window.I18N = I18N;
