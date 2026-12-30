/* =========================================================
   Dua bahasa. Isi situs ditulis dalam bahasa Indonesia; saat EN dipilih,
   teks diganti lewat kamus (kamus-en.js) dan terjemahan dari admin.
   Berganti seketika tanpa memuat ulang. Elemen bertanda data-no-i18n
   menerjemahkan dirinya sendiri lewat window.pfpT.
   ========================================================= */
(function () {
  "use strict";

  var html = document.documentElement;
  function norm(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  var dict = Object.create(null);
  function fill() {
    [window.KAMUS_EN || {}, window.SITE_I18N || {}].forEach(function (src) {
      Object.keys(src).forEach(function (k) { if (norm(src[k])) dict[norm(k)] = src[k]; });
    });
  }
  fill();
  /* Kamus baru diunduh saat bahasa Inggris dipakai. */
  var waiting = null;
  function ensure(then) {
    if (window.KAMUS_EN) { then(); return; }
    if (waiting) { waiting.push(then); return; }
    waiting = [then];
    var sc = document.createElement("script");
    sc.src = "assets/js/kamus-en.js";
    sc.onload = sc.onerror = function () { fill(); var list = waiting; waiting = null; list.forEach(function (fn) { fn(); }); };
    document.head.appendChild(sc);
  }

  /* Kalimat yang dirangkai dari beberapa bagian. */
  function T(s) { var k = norm(s); return dict[k] !== undefined ? dict[k] : k; }
  var PATTERNS = [
    [/^Projek (\d+) dari (\d+): (.+)$/, function (m) { return "Project " + m[1] + " of " + m[2] + ": " + T(m[3]); }],
    [/^(Halo,|Hello,) (.+)$/, function (m) { return T(m[1]) + " " + T(m[2]); }],
    [/^Tampilkan (.+)$/, function (m) { return "Show " + T(m[1]); }],
    [/^Perbesar: (.+)$/, function (m) { return "Enlarge: " + T(m[1]); }],
    [/^Email disalin: (.+)$/, function (m) { return "Email copied: " + m[1]; }],
    [/^Gagal menyalin\. Salin manual: (.+)$/, function (m) { return "Copy failed. Copy it manually: " + m[1]; }],
    [/^(.+) \(lanjut ke langkah (\d+)\)$/, function (m) { return T(m[1]) + " (go to step " + m[2] + ")"; }],
    [/^(.+) \(selesai\)$/, function (m) { return T(m[1]) + " (done)"; }],
    [/^Tampilan desktop (.+)$/, function (m) { return "Desktop view of " + m[1]; }],
    [/^Tampilan (?:ponsel|mobile) (.+)$/, function (m) { return "Mobile view of " + m[1]; }],
    [/^Tampilan (.+)$/, function (m) { return "View of " + m[1]; }],
    [/^Foto (\d+)(?: dari (\d+))?$/, function (m) { return "Photo " + m[1] + (m[2] ? " of " + m[2] : ""); }],
    [/^Foto (.+)$/, function (m) { return "Photo of " + T(m[1]); }],
    [/^Menampilkan (\d+) dari (\d+)$/, function (m) { return "Showing " + m[1] + " of " + m[2]; }],
    [/^Semua (\d+) projek ditampilkan$/, function (m) { return "All " + m[1] + " projects shown"; }],
    [/^Kategori (.+)$/, function (m) { return "Category " + T(m[1]); }],
    [/^(.*?),? ?(\d+) dari (\d+)$/, function (m) { return (m[1] ? m[1].replace(/[.,]$/, "").split(/, /).map(T).join(", ") + ". " : "") + m[2] + " of " + m[3]; }],
    [/^(.+) (\d{2} \/ \d{2})$/, function (m) { return T(m[1]) + " " + m[2]; }],
    [/^(.+?) · (.+)$/, function (m) { var a = T(m[1]), b = m[2].split(" · ").map(T).join(" · "); return a === m[1] && b === m[2] ? undefined : a + " · " + b; }],
    [/^(.+), (.+)$/, function (m) { return dict[norm(m[2])] !== undefined ? T(m[1]) + ", " + T(m[2]) : undefined; }]
  ];
  function translate(s) {
    var k = norm(s);
    if (!k) return s;
    var hit = dict[k];
    for (var i = 0; hit === undefined && i < PATTERNS.length; i++) {
      var m = PATTERNS[i][0].exec(k);
      if (m) hit = PATTERNS[i][1](m);
    }
    if (hit === undefined) return s;
    return String(s).match(/^\s*/)[0] + hit + String(s).match(/\s*$/)[0];
  }

  var preview = /[?&]preview=1/.test(location.search);
  var motion = (((window.PORTFOLIO || {}).site) || {}).gerak || {};
  var lang = motion.awal === "en" ? "en" : "id";
  /* Bila tombol disembunyikan, semua pengunjung memakai bahasa awal. */
  if (motion.tombol !== "sembunyi" && !preview) try { lang = localStorage.getItem("lang") || lang; } catch (e) {}
  if (lang !== "en") lang = "id";
  var q = /[?&]lang=(id|en)\b/.exec(location.search);
  if (q) lang = q[1];
  window.pfpLang = function () { return lang; };
  window.pfpT = function (s) { return lang === "en" ? translate(s) : s; };

  /* ---------- Menerjemahkan halaman ---------- */
  var texts = new WeakMap(), marks = new WeakMap(), ATTRS = ["aria-label", "title", "alt", "placeholder"];
  var SKIP = "[data-no-i18n], [translate='no'], script, style, textarea, code";
  function doText(n) {
    var p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    var rec = texts.get(n);
    if (!rec || rec.shown !== n.nodeValue) rec = { orig: n.nodeValue };
    rec.shown = window.pfpT(rec.orig);
    texts.set(n, rec);
    if (n.nodeValue !== rec.shown) n.nodeValue = rec.shown;
  }
  function doAttr(el, name) {
    if (!el.hasAttribute(name) || el.closest("[data-no-i18n], [translate='no']")) return;
    var all = marks.get(el) || {}, now = el.getAttribute(name), rec = all[name];
    if (!rec || rec.shown !== now) rec = { orig: now };
    rec.shown = window.pfpT(rec.orig);
    all[name] = rec; marks.set(el, all);
    if (now !== rec.shown) el.setAttribute(name, rec.shown);
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    var w = document.createTreeWalker(root, 5 /* elemen dan teks */), n = root;
    while (n) {
      if (n.nodeType === 3) doText(n);
      else for (var i = 0; i < ATTRS.length; i++) doAttr(n, ATTRS[i]);
      n = w.nextNode();
    }
  }
  var observer = null;
  function watch() {
    if (observer || !window.MutationObserver) return;
    observer = new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === "childList") Array.prototype.forEach.call(m.addedNodes, walk);
        else if (m.type === "characterData") doText(m.target);
        else doAttr(m.target, m.attributeName);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  var title = null;
  function buttons() {
    Array.prototype.forEach.call(document.querySelectorAll(".lang-btn"), function (b) {
      b.textContent = lang === "en" ? "ID" : "EN";
      b.setAttribute("aria-label", lang === "en" ? "Ganti ke bahasa Indonesia" : "Switch to English");
      b.setAttribute("lang", lang === "en" ? "id" : "en");
    });
  }
  function apply() {
    html.setAttribute("lang", lang);
    buttons();
    if (title === null) title = document.title;
    document.title = window.pfpT(title);
    watch();
    walk(document.body);
    document.dispatchEvent(new CustomEvent("pfp:lang", { detail: lang }));
  }
  function swap(next) {
    lang = next === "en" ? "en" : "id";
    if (!preview) try { localStorage.setItem("lang", lang); } catch (e) {}
    apply();
    window.dispatchEvent(new Event("resize"));
  }

  /* ---------- Gerak saat berganti ---------- */
  var busy = false;
  function pace() { return { cepat: 0.65, lambat: 1.5 }[html.getAttribute("data-m-laju")] || 1; }
  function done() { busy = false; }
  var EASE = "cubic-bezier(0.76, 0, 0.24, 1)", OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

  /* Tirai: bidang warna aksen menyapu layar, isi diganti di baliknya.
     Dipakai juga oleh ganti tema (app.js), supaya keduanya bergerak sama. */
  function sweep(label, change, finish) {
    var k = pace(), el = document.createElement("div"), word = document.createElement("span");
    var now = getComputedStyle(html);
    el.className = "lang-curtain"; el.setAttribute("aria-hidden", "true"); el.setAttribute("data-no-i18n", "");
    /* Warna dikunci saat dibuat, supaya tirai tidak berubah warna ketika tema diganti di baliknya. */
    el.style.background = now.getPropertyValue("--ac").trim();
    el.style.color = now.getPropertyValue("--on-ac").trim() || "#fff";
    word.textContent = label; word.style.opacity = "0";
    el.appendChild(word); document.body.appendChild(el);
    el.animate([{ transform: "translate3d(0,101%,0)" }, { transform: "translate3d(0,0,0)" }], { duration: 420 * k, easing: EASE, fill: "forwards" }).onfinish = function () {
      change();
      word.animate([{ opacity: 0, translate: "0 28px" }, { opacity: 1, translate: "0 0" }], { duration: 300 * k, easing: OUT, fill: "both" });
      setTimeout(function () {
        el.animate([{ transform: "translate3d(0,0,0)" }, { transform: "translate3d(0,-101%,0)" }], { duration: 500 * k, easing: EASE, fill: "forwards" }).onfinish = function () { el.remove(); finish(); };
      }, 330 * k);
    };
  }
  window.pfpCurtain = sweep;
  function curtain(next) { sweep(next === "en" ? "English" : "Indonesia", function () { swap(next); }, done); }

  /* Gulung: teks yang terlihat naik keluar, lalu teks baru naik masuk bergantian. */
  function visibleBlocks() {
    var root = document.getElementById("dt") && document.getElementById("dt").classList.contains("open") ? document.getElementById("dt") : document.getElementById("page") || document.body;
    var picked = [];
    Array.prototype.forEach.call(root.querySelectorAll("h1, h2, h3, h4, p, li, dt, dd, a, button, figcaption, .card-main, .card-meta"), function (el) {
      if (picked.length >= 60 || el.closest("[translate='no']") || el.classList.contains("lang-btn")) return;
      if (picked.some(function (p) { return p.contains(el); })) return;
      var r = el.getBoundingClientRect();
      if (r.width && r.height && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth) picked.push(el);
    });
    return picked;
  }
  function roll(next) {
    var k = pace();
    var out = visibleBlocks().map(function (el, i) {
      return el.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "0 -14px" }], { duration: 200 * k, delay: Math.min(i * 9, 200) * k, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
    });
    setTimeout(function () {
      swap(next);
      var list = visibleBlocks();
      list.forEach(function (el, i) {
        el.animate([{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], { duration: 460 * k, delay: Math.min(i * 16, 360) * k, easing: OUT, fill: "backwards" });
      });
      out.forEach(function (an) { an.cancel(); });
      setTimeout(done, 820 * k);
    }, 400 * k);
  }
  function fade(next) {
    var k = pace(), box = document.body;
    box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 * k, fill: "forwards" }).onfinish = function () {
      var held = this;
      swap(next);
      box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 * k }).onfinish = done;
      held.cancel();
    };
  }
  function set(next) {
    if (busy) return;
    if (next === "en" && !window.KAMUS_EN) { busy = true; ensure(function () { busy = false; set(next); }); return; }
    var style = html.getAttribute("data-m-bahasa") || "tirai";
    if (style === "langsung" || !document.body.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { swap(next); return; }
    busy = true;
    (style === "gulung" ? roll : style === "pudar" ? fade : curtain)(next);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".lang-btn");
    if (b) set(lang === "en" ? "id" : "en");
  });
  /* Dijalankan setelah semua bagian selesai digambar. Dalam bahasa Indonesia
     tidak ada yang perlu diubah sampai tombol bahasa ditekan. */
  function start() { buttons(); if (lang === "en") ensure(apply); }
  if (document.readyState === "complete") start(); else document.addEventListener("DOMContentLoaded", start);
})();
