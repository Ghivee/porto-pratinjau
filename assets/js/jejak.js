/* =========================================================
   Statistik kunjungan. Mengirim ke /api/catat milik situs ini sendiri.
   Tidak jalan di pratinjau, di komputer sendiri, di perangkat pemilik,
   bila browser meminta tidak dilacak, atau bila dimatikan di admin.
   Tanpa sidik jari kanvas dan tanpa pihak ketiga.

   Cara menghitung:
   - Satu sesi berakhir setelah 30 menit tidak dipakai, dan dipakai bersama
     oleh semua tab, jadi memuat ulang tidak menambah hitungan.
   - Kunjungan baru dicatat setelah halaman benar-benar terlihat.
   - Waktu aktif hanya dihitung saat halaman terlihat dan ada aktivitas.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var off = ((P.site || {}).catat || {}).mati;
  var local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname) && !window.PFP_CATAT_LOKAL;
  if (off || /[?&]preview=1/.test(location.search) || location.protocol === "file:") return;
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl || local || !navigator.sendBeacon) return;
  try { if (localStorage.getItem("pfp-pemilik") === "1") return; } catch (e) {}

  var IDLE = 30 * 60e3, QUIET = 2 * 60e3, TICK = 5e3;
  function random() {
    var a = new Uint8Array(12); window.crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  var memory = {};
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return memory[key] || null; } }
  function write(key, value) { memory[key] = value; try { localStorage.setItem(key, value); } catch (e) {} }
  var who = read("pengunjung"), returning = Boolean(who);
  if (!who) { who = random(); write("pengunjung", who); }

  var s = null;
  function load() { try { return JSON.parse(read("pfp-sesi") || "null"); } catch (e) { return null; } }
  function save() { write("pfp-sesi", JSON.stringify(s)); }
  /* Sesi yang sedang berjalan, atau sesi baru bila sudah terlalu lama diam. */
  function session() {
    var now = Date.now(), old = load();
    if (!s || (old && old.id !== s.id)) s = old;
    else if (old) { s.durasi = Math.max(s.durasi, old.durasi); s.gulir = Math.max(s.gulir, old.gulir); s.last = Math.max(s.last, old.last); }
    if (!s || !s.id || now - s.last > IDLE) s = { id: random(), last: now, sent: false, durasi: 0, gulir: 0, interaksi: false, baru: !returning };
    return s;
  }
  function post(kind, data) {
    var body = { jenis: kind, sesi: s.id, pengunjung: who, halaman: location.pathname };
    for (var k in data) if (data[k] !== undefined && data[k] !== "") body[k] = data[k];
    navigator.sendBeacon("/api/catat", new Blob([JSON.stringify(body)], { type: "text/plain" }));
  }

  /* ---------- Catatan kedatangan, sekali per sesi ---------- */
  var pending = null;
  function arrive() {
    session();
    if (s.sent) return;
    s.sent = true; s.last = Date.now(); save();
    var c = navigator.connection || {};
    var utm = /[?&](utm_[a-z]+=[^&]*(?:&utm_[a-z]+=[^&]*)*)/.exec(location.search);
    var data = {
      asal: document.referrer && document.referrer.indexOf(location.origin) !== 0 ? document.referrer : "",
      utm: utm ? utm[1] : "",
      bahasa: (navigator.languages || [navigator.language]).slice(0, 3).join(", "),
      layar: screen.width + "x" + screen.height,
      jendela: window.innerWidth + "x" + window.innerHeight,
      dpr: window.devicePixelRatio, sentuh: navigator.maxTouchPoints || 0,
      memori: navigator.deviceMemory, inti: navigator.hardwareConcurrency,
      zona: (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone,
      platform: (navigator.userAgentData || {}).platform || navigator.platform,
      koneksi: c.effectiveType, tema: document.documentElement.getAttribute("data-theme"),
      bahasaSitus: document.documentElement.lang,
      terpasang: window.matchMedia("(display-mode: standalone)").matches ? 1 : undefined,
      kembali: s.baru ? undefined : 1,
      auto: navigator.webdriver ? 1 : undefined
    };
    var done = false;
    pending = function () { if (done) return; done = true; pending = null; post("kunjungan", data); };
    /* Chrome, Edge, dan Android menyembunyikan model dan versi asli di user agent; diminta terpisah. */
    var ua = navigator.userAgentData;
    if (!ua || !ua.getHighEntropyValues) { pending(); return; }
    ua.getHighEntropyValues(["model", "platformVersion", "fullVersionList", "architecture"]).then(function (h) {
      var brands = (h.fullVersionList || []).filter(function (b) { return !/not.?a.?brand/i.test(b.brand); });
      var main = brands.filter(function (b) { return b.brand !== "Chromium"; })[0] || brands[0];
      data.model = h.model; data.versiOs = h.platformVersion; data.arsitektur = h.architecture;
      data.merek = main ? main.brand + " " + main.version : "";
      if (pending) pending();
    }, function () { if (pending) pending(); });
    setTimeout(function () { if (pending) pending(); }, 700);
  }
  function send(kind, data) {
    if (document.visibilityState === "prerender") return;
    arrive();
    if (pending) pending();
    s.last = Date.now(); save();
    post(kind, data);
  }

  /* ---------- Waktu aktif dan gulir ---------- */
  var lastInput = Date.now(), lastTick = Date.now(), reported = "";
  function tick() {
    var now = Date.now(), gap = Math.min(now - lastTick, TICK + 1000);
    lastTick = now;
    if (!s || !s.sent || document.visibilityState !== "visible" || now - lastInput > QUIET) return;
    session();
    if (!s.sent) return;
    s.durasi += gap / 1000; s.last = now; save();
  }
  setInterval(tick, TICK);
  function leave() {
    if (!s || !s.sent) return;
    tick();
    if (pending) pending();
    var seconds = Math.round(s.durasi), mark = s.id + ":" + seconds + ":" + s.gulir;
    if (mark === reported) return;
    reported = mark;
    post("selesai", { durasi: seconds, gulir: s.gulir });
  }
  function input(event) {
    lastInput = Date.now();
    if (!event.isTrusted || document.visibilityState !== "visible") return;
    arrive();
    if (!s.interaksi) { s.interaksi = true; save(); send("aktif", {}); }
  }
  ["pointerdown", "keydown", "touchstart", "wheel", "pointermove"].forEach(function (type) { window.addEventListener(type, input, { passive: true }); });
  window.addEventListener("scroll", function () {
    lastInput = Date.now();
    var all = document.documentElement.scrollHeight - window.innerHeight;
    if (s && all > 0) s.gulir = Math.max(s.gulir, Math.min(100, Math.round(window.scrollY / all * 100)));
  }, { passive: true });

  function show() { if (document.visibilityState === "visible") { lastTick = lastInput = Date.now(); arrive(); } }
  function start() { setTimeout(show, 600); }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") leave(); else show(); });
  window.addEventListener("pagehide", leave);

  /* ---------- Yang dilakukan ---------- */
  document.addEventListener("pfp:projek", function (e) { send("projek", { detail: e.detail }); });
  /* Dicatat dari tombolnya, bukan dari peristiwa bahasa yang juga terjadi saat halaman dibuka. */
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".lang-btn")) send("bahasa", { detail: window.pfpLang && window.pfpLang() === "en" ? "id" : "en" });
  }, true);
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="http"], a[href^="mailto:"], #copy-email');
    if (!a) return;
    if (a.id === "copy-email") { send("tautan", { detail: "salin email" }); return; }
    if (a.protocol !== "mailto:" && a.host === location.host) return;
    send("tautan", { detail: a.href });
  }, true);
})();
