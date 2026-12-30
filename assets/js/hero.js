/* =========================================================
   Beranda ala "hero penulis" ditulis ulang tanpa React.
   Isi diambil dari window.PORTFOLIO.site (nama, foto, hero, socials) dan
   projek unggulan (jadi "buku" tiga dimensi). Urutan kerja:
   splash tinta -> gerakan masuk -> kursor tinta, lampu sorot, parallax,
   catatan yang menulis sendiri, dan karusel buku.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var S = P.site || {};
  var H = S.hero || {};
  var AV = window.SITE_ACTIVE || {};
  var TXT = AV.text || {};
  var HIDE = AV.sections || {};
  var root = document.getElementById("atas");
  if (!root || H.style) return; /* gaya lain ditangani heroes.js */
  var NW = (AV.theme || {}).nameWeight || 900;

  var EASE_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";
  var MOTION = {
    delays: { nav: 0, first: 0.1, last: 0.25, portrait: 0.4, book: 0.6, pad: 0.7, intro: 0.8, socials: 1.15 },
    letterStagger: 0.055,
    depth: { portrait: 14, first: 6, last: 9 },
    letter: { perCharacter: 0.05, pause: 0.3, beforeSeal: 1.1, press: 0.7, sealHold: 4.2 },
    bookTilt: 14, bookOpen: 34, bookCycle: 3,
    spotRadius: 145, spotReadyAfter: 2.1,
    cursor: { dot: 10, ring: 44, disc: 72 }
  };
  var SPLASH = { drawAt: 0.1, drawDuration: 0.75, floodAt: 0.7, floodDuration: 0.65, openAt: 1.4, openDuration: 0.85, fontTimeout: 1.2 };

  var mq = function (q) { return window.matchMedia(q); };
  var FINE = mq("(hover: hover) and (pointer: fine)");
  var WIDE = mq("(min-width: 1024px) and (min-aspect-ratio: 5/4)");
  var REDUCED = mq("(prefers-reduced-motion: reduce)");
  var inPreview = window.parent !== window;

  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function bez(x1, y1, x2, y2) {
    function cx(t) { return 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t; }
    function cy(t) { return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t; }
    return function (x) {
      var lo = 0, hi = 1, t = x;
      for (var i = 0; i < 24; i++) { t = (lo + hi) / 2; if (cx(t) < x) lo = t; else hi = t; }
      return cy(t);
    };
  }

  /* ---------- Data ---------- */
  var name = String(S.name || S.shortName || "").trim();
  var parts = name.split(/\s+/).filter(Boolean);
  var first = parts[0] || "";
  var last = parts.length > 1 ? parts[parts.length - 1] : "";
  var roles = (H.roles && H.roles.length ? H.roles : []).filter(Boolean);
  var notes = (H.notes || []).filter(Boolean);
  var NOTE = {
    eyebrow: H.noteTitle || "Catatan singkat", greeting: H.greeting || "Halo,", stamp: H.stamp || "Kirim",
    postmark: H.postmark || "Terkirim", sealing: H.sealing || "Disegel", counter: H.counter || "Catatan",
    seal: (first || "G").charAt(0).toUpperCase()
  };
  var splashOn = H.splash !== false && !REDUCED.matches && !inPreview && !(function () { try { return sessionStorage.getItem("ea-splash"); } catch (e) { return null; } })();
  var cursorOn = H.cursor !== false;
  var spotOn = H.spotlight !== false;

  var byId = {};
  (P.items || []).forEach(function (x) { byId[x.id] = x; });
  var cats = P.categories || {};

  function cleanText(t) { return String(t).replace(/`/g, "").replace(/\*\*/g, "").replace(/^-\s+/, "").trim(); }
  function clip(t, n) {
    if (t.length <= n) return t;
    var cut = t.slice(0, n), i = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(" "));
    return cut.slice(0, i > 60 ? i : n).replace(/[,;:\s]+$/, "") + "…";
  }
  function breakLines(title) {
    var words = String(title).split(/\s+/), out = [], cur = "";
    words.forEach(function (w) {
      if (cur && (cur + " " + w).length > 9) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
    });
    if (cur) out.push(cur);
    return out.slice(0, 4);
  }
  var photos = ((H.photos || []).filter(function (x) { return x && x.src; }));
  var about = (S.about || []).filter(Boolean);

  /* ---------- Filter SVG: dua warna tinta mengikuti tema ---------- */
  var filters = '<svg class="ea-filters" width="0" height="0" aria-hidden="true" focusable="false">' +
    '<filter id="ea-ink-duotone" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR id="ea-fr" type="table" tableValues="0.09 0.25 1 0.965"/><feFuncG id="ea-fg" type="table" tableValues="0.078 0.215 0.282 0.957"/><feFuncB id="ea-fb" type="table" tableValues="0.071 0.195 0.161 0.941"/></feComponentTransfer></filter>' +
    '<filter id="ea-ink-outline"><feMorphology in="SourceAlpha" operator="erode" radius="2" result="inside"/><feComposite in="SourceGraphic" in2="inside" operator="out"/></filter></svg>';

  var probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  function rgbOf(css) {
    probe.clearRect(0, 0, 1, 1); probe.fillStyle = "#000"; probe.fillStyle = css; probe.fillRect(0, 0, 1, 1);
    var d = probe.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255];
  }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function paintDuotone() {
    var cs = getComputedStyle(root);
    var a = rgbOf(cs.getPropertyValue("--ea-accent").trim() || "#1d5bd6");
    var p = rgbOf(cs.getPropertyValue("--ea-page").trim() || "#fff");
    var k = rgbOf(cs.getPropertyValue("--ea-ink").trim() || "#000");
    var lo = lum(k) < lum(p) ? k : p, hi = lum(k) < lum(p) ? p : k;
    var mid = mix(lo, hi, 0.18);
    ["r", "g", "b"].forEach(function (ch, i) {
      var el = document.getElementById("ea-f" + ch);
      if (el) el.setAttribute("tableValues", [lo[i], mid[i], a[i], hi[i]].map(function (v) { return v.toFixed(3); }).join(" "));
    });
  }

  /* ---------- Markup ---------- */
  function link(key, def) { return TXT["nav_" + key] || def; }
  function navItem(key, href, label, current) {
    if (HIDE[key] === false) return "";
    return '<li data-in="rise"><a class="ea-nav-link" href="' + href + '"' + (current ? ' aria-current="page"' : "") + '><span class="ea-roll"><span>' + esc(label) + '</span><span aria-hidden="true">' + esc(label) + "</span></span></a></li>";
  }
  var ARR_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ARR_UR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  var ctaLabel = TXT.hero_btn2 || H.cta || "Hubungi saya";

  var ICONS = {
    github: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
    linkedin: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    instagram: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
    medium: "M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"
  };
  function socialIcon(label) {
    var d = ICONS[String(label).toLowerCase().replace(/[^a-z]/g, "")];
    return d ? '<svg class="ea-social-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + d + '"/></svg>'
      : '<svg class="ea-social-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>';
  }

  var photo = S.photo || "";
  /* Foto bawaan punya salinan kecil untuk layar sempit. */
  var sized = photo === "assets/img/profile-hero.webp" ? ' srcset="assets/img/profile-hero-720.webp 720w, assets/img/profile-hero.webp 1200w" sizes="(max-width: 760px) 66vw, 40vw"' : "";
  var html = filters +
    (cursorOn ? '<div class="ea-cursor" aria-hidden="true"><div class="trail"><span class="ring"></span><span class="disc">Buka</span></div><div class="pt"><span class="dot"></span></div></div>' : "") +
    '<header class="ea-topbar"><div class="ea-wrap"><nav aria-label="Utama" class="ea-nav">' +
    '<ul class="ea-nav-left">' + navItem("profil", "#profil", link("profil", "Profil")) + navItem("unggulan", "#unggulan", link("unggulan", "Unggulan")) + navItem("projek", "#projek", link("projek", "Projek")) + navItem("galeri", "#galeri", link("galeri", "Galeri")) + navItem("keahlian", "#keahlian", link("keahlian", "Keahlian")) + "</ul>" +
    '<div class="ea-nav-cta" data-in="rise" style="--d:0.6s"><button type="button" class="lang-btn" data-no-i18n aria-label="Switch to English" lang="en">EN</button><button type="button" class="ea-theme" aria-label="Ganti tema: gelap atau terang"><svg class="s" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg><svg class="m" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg></button>' +
    '<a class="ea-cta ea-cta-diagonal" href="#kontak"><span class="ea-cta-label">' + esc(ctaLabel) + '</span><span aria-hidden="true" class="ea-cta-mark"><span class="ea-cta-arrow ea-cta-arrow-out">' + ARR_UR + '</span><span class="ea-cta-arrow ea-cta-arrow-in">' + ARR_UR + "</span></span></a></div>" +
    "</nav></div></header>" +
    '<div class="ea-wrap ea-stage"><div class="ea-canvas" id="ea-canvas"><div class="ea-figure">' +
    '<div class="ea-layer ea-layer-name ea-layer-base"><h1 class="ea-name" translate="no"><span class="sr-only">' + esc(name) + '</span>' +
    '<span class="ea-name-first" id="ea-first" aria-hidden="true"></span><span class="ea-name-last" id="ea-last" aria-hidden="true"></span></h1></div>' +
    '<div class="ea-layer ea-layer-name ea-layer-ink" aria-hidden="true"><div class="ea-name"><span class="ea-name-first ea-ink-first">' + esc(first) + '</span><span class="ea-name-last ea-ink-last">' + esc(last) + "</span></div></div>" +
    '<div class="ea-layer ea-layer-portrait ea-layer-base">' + (photo ? '<img class="ea-portrait" data-in="portrait" style="--t:1.3s;--d:0.4s"' + sized + ' src="' + esc(photo) + '" alt="' + esc("Foto " + name) + '" width="1200" height="1500" decoding="async" fetchpriority="high">' : "") + "</div>" +
    '<div class="ea-layer ea-layer-portrait ea-layer-ink" aria-hidden="true">' + (photo ? '<img class="ea-portrait ea-ink-portrait"' + sized + ' src="' + esc(photo) + '" alt="" width="1200" height="1500" decoding="async">' : "") + "</div></div>" +
    '<div class="ea-intro"><p class="ea-intro-roles" data-in="write" style="--d:0.8s;--t:0.9s">' + roles.map(function (r, i) { return (i ? '<i aria-hidden="true">/</i>' : "") + "<span>" + esc(r) + "</span>"; }).join("") + "</p>" +
    '<div class="ea-intro-about" data-in="rise" style="--d:1.1s;--t:0.9s"><h2 class="ea-intro-title">' + esc(TXT.h_about || "Tentang saya") + "</h2>" + about.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div>" +
    '<ul class="ea-socials" aria-label="Media sosial">' + (S.socials || []).map(function (sl, i) {
      return '<li data-in="rise" style="--d:' + (1.15 + i * 0.1).toFixed(2) + 's"><a class="ea-link ea-social" href="' + esc(sl[1]) + '" target="_blank" rel="noreferrer">' + socialIcon(sl[0]) + "<span>" + esc(sl[0]) + "</span></a></li>";
    }).join("") + "</ul>" + "</div>" +
    (notes.length ? '<section class="ea-pad" data-in="pad" style="--d:0.7s;--t:1.15s" aria-label="' + esc(NOTE.eyebrow) + '"><p class="sr-only">' + esc(NOTE.greeting + " " + notes[0]) + '</p><div class="ea-pad-inner" id="ea-pad" data-no-i18n aria-hidden="true"></div></section>' : "") +
    (photos.length ? '<figure class="ea-book ea-wall" data-in="frame" style="--d:0.6s;--t:1.05s" aria-label="Foto dokumentasi kegiatan">' +
      ["a"].map(function (c) {
        return '<span class="ea-fl ' + c + '" aria-hidden="true">' + photos.map(function (ph) { return '<img data-src="' + esc(ph.src) + '" alt="' + esc(ph.alt || "") + '" decoding="async" draggable="false">'; }).join("") + "</span>";
      }).join("") + "</figure>" : "") +
    "</div></div>";

  root.classList.add("ea-pre");
  root.setAttribute("aria-label", name || "Beranda");
  root.innerHTML = html;
  if (FINE.matches && !REDUCED.matches && cursorOn) root.classList.add("ea-has-cursor");
  document.body.classList.add("ea-on");

  var $ = function (s, r) { return (r || root).querySelector(s); };
  var canvas = $("#ea-canvas");

  /* Rasio foto (lebar / tinggi) dipakai CSS untuk meletakkan potret dan kartu surat */
  (function () {
    var im = root.querySelector(".ea-portrait");
    if (!im) return;
    var set = function () { if (im.naturalWidth && im.naturalHeight) root.style.setProperty("--ea-par", (im.naturalWidth / im.naturalHeight).toFixed(4)); };
    if (im.complete) set(); else im.addEventListener("load", set, { once: true });
  })();

  /* ---------- Pegas: gerak halus mengejar target ---------- */
  var springs = [], raf = 0, lastT = 0;
  function Spring(k, c, m, v0) { this.k = k; this.c = c; this.m = m; this.x = v0 || 0; this.v = 0; this.to = v0 || 0; springs.push(this); }
  Spring.prototype.jump = function (x) { this.x = x; this.to = x; this.v = 0; };
  var renderers = [];
  function loop(t) {
    var dt = Math.min(1 / 30, (t - lastT) / 1000 || 1 / 60); lastT = t;
    var busy = false;
    springs.forEach(function (s) {
      var d = s.to - s.x;
      if (Math.abs(d) < 0.0005 && Math.abs(s.v) < 0.0005) { s.x = s.to; s.v = 0; return; }
      s.v += ((s.k * d - s.c * s.v) / s.m) * dt; s.x += s.v * dt; busy = true;
    });
    renderers.forEach(function (fn) { fn(); });
    raf = busy ? requestAnimationFrame(loop) : 0;
  }
  function wake() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(loop); } }

  /* ---------- Nama: huruf demi huruf, ukuran mengikuti lebar nama ---------- */
  var firstEl = $("#ea-first"), lastEl = $("#ea-last");
  function measure(text, style) {
    var c = document.createElement("canvas").getContext("2d");
    c.font = NW + " 100px " + style; return c.measureText(text.toUpperCase()).width / 100 + 0.02 * text.length;
  }
  function kerning(text, family) {
    var c = document.createElement("canvas").getContext("2d");
    c.font = NW + " 100px " + family; var s = text.toUpperCase();
    var w = function (v) { return c.measureText(v).width; };
    return s.split("").map(function (l, i) { var n = s[i + 1]; return n ? (w(l + n) - w(l) - w(n)) / 100 : 0; });
  }
  function buildWord(el, text, delay, from, reverse, family) {
    var k = kerning(text, family), letters = text.split(""), n = letters.length;
    el.innerHTML = '<span class="inline-block">' + letters.map(function (ch, i) {
      var order = reverse ? n - 1 - i : i;
      return '<span class="ea-letter-mask inline-block"' + (k[i] ? ' style="margin-right:' + k[i] + 'em"' : "") + '><span style="--d:' + (delay + order * MOTION.letterStagger).toFixed(3) + "s;--from:" + (from === "below" ? "105%" : "-105%") + '">' + esc(ch) + "</span></span>";
    }).join("") + "</span>";
  }
  function layoutName() {
    var fam = getComputedStyle(root).getPropertyValue("--ea-display").trim() || "Inter, sans-serif";
    var n1 = Math.max(1, measure(first, fam) - 0.06), n2 = last ? Math.max(1, measure(last, fam) - 0.07) : 1;
    var fs1 = Math.min(302, 881 / n1), fs2 = last ? Math.min(225, 940 / n2) : 225;
    root.style.setProperty("--ea-n1", n1.toFixed(3)); root.style.setProperty("--ea-n2", n2.toFixed(3));
    root.style.setProperty("--ea-fs1", fs1.toFixed(1)); root.style.setProperty("--ea-fs2", fs2.toFixed(1));
    root.style.setProperty("--ea-cap1", (fs1 * 0.727).toFixed(1)); root.style.setProperty("--ea-cap2", (fs2 * 0.727).toFixed(1));
    buildWord(firstEl, first, MOTION.delays.first, "below", false, fam);
    if (last) buildWord(lastEl, last, MOTION.delays.last, "above", true, fam); else lastEl.textContent = "";
  }
  /* Font bisa lama atau gagal dimuat (luring): tunggu paling lama 1,5 detik, lalu hitung ulang bila font datang belakangan. */
  var fontChain = (document.fonts && document.fonts.load ? document.fonts.load(NW + " 100px " + ((AV.theme || {}).fontName ? "'" + AV.theme.fontName + "'" : "Inter")) : Promise.resolve()).then(function () { return document.fonts.ready; }).catch(function () {});
  var fontsDone = false;
  fontChain.then(function () { fontsDone = true; });
  var fontsReady = Promise.race([fontChain, new Promise(function (res) { setTimeout(res, 1500); })]);
  fontsReady.then(function () { layoutName(); if (!fontsDone) fontChain.then(function () { measureOnly(); }); });
  function measureOnly() {
    var fam = getComputedStyle(root).getPropertyValue("--ea-display").trim() || "Inter, sans-serif";
    var n1 = Math.max(1, measure(first, fam) - 0.06), n2 = last ? Math.max(1, measure(last, fam) - 0.07) : 1;
    var fs1 = Math.min(302, 881 / n1), fs2 = last ? Math.min(225, 940 / n2) : 225;
    root.style.setProperty("--ea-n1", n1.toFixed(3)); root.style.setProperty("--ea-n2", n2.toFixed(3));
    root.style.setProperty("--ea-fs1", fs1.toFixed(1)); root.style.setProperty("--ea-fs2", fs2.toFixed(1));
    root.style.setProperty("--ea-cap1", (fs1 * 0.727).toFixed(1)); root.style.setProperty("--ea-cap2", (fs2 * 0.727).toFixed(1));
  }

  /* ---------- Mulai: setelah splash terbuka ---------- */
  var started = false, went = false;
  function go() {
    if (went) return; went = true;
    root.classList.remove("ea-pre"); root.classList.add("ea-go");
    try { startLetter(); } catch (e) {}
    try { startBooks(); } catch (e) {}
    setTimeout(function () { spotReady = true; applySpot(); }, MOTION.spotReadyAfter * 1000);
  }
  function start() {
    if (started) return; started = true;
    if (inPreview) root.classList.add("ea-instant");
    /* Potret baru dibuka setelah selesai didekode. Bila ada yang macet (dekode, rAF di tab latar), pengaman waktu tetap membukanya. */
    var pimg = root.querySelector(".ea-portrait");
    var decoded = pimg && pimg.decode ? Promise.race([pimg.decode().catch(function () {}), new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve();
    decoded.then(function () { requestAnimationFrame(function () { requestAnimationFrame(go); }); });
    setTimeout(go, 3200);
  }

  /* Ukuran huruf dan bingkai SVG dihitung dari lebar nama, supaya huruf tepi tidak pernah terpotong. */
  function fitSplash(el) {
    var svg = el.querySelector("svg");
    if (!svg) return;
    var fam = getComputedStyle(root).getPropertyValue("--ea-display").trim() || "Inter, sans-serif";
    var fs1 = Math.min(300, 950 / measure(first, fam)), fs2 = last ? Math.min(fs1 * 0.72, 950 / measure(last, fam)) : 0;
    var y1 = 255, y2 = y1 + fs2 * 0.727 + fs1 * 0.11;
    Array.prototype.forEach.call(svg.querySelectorAll("g"), function (g) {
      var t = g.querySelectorAll("text");
      t[0].setAttribute("font-size", fs1.toFixed(1)); t[1].setAttribute("font-size", fs2.toFixed(1)); t[1].setAttribute("y", y2.toFixed(1));
    });
    var top = y1 - fs1 * 0.76 - 8, bottom = (last ? y2 : y1) + fs1 * 0.05 + 12;
    svg.setAttribute("viewBox", "0 " + top.toFixed(1) + " 1000 " + (bottom - top).toFixed(1));
  }

  /* ---------- Splash tinta ---------- */
  var SWEEP = bez(0.76, 0, 0.24, 1);
  function runSplash() {
    var el = document.createElement("div");
    el.className = "ea-splash"; el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--draw-at", SPLASH.drawAt + "s"); el.style.setProperty("--draw-dur", SPLASH.drawDuration + "s");
    var u = esc(first.toUpperCase()), l = esc(last.toUpperCase());
    var lite = window.pfpLite;
    var words = function (fill) { return '<text x="500" y="255" font-size="300" letter-spacing="0.02em" style="fill:var(--ea-accent)">' + u + '</text><text x="500" y="424" font-size="196" letter-spacing="0.02em" style="fill:var(--ea-page)">' + l + "</text>"; };
    el.innerHTML = '<div class="ea-splash-row"><p class="ea-splash-roles">' + roles.map(function (r, i) { return (i ? '<i>/</i>' : "") + "<span>" + esc(r) + "</span>"; }).join("") + "</p></div>" +
      '<div class="ea-splash-mid"><svg viewBox="0 23 1000 414" class="ea-splash-name" style="width:min(88vw,130svh);max-height:70%;height:auto;overflow:visible">' +
      (lite ? '<g text-anchor="middle">' + words() + "</g>" :
        '<defs><clipPath id="ea-wipe"><rect class="ea-splash-wipe" x="0" y="0" width="1000" height="440"/></clipPath>' +
        '<clipPath id="ea-flood"><circle id="ea-flood-c" cx="0" cy="230" r="70" style="transform-box:fill-box;transform-origin:center"/></clipPath></defs>' +
        '<g clip-path="url(#ea-wipe)" filter="url(#ea-ink-outline)" text-anchor="middle">' + words() + '</g><g clip-path="url(#ea-flood)" text-anchor="middle">' + words() + "</g>") +
      "</svg></div>";
    root.insertBefore(el, root.firstChild);
    var htmlEl = document.documentElement, prevOv = htmlEl.style.overflow; htmlEl.style.overflow = "hidden";
    var opened = false;
    function open() {
      if (opened) return; opened = true; start();
      try { sessionStorage.setItem("ea-splash", "1"); } catch (e) {}
      function done() { el.remove(); htmlEl.style.overflow = prevOv; window.removeEventListener("keydown", open); }
      if (lite) { el.classList.add("leave"); setTimeout(done, 420); return; }
      var radius = Math.hypot(innerWidth, innerHeight) / 2 + 24, t0 = performance.now(), dur = SPLASH.openDuration * 1000;
      (function step(now) {
        var p = Math.min(1, (now - t0) / dur), h = SWEEP(p) * radius;
        var img = "radial-gradient(circle " + h + "px at 50% 50%, transparent " + (h - 1) + "px, #000 " + h + "px)";
        el.style.maskImage = img; el.style.webkitMaskImage = img;
        if (p < 1) requestAnimationFrame(step); else done();
      })(t0);
    }
    if (!lite) el.style.maskImage = "radial-gradient(circle 0px at 50% 50%, transparent -1px, #000 0px)";
    el.addEventListener("pointerdown", open); window.addEventListener("keydown", open);
    var timeout = new Promise(function (res) { setTimeout(res, SPLASH.fontTimeout * 1000); });
    Promise.race([fontsReady, timeout]).then(function () {
      fitSplash(el);
      el.classList.add("tracing");
      var c = document.getElementById("ea-flood-c");
      if (c && c.animate) c.animate([{ transform: "translateX(-260px) scale(1)" }, { transform: "translateX(500px) scale(" + (760 / 70) + ")" }],
        { duration: SPLASH.floodDuration * 1000, delay: SPLASH.floodAt * 1000, easing: "cubic-bezier(0.76,0,0.24,1)", fill: "both" });
      else if (c) c.style.transform = "translateX(-260px)";
      setTimeout(open, (lite ? 0.9 : SPLASH.openAt) * 1000);
    });
  }

  /* ---------- Kursor tinta ---------- */
  if (cursorOn && root.classList.contains("ea-has-cursor")) (function () {
    var cur = $(".ea-cursor"), trail = $(".trail", cur), pt = $(".pt", cur);
    var ring = $(".ring", cur), disc = $(".disc", cur), dot = $(".dot", cur), C = MOTION.cursor;
    ring.style.cssText = "width:" + C.ring + "px;height:" + C.ring + "px;left:" + (-C.ring / 2) + "px;top:" + (-C.ring / 2) + "px";
    disc.style.cssText = "width:" + C.disc + "px;height:" + C.disc + "px;left:" + (-C.disc / 2) + "px;top:" + (-C.disc / 2) + "px";
    dot.style.cssText = "width:" + C.dot + "px;height:" + C.dot + "px;left:" + (-C.dot / 2) + "px;top:" + (-C.dot / 2) + "px";
    var tx = new Spring(420, 34, 0.5, -100), ty = new Spring(420, 34, 0.5, -100), mode = "";
    var px = -100, py = -100;
    renderers.push(function () {
      trail.style.transform = "translate(" + tx.x + "px," + ty.x + "px)";
      pt.style.transform = "translate(" + px + "px," + py + "px)";
    });
    var first = true;
    root.addEventListener("pointermove", function (e) {
      var r = root.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
      tx.to = px; ty.to = py; if (first) { tx.jump(px); ty.jump(py); first = false; }
      cur.classList.add("on");
      var t = e.target, m = t.closest && t.closest(".ea-never") ? "read" : t.closest && t.closest("a, button") ? "link" : "";
      if (m !== mode) { cur.classList.remove("link", "read"); if (m) cur.classList.add(m); mode = m; }
      wake();
    }, { passive: true });
    root.addEventListener("pointerleave", function () { cur.classList.remove("on"); first = true; });
  })();

  /* ---------- Parallax kedalaman dan lampu sorot ---------- */
  var depthX = new Spring(50, 18, 0.9), depthY = new Spring(50, 18, 0.9);
  var spX = new Spring(380, 36, 0.6), spY = new Spring(380, 36, 0.6), spR = new Spring(170, 26, 1);
  var spotReady = false, spotOpen = false;
  var firsts = root.querySelectorAll(".ea-name-first"), lasts = root.querySelectorAll(".ea-name-last"), ports = root.querySelectorAll(".ea-portrait");
  renderers.push(function () {
    var dx = depthX.x, dy = depthY.x, D = MOTION.depth;
    firsts.forEach(function (e) { e.style.translate = (dx * -D.first) + "px " + (dy * -D.first * 0.4) + "px"; });
    lasts.forEach(function (e) { e.style.translate = (dx * -D.last) + "px " + (dy * -D.last * 0.3) + "px"; });
    ports.forEach(function (e) { e.style.translate = (dx * D.portrait) + "px 0"; });
    canvas.style.setProperty("--ea-spot-x", spX.x + "px"); canvas.style.setProperty("--ea-spot-y", spY.x + "px");
    canvas.style.setProperty("--ea-spot-r", Math.max(0, spR.x) + "px");
    root.classList.toggle("ea-spot-live", spR.x > 0.5);
  });
  function depthActive() { return FINE.matches && !REDUCED.matches; }
  function applySpot() { root.classList.toggle("ea-spot-on", spotOn && depthActive() && WIDE.matches && spotReady); }
  [FINE, WIDE, REDUCED].forEach(function (m) { if (m.addEventListener) m.addEventListener("change", applySpot); });
  root.addEventListener("pointermove", function (e) {
    if (!depthActive()) return;
    depthX.to = (e.clientX / innerWidth) * 2 - 1; depthY.to = (e.clientY / innerHeight) * 2 - 1;
    if (root.classList.contains("ea-spot-on")) {
      var r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (!spotOpen) { spotOpen = true; if (spR.x < 1) { spX.jump(x); spY.jump(y); } spR.to = MOTION.spotRadius; }
      spX.to = x; spY.to = y;
    }
    wake();
  }, { passive: true });
  root.addEventListener("pointerleave", function () { depthX.to = 0; depthY.to = 0; spotOpen = false; spR.to = 0; wake(); });

  /* ---------- Layar terlihat dan tab aktif ---------- */
  var onScreen = true, heroVisible = true;
  function updateScreen() { onScreen = heroVisible && !document.hidden; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { heroVisible = en[0].isIntersecting; updateScreen(); }).observe(root);
    new IntersectionObserver(function (en) { document.body.classList.toggle("ea-past", !en[0].isIntersecting); }, { rootMargin: "-80px 0px 0px 0px" }).observe(root);
  } else document.body.classList.add("ea-past");
  document.addEventListener("visibilitychange", updateScreen);

  /* ---------- Catatan yang menulis sendiri ---------- */
  var pad = $("#ea-pad");
  function pad2(n) { return String(n).padStart(2, "0"); }
  function tr(s) { return window.pfpT ? window.pfpT(s) : s; }
  function note(i) { return tr(notes[i]); }
  function today() { try { return new Date().toLocaleDateString(window.pfpLang && window.pfpLang() === "en" ? "en-GB" : "id-ID", { month: "short", day: "numeric" }); } catch (e) { return ""; } }
  function startLetter() {
    if (!pad || !notes.length) return;
    var idx = 0, typed = 0, stage = "typing", view = null, reduce = REDUCED.matches, timer = 0;
    function sheet() {
      var d = document.createElement("div"); d.className = "ea-letter-sheet in";
      d.innerHTML = '<p class="ea-letter-eyebrow">' + esc(tr(NOTE.eyebrow)) + '</p><span class="ea-letter-stamp">' + esc(tr(NOTE.stamp)) + '</span><p class="ea-letter-greeting">' + esc(tr(NOTE.greeting)) + '</p><p class="ea-letter-field ea-letter-read"><span class="t"></span><span class="ea-letter-caret"></span></p><p class="ea-letter-meta">' + esc(tr(NOTE.counter)) + " " + pad2(idx + 1) + " / " + pad2(notes.length) + "</p>";
      return d;
    }
    function envelope() {
      var d = document.createElement("div"); d.className = "ea-letter-envelope-view in";
      d.innerHTML = '<p class="ea-letter-eyebrow">' + esc(tr(NOTE.sealing)) + " · " + esc(today()) + '</p><span aria-hidden="true" class="ea-envelope"><span class="ea-envelope-letter"></span><span class="ea-envelope-side ea-envelope-left"></span><span class="ea-envelope-side ea-envelope-right"></span><span class="ea-envelope-bottom"></span><span class="ea-envelope-flap"><span class="ea-envelope-flap-shape"></span></span><span class="ea-wax-seal">' + esc(NOTE.seal) + '</span><span class="ea-postmark"><span>' + esc(tr(NOTE.postmark)) + '</span><span class="ea-postmark-date">' + esc(today()) + "</span></span></span>";
      return d;
    }
    function swap(next, outMs) {
      var old = view; view = next;
      if (old) { old.classList.remove("in"); old.classList.add("out"); setTimeout(function () { old.remove(); pad.appendChild(next); }, outMs); }
      else pad.appendChild(next);
    }
    var txt;
    function paint() { if (txt) { txt.textContent = note(idx).slice(0, typed); } var st = view && view.querySelector(".ea-letter-stamp"); if (st) { st.classList.toggle("is-ready", typed >= note(idx).length); st.classList.toggle("is-pressed", stage === "pressing"); } var cr = view && view.querySelector(".ea-letter-caret"); if (cr) cr.style.display = stage === "typing" && !reduce ? "" : "none"; }
    function mountSheet() { swap(sheet(), stage === "x" ? 0 : 750); txt = null; setTimeout(function () { txt = view && view.querySelector(".t"); paint(); }, 760); }
    /* Bahasa berganti di tengah menulis: lembar yang tampil digambar ulang. */
    document.addEventListener("pfp:lang", function () {
      if (!view || !view.classList.contains("ea-letter-sheet")) return;
      var fresh = sheet();
      view.innerHTML = fresh.innerHTML; txt = view.querySelector(".t");
      if (typed > note(idx).length || reduce) typed = note(idx).length;
      paint();
    });
    if (reduce) { swap(sheet(), 0); txt = view.querySelector(".t"); typed = note(0).length; paint(); view.querySelector(".ea-letter-caret").style.display = "none"; return; }
    mountSheet();
    var waitMs = 0;
    function next() {
      clearTimeout(timer);
      if (!onScreen) { timer = setTimeout(next, 300); return; }
      var L = MOTION.letter, msg = note(idx), delay, step;
      if (stage === "typing" && typed < msg.length) {
        var prev = msg[typed - 1] || ""; delay = L.perCharacter + (/[,.]/.test(prev) ? L.pause : 0);
        step = function () { typed++; paint(); };
      } else if (stage === "typing") { delay = L.beforeSeal; step = function () { stage = "pressing"; paint(); }; }
      else if (stage === "pressing") { delay = L.press; step = function () { stage = "sealing"; swap(envelope(), 750); }; }
      else { delay = L.sealHold; step = function () { idx = (idx + 1) % notes.length; typed = 0; stage = "typing"; swap(sheet(), 900); txt = null; setTimeout(function () { txt = view && view.querySelector(".t"); paint(); }, 920); }; }
      timer = setTimeout(function () { step(); next(); }, delay * 1000);
    }
    setTimeout(next, 900);
  }

  /* ---------- Foto melayang: tiap slot bergantian memudar masuk dan keluar, ukuran mengikuti foto ---------- */
  function startBooks() {
    var slots = Array.prototype.slice.call(root.querySelectorAll(".ea-fl"));
    if (!slots.length) return;
    var n = photos.length, current = slots.map(function (_, k) { return k % n; });
    var every = [4500];
    slots.forEach(function (box, k) {
      var imgs = Array.prototype.slice.call(box.querySelectorAll("img")), timer = 0;
      function load(i) { var im = imgs[i]; if (im && !im.getAttribute("src")) im.src = im.getAttribute("data-src"); }
      function show(i) {
        current[k] = i;
        load(i);
        setTimeout(function () { load((i + 1) % imgs.length); }, 2600);
        imgs.forEach(function (im, j) {
          if (j === i) { im.classList.remove("out"); im.classList.add("on"); }
          else if (im.classList.contains("on")) { im.classList.remove("on"); im.classList.add("out"); setTimeout(function () { im.classList.remove("out"); }, 1300); }
        });
      }
      function nextIndex() {
        var i = current[k];
        for (var step = 1; step <= n; step++) {
          var c = (i + step) % n;
          if (n <= slots.length || current.indexOf(c) < 0) return c;
        }
        return (i + 1) % n;
      }
      function schedule() {
        clearTimeout(timer);
        if (REDUCED.matches || n < 2) return;
        timer = setTimeout(function () { if (onScreen) show(nextIndex()); schedule(); }, every[k % 3] + k * 500);
      }
      show(current[k]); schedule();
    });
  }

  /* ---------- Tombol tema di bilah beranda ---------- */
  var tt = $(".ea-theme");
  if (tt) tt.addEventListener("click", function () { var g = document.getElementById("theme-toggle"); var r = tt.getBoundingClientRect(); window.__themeOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; if (g) g.click(); });
  new MutationObserver(paintDuotone).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  paintDuotone(); setTimeout(paintDuotone, 400);

  /* ---------- Jalankan ---------- */
  if (splashOn && first) runSplash();
  else fontsReady.then(start);
})();
