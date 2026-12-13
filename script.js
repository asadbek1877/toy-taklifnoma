/* ============================================================
   script.js — butun logika (vanilla JS)
   ============================================================ */

// ---------- SOZLAMALAR (bularni o'zgartirishingiz mumkin) ----------
const BACKEND_URL = "https://toy-taklifnoma.onrender.com";
const WEDDING_DATE = new Date("2026-11-15T14:00:00+05:00");

// Google Maps: manzilingizni shu yerda qidiruv so'zi sifatida yozing
const MAP_QUERY = "Tashkent";

// Backend'ni oldindan "uyg'otamiz": Render bepul tarifida server uxlab qoladi va
// birinchi so'rov 30-50 soniya kutadi. Mehmon konvertga qarab turgan paytda
// server allaqachon uyg'onadi, RSVP esa tez ketadi.
fetch(`${BACKEND_URL}/health`, { mode: "no-cors", cache: "no-store" }).catch(() => {});

// ============================================================
// 0. LITE-MODE aniqlash (kuchsiz telefon / reduced-motion)
// ============================================================
const prefersReducedMotion =
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isWeakDevice =
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
  (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
  window.matchMedia("(max-width: 600px)").matches;

const LITE_MODE = prefersReducedMotion || isWeakDevice;
if (LITE_MODE) document.body.classList.add("lite-mode");

// ============================================================
// 1. I18N — tillarni qo'llash
// ============================================================
const LANGS = ["uz", "ru", "ja"];
let currentLang = localStorage.getItem("wedding_lang") || "uz";
if (!LANGS.includes(currentLang)) currentLang = "uz";

function t(key) {
  const dict = window.I18N[currentLang] || {};
  return dict[key] != null ? dict[key] : (window.I18N.uz[key] || key);
}

function applyLang(lang) {
  currentLang = lang;
  localStorage.setItem("wedding_lang", lang);
  document.documentElement.lang = lang;

  // Matnli elementlar
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  // Placeholder'lar
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
  // title atributlari
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
  });
  // <title>
  const titleEl = document.querySelector("title[data-i18n]");
  if (titleEl) document.title = t("meta.title");

  // Til tugmalari holati
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === lang);
  });

  // Sana satrlari tilga qarab yangilansin
  renderDates();
  // Musiqa tugmasi title'i playing holatiga qarab
  updateMusicTitle();
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyLang(btn.dataset.lang));
});

// ---------- Sanani formatlash ----------
function renderDates() {
  const localeMap = { uz: "uz-UZ", ru: "ru-RU", ja: "ja-JP" };
  const locale = localeMap[currentLang] || "uz-UZ";
  let dateStr;
  try {
    dateStr = new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(WEDDING_DATE);
  } catch (e) {
    dateStr = WEDDING_DATE.toLocaleDateString();
  }
  const timeStr = "14:00";
  const full = `${dateStr} · ${timeStr}`;
  const a = document.getElementById("wedding-date-str");
  const b = document.getElementById("footer-date-str");
  if (a) a.textContent = full;
  if (b) b.textContent = full;
}

// ============================================================
// 2. KONVERT (intro) — ochish
// ============================================================
const intro = document.getElementById("intro");
const envelope = document.getElementById("envelope");
const scrollHint = document.getElementById("scroll-hint");
let introOpened = false;

function openEnvelope() {
  if (introOpened) return;
  introOpened = true;

  envelope.classList.add("is-opening");
  playRustle();

  // Klapan ochilgach — intro'ni yashirib, skrollni ochamiz
  setTimeout(() => {
    intro.classList.add("is-open");
    document.body.classList.remove("intro-locked");
    // Xat animatsiyasi
    const letter = document.getElementById("letter");
    if (letter) letter.classList.add("is-visible");
    // Skroll maslahati
    if (scrollHint) {
      setTimeout(() => scrollHint.classList.add("is-visible"), 500);
    }
  }, 850);
}

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openEnvelope();
  }
});

// ---------- Qog'oz shitirlashi (Web Audio API, tashqi fayl yo'q) ----------
function playRustle() {
  if (prefersReducedMotion) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    // Oq shovqin buferi
    const duration = 0.7;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Bandpass filtr — "shitirlash" tembri
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2600;
    filter.Q.value = 0.8;

    // Amplituda konverti (fade in/out)
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
    noise.onended = () => ctx.close();
  } catch (e) {
    /* ovoz muhim emas — jim o'tamiz */
  }
}

// ============================================================
// 3. COUNTDOWN
// ============================================================
const cd = {
  days: document.getElementById("cd-days"),
  hours: document.getElementById("cd-hours"),
  minutes: document.getElementById("cd-minutes"),
  seconds: document.getElementById("cd-seconds"),
};
const countdownEl = document.getElementById("countdown");
const countdownOver = document.getElementById("countdown-over");

function pad(n) {
  return String(n).padStart(2, "0");
}
function tickCountdown() {
  const diff = WEDDING_DATE.getTime() - Date.now();
  if (diff <= 0) {
    if (countdownEl) countdownEl.style.display = "none";
    if (countdownOver) countdownOver.hidden = false;
    clearInterval(cdTimer);
    return;
  }
  const s = Math.floor(diff / 1000);
  cd.days.textContent = Math.floor(s / 86400);
  cd.hours.textContent = pad(Math.floor((s % 86400) / 3600));
  cd.minutes.textContent = pad(Math.floor((s % 3600) / 60));
  cd.seconds.textContent = pad(s % 60);
}
tickCountdown();
const cdTimer = setInterval(tickCountdown, 1000);

// ============================================================
// 4. SCROLL-REVEAL (IntersectionObserver)
// ============================================================
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
}

// ============================================================
// 5. RSVP FORMA
// ============================================================
const form = document.getElementById("rsvp-form");
const statusInput = document.getElementById("status");
const statusBtns = document.querySelectorAll(".status-btn");
const countField = document.getElementById("count-field");
const guestCountInput = document.getElementById("guestCount");
const formMsg = document.getElementById("form-msg");
const submitBtn = document.getElementById("rsvp-submit");

// Telegram ichida ochilgan bo'lsa (bot orqali) — ism avtomatik to'ldiriladi,
// nik esa imzolangan initData bilan backendga o'zi ketadi.
const tg = window.Telegram && window.Telegram.WebApp;
const tgInitData = tg && tg.initData ? tg.initData : null;
if (tgInitData) {
  tg.ready();
  tg.expand();
  const u = tg.initDataUnsafe && tg.initDataUnsafe.user;
  const nameInput = document.getElementById("guestName");
  if (u && nameInput && !nameInput.value) {
    nameInput.value = [u.first_name, u.last_name].filter(Boolean).join(" ");
  }
}

// Status tanlash (yes/no)
statusBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const val = btn.dataset.status;
    statusInput.value = val;
    statusBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-checked", active ? "true" : "false");
    });
    // "yo'q" bo'lsa — mehmonlar sonini yashiramiz
    countField.classList.toggle("is-hidden", val === "no");
    clearMsg();
  });
});

// Stepper (+/-)
document.getElementById("count-minus").addEventListener("click", () => stepCount(-1));
document.getElementById("count-plus").addEventListener("click", () => stepCount(1));
function stepCount(delta) {
  let v = parseInt(guestCountInput.value, 10) || 1;
  v = Math.min(20, Math.max(1, v + delta));
  guestCountInput.value = v;
}

function showMsg(text, type) {
  formMsg.textContent = text;
  formMsg.className = "form-msg " + (type === "success" ? "is-success" : "is-error");
  formMsg.hidden = false;
}
function clearMsg() {
  formMsg.hidden = true;
  formMsg.textContent = "";
  formMsg.className = "form-msg";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearMsg();

  const guestName = document.getElementById("guestName").value.trim();
  const status = statusInput.value;
  const guestCount = status === "no" ? 1 : parseInt(guestCountInput.value, 10) || 1;
  const comment = document.getElementById("comment").value.trim();

  // Validatsiya (backend ham tekshiradi, lekin bu yerda tez feedback)
  if (!guestName) {
    showMsg(t("rsvp.errorName"), "error");
    document.getElementById("guestName").focus();
    return;
  }
  if (status !== "yes" && status !== "no") {
    showMsg(t("rsvp.errorStatus"), "error");
    return;
  }

  submitBtn.disabled = true;
  const originalLabel = submitBtn.textContent;
  submitBtn.textContent = t("rsvp.sending");

  try {
    const res = await fetch(`${BACKEND_URL}/api/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestName,
        status,
        guestCount,
        comment: comment || null,
        language: currentLang,
        tgInitData,
      }),
    });

    if (!res.ok) throw new Error("HTTP " + res.status);
    await res.json();

    // Muvaffaqiyat
    showMsg(status === "yes" ? t("rsvp.successYes") : t("rsvp.successNo"), "success");
    form.querySelectorAll("input, textarea, button").forEach((el) => {
      if (el.type !== "button") el.disabled = true;
    });
  } catch (err) {
    console.error("RSVP yuborishda xatolik:", err);
    showMsg(t("rsvp.errorNetwork"), "error");
    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;
  }
});

// ============================================================
// 6. MUSIQA
// ============================================================
const music = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");
const musicIcon = musicToggle.querySelector(".music-icon");

function updateMusicTitle() {
  const playing = !music.paused && !music.ended;
  musicToggle.setAttribute("title", playing ? t("music.off") : t("music.on"));
}

musicToggle.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      musicIcon.textContent = "🔊";
      musicToggle.classList.add("is-playing");
      musicToggle.setAttribute("aria-pressed", "true");
    } else {
      music.pause();
      musicIcon.textContent = "🔇";
      musicToggle.classList.remove("is-playing");
      musicToggle.setAttribute("aria-pressed", "false");
    }
  } catch (e) {
    // Fayl yo'q yoki brauzer bloklagan — indikatorni qaytaramiz
    console.warn("Musiqa ijro etilmadi:", e);
    musicIcon.textContent = "🔇";
    musicToggle.classList.remove("is-playing");
  }
  updateMusicTitle();
});

// ============================================================
// 7. XARITA havolasi
// ============================================================
(function setupMap() {
  const q = encodeURIComponent(MAP_QUERY);
  const iframe = document.getElementById("venue-map");
  const link = document.getElementById("venue-link");
  if (iframe) iframe.src = `https://www.google.com/maps?q=${q}&output=embed`;
  if (link) link.href = `https://www.google.com/maps?q=${q}`;
})();

// ============================================================
// 8. FON ANIMATSIYALARI (lite-mode'da o'chirilgan)
// ============================================================
function initParticles() {
  if (LITE_MODE || typeof window.particlesJS !== "function") return;
  window.particlesJS("particles-js", {
    particles: {
      number: { value: 42, density: { enable: true, value_area: 900 } },
      color: { value: "#c9a95c" },
      shape: { type: "circle" },
      opacity: { value: 0.5, random: true },
      size: { value: 2.6, random: true },
      line_linked: { enable: true, distance: 150, color: "#c9a95c", opacity: 0.22, width: 1 },
      move: { enable: true, speed: 1.1, direction: "none", random: true, out_mode: "out" },
    },
    interactivity: {
      detect_on: "canvas",
      events: { onhover: { enable: false }, onclick: { enable: false }, resize: true },
    },
    retina_detect: true,
  });
}

function initThree() {
  if (LITE_MODE || typeof window.THREE === "undefined") return;
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const THREE = window.THREE;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 6;

  // Yorug'lik
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);
  const dir = new THREE.DirectionalLight(0xfff2d0, 0.9);
  dir.position.set(3, 4, 5);
  scene.add(dir);

  // Oltin materiali
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xc9a95c,
    metalness: 0.85,
    roughness: 0.35,
  });

  // Bir nechta torus (halqa)
  const rings = [];
  const configs = [
    { r: 1.4, t: 0.12, x: -2.6, y: 1.3, z: -1 },
    { r: 1.0, t: 0.1, x: 2.8, y: -0.8, z: -2 },
    { r: 0.7, t: 0.09, x: 0.4, y: -1.9, z: 0 },
  ];
  configs.forEach((c) => {
    const geo = new THREE.TorusGeometry(c.r, c.t, 24, 90);
    const mesh = new THREE.Mesh(geo, goldMat);
    mesh.position.set(c.x, c.y, c.z);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    scene.add(mesh);
    rings.push(mesh);
  });

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  let raf;
  function animate() {
    raf = requestAnimationFrame(animate);
    rings.forEach((m, i) => {
      m.rotation.x += 0.0015 + i * 0.0004;
      m.rotation.y += 0.002 + i * 0.0005;
    });
    renderer.render(scene, camera);
  }
  animate();

  // Sahifa ko'rinmasa — animatsiyani to'xtatamiz (batareya uchun)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      animate();
    }
  });
}

// CDN skriptlari defer bilan yuklanadi — DOM tayyor bo'lgach ishga tushiramiz
window.addEventListener("load", () => {
  initParticles();
  initThree();
});

// ============================================================
// 9. ISHGA TUSHIRISH
// ============================================================
applyLang(currentLang);
