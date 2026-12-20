/* app.js — marshrutlash. Kirish: Bot -> Mini App.
     ?g=<token> / start=g_  -> MEHMON, shaxsiy havola (private to'yda ham)
     ?w=<kod>  / start=w_   -> MEHMON, umumiy havola (private bo'lsa — rad etiladi)
     ?c=<token> / start=c_  -> hammuallif taklifini qabul qilish
     havolasiz              -> "to'y egasimisiz yoki mehmon?"                                   */
(function () {
  const { t, $, h, api, haptic, safe } = Core;
  const VIEWS = ['loading', 'message', 'gate', 'welcome', 'role', 'cohost', 'invite', 'owner'];
  let invite = null; // joriy taklifnoma (til o'zgarsa qayta chizish uchun)

  function show(name) {
    VIEWS.forEach((v) => $('v-' + v).classList.toggle('is-active', v === name));
    document.body.classList.toggle('hide-lang', name === 'owner' || name === 'welcome' || name === 'gate');
    const bgOn = name === 'gate' || name === 'welcome' || name === 'role' || name === 'message' || name === 'cohost';
    document.body.classList.toggle('has-bg', bgOn); document.body.classList.toggle('in-gate', name === 'gate');
    document.body.classList.toggle('bg-blur', name !== 'welcome');
    const bv = $('welcome-video');
    if (name === 'welcome') { const p = bv.play(); if (p && p.catch) p.catch(() => {}); }
    else if (bgOn) setTimeout(() => { if (document.body.classList.contains('bg-blur')) bv.pause(); }, 900); // xira rasm yopgach video dekodlanmasin
    else bv.pause();
    if (name === 'invite') musicSync(false); else if (bgOn) musicSync(true);
    if (name !== 'invite') delete document.body.dataset.invdark;
  }

  // Xabar ekrani belgilari (chiziqli, bir uslubda)
  const MSG_ICONS = {
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    offline: '<path d="M12 20h.01M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2-1.5M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8a15 15 0 0 0-11.3-3.8M2 2l20 20"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  };
  function message(ico, titleKey, textKey, btn) {
    $('msg-ico').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${MSG_ICONS[ico]}</svg>`;
    $('msg-title').dataset.i18n = titleKey; $('msg-text').dataset.i18n = textKey;
    $('msg-title').textContent = t(titleKey); $('msg-text').textContent = t(textKey);
    const b = $('msg-btn');
    b.hidden = !btn;
    if (btn) { b.textContent = t(btn.key); b.onclick = btn.onClick; }
    Core.chrome();
    show('message');
  }

  // ---------- til almashtirgich ----------
  const langBtns = [...document.querySelectorAll('#lang-switch button')];
  const paintLang = () => langBtns.forEach((b) => b.classList.toggle('on', b.dataset.lang === Core.getLang()));
  langBtns.forEach((b) => b.addEventListener('click', () => { haptic('impact', 'light'); Core.setLang(b.dataset.lang, true); }));
  Core.onLang(() => { paintLang(); document.title = t('app.title'); if (invite && $('v-invite').classList.contains('is-active')) renderGuest(invite.inv, invite.opts, true); });

  // ---------- MEHMON ----------
  function renderGuest(inv, opts, rerender) {
    const ctrl = Invite.render($('v-invite'), inv, opts);
    if (rerender) ctrl.root.classList.add('opened'); // til almashganda kirish animatsiyasini takrorlamaymiz
    if (rerender && ctrl.root.querySelector('.intro')) ctrl.root.querySelector('.intro').remove();
    document.body.dataset.invdark = Core.isDark(inv.theme.bg) ? '1' : '0';
    Core.setChrome(inv.theme.bg);
    show('invite');
    return ctrl;
  }

  async function openInvite(kind, key) {
    let res = null;
    const pre = window.__prefetch && window.__prefetch.kind === kind && window.__prefetch.key === key ? await window.__prefetch.promise.catch(() => null) : null;
    if (pre) res = pre;
    else {
      try { res = { ok: true, data: await api(`/api/invite/${kind}/${encodeURIComponent(key)}`) }; }
      catch (e) { res = { ok: false, status: e.status || 0, data: e.data }; }
    }
    if (!res.ok || !res.data || !res.data.invite) {
      if (res.status === 403) return message('lock', 'msg.private.title', 'msg.private.text', { key: 'msg.back', onClick: showRole });
      if (res.status === 404) return message('mail', 'msg.notfound.title', 'msg.notfound.text');
      return message('offline', 'msg.error.title', 'msg.error.text', { key: 'msg.retry', onClick: () => location.reload() });
    }
    const inv = res.data.invite;
    const opts = { guestToken: kind === 'g' ? key : null };
    invite = { inv, opts };
    document.title = `${inv.groom} & ${inv.bride}`;
    renderGuest(inv, opts, false);
    // Analitika: ochilish (faqat imzolangan foydalanuvchi hisobga olinadi)
    if (Core.inTelegram) api('/api/invite/view', kind === 'g' ? { token: key } : { code: key }).catch(() => {});
  }

  // ---------- MUSIQA (Mendelssohn — to'y marshi) ----------
  const music = $('bg-music'), musicBtn = $('music-btn');
  music.volume = 0.4; // baland bo'lmasin
  let musicWanted = true, musicOn = false;
  try { musicWanted = localStorage.getItem('toy_music') !== 'off'; } catch (e) { /* ixtiyoriy */ }
  const paintMusic = () => musicBtn.setAttribute('aria-pressed', String(musicWanted));
  function musicSync(bgOn) {
    musicOn = bgOn; paintMusic();
    if (bgOn && musicWanted) { const p = music.play(); if (p && p.catch) p.catch(() => {}); } else music.pause();
  }
  window.ToyMusic = {
    get: () => musicWanted,
    set: (v) => { musicWanted = !!v; try { localStorage.setItem('toy_music', v ? 'on' : 'off'); } catch (e) { /* ixtiyoriy */ } paintMusic(); if (v) { musicOn = true; const p = music.play(); if (p && p.catch) p.catch(() => {}); } else music.pause(); },
  };
  musicBtn.addEventListener('click', () => {
    // avto-play to'silgan bo'lsa, tugmani bosish o'chirmaydi — yoqadi
    if (musicWanted && musicOn && music.paused) { haptic('impact', 'light'); musicSync(true); return; }
    musicWanted = !musicWanted; haptic('impact', 'light'); paintMusic();
    try { localStorage.setItem('toy_music', musicWanted ? 'on' : 'off'); } catch (e) { /* ixtiyoriy */ }
    musicSync(musicOn);
  });
  // Brauzer ovozli avto-playni to'sib qo'ysa — birinchi tegishdayoq boshlaymiz
  // Telefonlar tovushni faqat barmoq ko'tarilganda (click / touchend) ochadi
  const kick = (e) => {
    if (e && e.target && e.target.closest && e.target.closest('#music-btn')) return;
    if (musicOn && musicWanted && music.paused) { const p = music.play(); if (p && p.catch) p.catch(() => {}); }
  };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, kick, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) music.pause(); else kick(); });

  // ---------- SALOMLASHUV (video) ----------
  // ---------- KIRISH: til + musiqa, keyin video va yozuv ----------
  const GATE_KEY = 'toy_gate';
  const gateDone = () => { try { return localStorage.getItem(GATE_KEY) === '1'; } catch (e) { return false; } };
  const paintGate = () => document.querySelectorAll('#gate-langs button').forEach((b) => b.classList.toggle('on', b.dataset.lang === Core.getLang()));
  function showGate() {
    if (!['uz', 'ru'].includes(Core.getLang())) Core.setLang('uz', false);
    show('gate'); paintGate();
    Core.setChrome('#efe2d3');
    Core.back.clear();
  }
  document.querySelectorAll('#gate-langs button').forEach((b) => b.addEventListener('click', () => { haptic('impact', 'light'); Core.setLang(b.dataset.lang, true); paintGate(); }));
  Core.onLang(paintGate);
  function gateChoose(withMusic) {
    haptic('impact', 'medium');
    musicWanted = withMusic;
    try { localStorage.setItem('toy_music', withMusic ? 'on' : 'off'); localStorage.setItem(GATE_KEY, '1'); localStorage.setItem('toy_lang_set', Core.getLang()); } catch (e) { /* ixtiyoriy */ }
    showWelcome(); // musicSync show() ichida: tanlov bosilgan paytda o'ynay boshlaydi
  }
  $('gate-on').addEventListener('click', () => gateChoose(true));
  $('gate-off').addEventListener('click', () => gateChoose(false));

  function showWelcome() {
    const w = $('v-welcome');
    w.classList.remove('out', 'play'); void w.offsetWidth; // animatsiyani qayta boshlash
    show('welcome');
    w.classList.add('play');
    Core.setChrome('#f3d9cf');
    Core.back.clear();
  }
  // X yoki "Boshlash": fon xiralashadi, so'ng to'g'ridan-to'g'ri mezbon (egasi) bo'limi ochiladi
  let leaving = false;
  // Tugmadan yorug'lik yoyiladi, gulbarglar uchadi; ostida kabinet tayyor bo'ladi
  function bloom() {
    const r = $('wel-go').getBoundingClientRect();
    const rnd = (a, b) => a + Math.random() * (b - a);
    const petals = Array.from({ length: 34 }, (_, i) => h('i', { class: i % 3 ? 'petal' : 'petal gold', style: {
      left: `${rnd(0, 100)}%`, width: `${rnd(10, 22)}px`, '--dx': `${rnd(-90, 90)}px`, '--rot': `${rnd(-320, 320)}deg`,
      animationDelay: `${rnd(0, 0.45)}s`, animationDuration: `${rnd(1.3, 2.1)}s`,
    } }));
    const el = h('div', { class: 'bloom', 'aria-hidden': 'true', style: { '--x': `${r.left + r.width / 2}px`, '--y': `${r.top + r.height / 2}px` } },
      h('b', { class: 'bloom-light' }), ...petals);
    document.body.append(el);
    return () => { el.classList.add('out'); setTimeout(() => el.remove(), 800); };
  }
  function leaveWelcome() {
    if (leaving) return; leaving = true; haptic('impact', 'medium');
    const clear = bloom();
    $('v-welcome').classList.add('out');
    document.body.classList.add('bg-blur');
    startOwner(true).finally(() => { clear(); leaving = false; });
  }
  $('welcome-x').addEventListener('click', leaveWelcome);
  $('wel-go').addEventListener('click', leaveWelcome);

  // ---------- ROL TANLASH ----------
  function showRole() {
    show('role');
    Core.chrome();
    Core.back.clear();
  }
  $('role-guest').addEventListener('click', () => { haptic('impact', 'light'); message('link', 'role.hint.title', 'role.hint.text', { key: 'msg.back', onClick: showRole }); });
  $('role-owner').addEventListener('click', () => { haptic('impact', 'medium'); startOwner(); });

  // ---------- EGASI ----------
  let ownerLoading = null;
  function loadScript(src) { return new Promise((res, rej) => { const s = h('script', { src }); s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.append(s); }); }
  function loadCss(href) { return new Promise((res) => { const l = h('link', { rel: 'stylesheet', href }); l.onload = res; l.onerror = res; document.head.append(l); }); }

  function loadOwnerCode() {
    // Muharrir faqat egasiga yuklanadi (mehmonga og'ir kod yuborilmaydi)
    // Tartib muhim: yadro (owner.js) birinchi, keyin unga qo'shiladigan modullar
    ownerLoading = ownerLoading || (async () => {
      await Promise.all([loadCss('owner.css?v=__V__'), loadScript('i18n-owner.js?v=__V__'), loadScript('owner.js?v=__V__')]);
      await Promise.all([loadScript('owner-content.js?v=__V__'), loadScript('owner-guests.js?v=__V__')]);
    })();
    return ownerLoading;
  }
  // Kirish ekrani paytida fonda: kod + egasi ma'lumoti
  function preloadOwner() {
    loadOwnerCode().catch(() => { ownerLoading = null; });
    if (Core.inTelegram && !window.__ownerMe) window.__ownerMe = { at: Date.now(), p: api('/api/owner/me', {}).catch(() => null) };
  }
  async function startOwner(quiet) {
    if (!quiet) show('loading');
    try {
      await Promise.all([loadOwnerCode(), quiet ? new Promise((r) => setTimeout(r, 850)) : null]);
      show('owner');
      await window.OwnerApp.start({ root: $('v-owner'), onExit: showWelcome });
    } catch (err) {
      console.error('Owner start xatolik:', err);
      ownerLoading = null;
      message('offline', 'msg.error.title', 'msg.error.text', { key: 'msg.retry', onClick: () => startOwner() });
    }
  }

  // ---------- HAMMUALLIF TAKLIFI ----------
  async function openCohost(token) {
    try {
      const info = await api('/api/cohost/info', { token });
      $('cohost-text').textContent = t('cohost.text', { names: `${info.groom} & ${info.bride}` });
      $('cohost-accept').onclick = async () => {
        $('cohost-err').hidden = true;
        try { await api('/api/cohost/accept', { token }); haptic('notify', 'success'); startOwner(); }
        catch (e) { $('cohost-err').textContent = t(e.status === 409 ? 'cohost.already' : 'cohost.fail'); $('cohost-err').hidden = false; haptic('notify', 'error'); }
      };
      Core.chrome();
      show('cohost');
    } catch (e) {
      if (e.status === 401) return message('lock', 'msg.tg.title', 'msg.tg.text');
      message('mail', 'msg.notfound.title', 'cohost.invalid');
    }
  }

  // ---------- BOSHLASH ----------
  function boot() {
    Core.setLang(Core.getLang(), false);
    paintLang();
    document.title = t('app.title');
    const e = window.__entry || {};
    if (e.kind === 'w' || e.kind === 'g') return openInvite(e.kind, e.key);
    if (e.kind === 'c') return openCohost(e.key);
    if (gateDone()) showWelcome(); else showGate();
    setTimeout(preloadOwner, 250);
  }
  boot();
  Core.rsvpQueue.flush(); // oldingi sessiyada yuborilmay qolgan javoblar bo'lsa — darhol yuboramiz
})();
