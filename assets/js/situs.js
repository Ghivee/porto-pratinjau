/* Logo tab browser dibuat dari pengaturan site.icon. Dipakai situs dan halaman admin. */
(function () {
  "use strict";
  var FONTS = {
    "": ["system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif", 800],
    serif: ["Georgia,'Times New Roman',serif", 700],
    mono: ["ui-monospace,Menlo,Consolas,monospace", 700]
  };
  function hex(v, d) { return /^#[0-9a-f]{6}$/i.test(v || "") ? v : d; }
  function initials(name) {
    var w = String(name || "").trim().split(/\s+/).filter(Boolean);
    return ((w[0] || "P").charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : "")).toUpperCase();
  }
  window.pfpInitials = initials;
  window.pfpIconSvg = function (c, name) {
    c = c || {};
    var text = Array.from(String(c.text || "").trim() || initials(name)).slice(0, 3);
    var bg = hex(c.bg, "#1d5bd6"), fg = hex(c.fg, "#ffffff"), f = FONTS[c.font] || FONTS[""];
    var size = [42, 32, 24][text.length - 1] || 32;
    var rx = c.shape === "lingkaran" ? 32 : c.shape === "kotak" ? 0 : 15;
    var box = c.style === "polos" ? "" : c.style === "garis"
      ? '<rect x="3" y="3" width="58" height="58" rx="' + Math.max(0, rx - 3) + '" fill="none" stroke="' + bg + '" stroke-width="6"/>'
      : '<rect width="64" height="64" rx="' + rx + '" fill="' + bg + '"/>';
    var ink = c.style === "polos" || c.style === "garis" ? bg : fg;
    if (c.style === "garis") size = Math.round(size * 0.86);
    var safe = text.join("").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    var dot = hex(c.dot, "");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' + box +
      '<text x="32" y="' + (32 + size * 0.355).toFixed(1) + '" text-anchor="middle" font-family="' + f[0] + '" font-weight="' + f[1] + '" font-size="' + size + '" letter-spacing="-1" fill="' + ink + '">' + safe + "</text>" +
      (dot ? '<circle cx="52" cy="52" r="7" fill="' + dot + '" stroke="#ffffff" stroke-width="2"/>' : "") + "</svg>";
  };
  window.pfpIconUrl = function (svg) { return "data:image/svg+xml," + encodeURIComponent(svg); };
})();

;
/* =========================================================
   Menerapkan pengaturan dari halaman admin (assets/js/overrides.js)
   di atas data bawaan (data.js): tema, font, teks tetap, bagian yang
   tampil, dan seluruh konten. Dimuat sebelum app.js.
   Dengan ?preview=1 yang dibaca adalah draf admin di localStorage.
   ========================================================= */
(function () {
  "use strict";

  var DRAFT_KEY = "portfolio-admin-draft";
  var ov = window.SITE_OVERRIDES || {};
  if (/[?&]preview=1/.test(location.search)) {
    var scrollTo0 = 0, fromName = false;
    try {
      /* Admin mengirim draf lewat nama jendela iframe: tidak bergantung pada localStorage. */
      var m = /^PFP:(\d+):([\s\S]*)$/.exec(window.name || "");
      if (m) { ov = JSON.parse(m[2]); scrollTo0 = Number(m[1]); fromName = true; }
    } catch (e) {}
    if (!fromName) {
      try { var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); if (d) ov = d; } catch (e) {}
    }
    if (window.parent !== window) {
      window.addEventListener("scroll", function () { window.parent.postMessage({ pfpScroll: window.scrollY }, location.origin); }, { passive: true });
      if (scrollTo0) window.addEventListener("load", function () { setTimeout(function () { window.scrollTo(0, scrollTo0); }, 350); });
    }
  }

  function merge(base, extra) {
    if (Array.isArray(extra)) return extra;
    if (extra && typeof extra === "object") {
      var out = base && typeof base === "object" && !Array.isArray(base) ? base : {};
      Object.keys(extra).forEach(function (k) { out[k] = merge(out[k], extra[k]); });
      return out;
    }
    return extra === undefined ? base : extra;
  }

  window.SITE_ACTIVE = ov;
  var P = window.PORTFOLIO = window.PORTFOLIO || {};
  ["site", "categories", "skills", "items"].forEach(function (k) {
    if (ov[k] !== undefined) P[k] = merge(P[k], ov[k]);
  });

  var theme = ov.theme || {};
  var text = ov.text || {};
  var root = document.documentElement;

  /* ---------- Ponsel: mode ringan dan gambar kecil ---------- */
  var LITE = window.pfpLite = window.matchMedia("(max-width: 900px), (hover: none) and (pointer: coarse)").matches;
  if (LITE) root.setAttribute("data-lite", "");
  function variant(src, folder) {
    return String(src || "").replace(/^(\/?assets\/img\/projects\/)([\w-]+)\.jpg$/, "$1" + folder + "/$2.webp");
  }
  window.pfpImg = function (src) { return variant(src, "kecil"); };
  /* Layar lebar: versi sedang; ponsel memakai versi kecil. */
  window.pfpShot = function (src) { return variant(src, LITE ? "kecil" : "sedang"); };
  /* Foto kecil galeri hanya dipakai bila memang turunan fotonya (nama-kecil.webp).
     Setelah foto diganti, foto kecil lama tidak cocok lagi, jadi dipakai foto aslinya. */
  window.pfpThumb = function (m) {
    var stem = function (s) { return String(s || "").replace(/(-kecil)?\.\w+$/, ""); };
    return m.thumb && stem(m.thumb) === stem(m.src) ? m.thumb : m.src;
  };
  /* Foto baru yang belum punya versi kecil memakai file aslinya. */
  document.addEventListener("error", function (e) {
    var im = e.target;
    if (!im || im.tagName !== "IMG" || !/\/projects\/(kecil|sedang)\//.test(im.getAttribute("src") || "")) return;
    e.stopImmediatePropagation();
    im.src = im.getAttribute("src").replace(/\/(kecil|sedang)\//, "/").replace(/\.webp$/, ".jpg");
  }, true);

  window.SITE_I18N = ov.i18n || {};

  /* ---------- Gerak dan bahasa (admin) ---------- */
  var motion = (P.site || {}).gerak || {};
  ["tombol", "bahasa", "tema", "detail", "pindah", "susul", "laju", "diagram"].forEach(function (k) {
    if (/^[a-z]+$/.test(motion[k] || "")) root.setAttribute("data-m-" + k, motion[k]);
  });

  /* ---------- Logo tab dan nama di bilah ponsel ---------- */
  var icon = (P.site || {}).icon || {};
  var brand = document.querySelector(".top-brand span"), who = String((P.site || {}).shortName || (P.site || {}).name || "").trim();
  if (brand && who) brand.textContent = who.split(/\s+/)[0];
  /* Logo tab dipasang setelah halaman selesai dimuat, supaya tidak berebut jaringan. */
  window.addEventListener("load", function () {
    if (window.pfpIconSvg && Object.keys(icon).some(function (k) { return icon[k]; })) {
      var href = icon.image || window.pfpIconUrl(window.pfpIconSvg(icon, (P.site || {}).name));
      Array.prototype.forEach.call(document.querySelectorAll('link[rel="icon"]'), function (l) { l.removeAttribute("type"); l.href = href; });
      var touch = document.querySelector('link[rel="apple-touch-icon"]');
      if (touch && (icon.image || icon.png)) touch.href = icon.image || icon.png;
    }
  });

  /* ---------- Tema bawaan ---------- */
  var stored = null;
  try { stored = localStorage.getItem("theme"); } catch (e) {}
  if (!stored && (theme.mode === "dark" || theme.mode === "light")) root.setAttribute("data-theme", theme.mode);

  /* ---------- Warna, font, radius ---------- */
  function lum(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!m) return 0.5;
    var n = parseInt(m[1], 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function modeCss(mode, accent, bg, extra) {
    var css = "";
    var hex = /^#[0-9a-f]{6}$/i;
    if (hex.test(accent || "")) {
      css += "--ac:" + accent + ";" +
        "--ac-ink:color-mix(in srgb," + accent + " " + (mode === "dark" ? "72%,#fff" : "86%,#000") + ");" +
        "--ac-bg:color-mix(in srgb," + accent + " 13%,transparent);" +
        "--on-ac:" + (lum(accent) > 0.19 ? "#07101f" : "#ffffff") + ";";
    }
    if (hex.test(bg || "")) {
      css += "--bg:" + bg + ";" +
        "--bg-soft:color-mix(in srgb," + bg + " 93%,var(--fg));" +
        "--band:color-mix(in srgb," + bg + " 90%,var(--fg));";
    }
    Object.keys(extra || {}).forEach(function (v) { if (hex.test(extra[v] || "")) css += v + ":" + extra[v] + ";"; });
    /* Bagian bernada "balik" di tema lawannya memakai warna yang sama. */
    var other = mode === "dark" ? "light" : "dark";
    return css ? 'html[data-theme="' + mode + '"],html[data-theme="' + other + '"] [data-tone="balik"]{' + css + "}" : "";
  }
  /* Gaya tema dibuat ulang tiap dipanggil, supaya admin bisa memperbaruinya langsung tanpa memuat ulang. */
  function buildThemeStyle(theme) {
    function extra(m) {
      return { "--fg": theme["fg" + m], "--mut": theme["mut" + m], "--card": theme["card" + m], "--band": theme["band" + m], "--name1": theme["nameA" + m], "--name2": theme["nameB" + m], "--hero-bg": theme["heroBg" + m] };
    }
    var css = modeCss("light", theme.accentLight, theme.bgLight, extra("Light")) + modeCss("dark", theme.accentDark, theme.bgDark, extra("Dark"));
    /* Tiap font dimuat lewat tautan sendiri, supaya satu nama yang salah tidak menggagalkan yang lain. */
    var fonts = {};
    /* Font yang sudah disimpan di situs saat build tidak diminta lagi ke Google.
       Pratinjau admin selalu meminta, karena bobotnya bisa sedang diubah. */
    var meta = /[?&]preview=1/.test(location.search) ? null : document.querySelector('meta[name="pfp-fonts"]');
    var hosted = meta ? meta.content.split(",") : [];
    function font(selector, varName, name, fallback, weights) {
      if (!name) return;
      name = String(name).replace(/["\\;{}]/g, "");
      css += selector + "{" + varName + ':"' + name + '",' + fallback + ";}";
      if (hosted.indexOf(name) < 0) fonts["ov-font-" + varName.replace(/-/g, "")] = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(name).replace(/%20/g, "+") + weights + "&display=swap";
    }
    var sans = "system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif";
    font(":root", "--serif", theme.fontHeading, "Georgia,serif", "");
    font(":root", "--ui", theme.fontBody, sans, theme.fontBodyCustom ? "" : /^(Lato|Ubuntu)$/.test(theme.fontBody || "") ? ":wght@400;700" : ":wght@400;500;600;700");
    font(":root", "--mono", theme.fontMono, "ui-monospace,Menlo,Consolas,monospace", "");
    font(".ea-hero,.h2", "--ea-display", theme.fontName, sans, theme.nameWeight && theme.nameWeight !== 400 ? ":wght@" + Number(theme.nameWeight) : "");
    if (theme.nameWeight) css += ":root{--name-weight:" + Number(theme.nameWeight) + ";}";
    function num(v, lo, hi) { return typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null; }
    [["scaleHead", "--z-head", 0.6, 1.4, 1.1], ["scaleBody", "--z-body", 0.85, 1.35], ["scaleTitle", "--z-title", 0.7, 1.35, 1.1], ["scaleHero", "--z-hero", 0.85, 1.2], ["scaleNav", "--z-nav", 0.9, 1.2], ["scaleName", "--z-name", 0.5, 1]].forEach(function (s) {
      var v = num(theme[s[0]], s[2] * 100, s[3] * 100);
      if (v === null) return;
      css += ":root{" + s[1] + ":" + v / 100 + ";" + (s[4] ? s[1] + "-m:" + Math.min(v / 100, s[4]) + ";" : "") + "}";
    });
    var lh = num(theme.leading, 130, 210), ls = num(theme.tracking, -6, 12);
    if (lh === null) root.removeAttribute("data-lh"); else { root.setAttribute("data-lh", ""); css += ":root{--lh:" + lh / 100 + ";}"; }
    if (ls === null) root.removeAttribute("data-ls"); else { root.setAttribute("data-ls", ""); css += ":root{--ls:" + ls / 100 + "em;}"; }
    if (theme.heroBgLight || theme.heroBgDark) root.setAttribute("data-hero-bg", ""); else root.removeAttribute("data-hero-bg");
    if (typeof theme.radius === "number") {
      var r = Math.max(0, Math.min(24, theme.radius));
      css += ":root{--radius:" + r + "px;--radius-lg:" + Math.round(r * 1.25) + "px;--radius-sm:" + Math.round(r / 2) + "px;--radius-pill:" + r + "px;}";
    }
    Array.prototype.forEach.call(document.querySelectorAll('link[id^="ov-font"]'), function (l) { if (!fonts[l.id]) l.remove(); });
    Object.keys(fonts).forEach(function (id) {
      var link = document.getElementById(id);
      if (!link) { link = document.createElement("link"); link.id = id; link.rel = "stylesheet"; document.head.appendChild(link); }
      if (link.getAttribute("href") !== fonts[id]) link.setAttribute("href", fonts[id]);
    });
    var st = document.getElementById("ov-style");
    if (css) {
      if (!st) { st = document.createElement("style"); st.id = "ov-style"; document.head.appendChild(st); }
      st.textContent = css;
    } else if (st) st.remove();
  }
  buildThemeStyle(theme);

  /* ---------- Layout dan nada latar tiap bagian ---------- */
  var LAYOUTS = ["unggulan", "projek", "etalase", "galeri", "pengalaman", "keahlian", "kontak", "judul", "batas", "lebar", "jarak"];
  var TONES = ["profil", "unggulan", "etalase", "projek", "galeri", "keahlian", "kontak"];
  function applyLook(look) {
    LAYOUTS.forEach(function (k) {
      if (look[k]) root.setAttribute("data-l-" + k, look[k]); else root.removeAttribute("data-l-" + k);
    });
    TONES.forEach(function (k) {
      var el = document.getElementById(k);
      if (!el) return;
      if (look["tone_" + k]) el.setAttribute("data-tone", look["tone_" + k]); else el.removeAttribute("data-tone");
    });
  }
  applyLook(ov.look || {});

  /* Pratinjau admin: layout, warna, font, bentuk, dan label teks berubah seketika lewat pesan, tanpa memuat ulang halaman. */
  function applyTexts(text) {
    ["profil", "unggulan", "projek", "galeri", "keahlian", "kontak"].forEach(function (k) {
      var v = text["nav_" + k];
      if (v) Array.prototype.forEach.call(document.querySelectorAll('[data-s="' + k + '"]'), function (a) { a.textContent = v; });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (el) {
      var v = text[el.getAttribute("data-t")];
      if (v) el.textContent = v;
    });
  }
  /* Tombol "Coba" di admin memainkan gerak di pratinjau. */
  var trying = [];
  function tryMotion(kind) {
    trying.forEach(clearTimeout); trying = [];
    var press = function (sel) { var el = document.querySelector(sel); if (el) el.click(); };
    var later = function (ms, fn) { trying.push(setTimeout(fn, ms)); };
    if (kind === "bahasa") { press(".lang-btn"); later(2200, function () { press(".lang-btn"); }); }
    else if (kind === "tema") { press("#theme-toggle"); later(1700, function () { press("#theme-toggle"); }); }
    else if (kind === "detail" && window.openProject) {
      var first = ((window.PORTFOLIO || {}).items || [])[0];
      if (!first) return;
      press("#bk");
      later(200, function () { window.openProject(first.id); });
      later(1700, function () { press("#nt"); });
      later(3100, function () { press("#pr"); });
      later(4400, function () { press("#bk"); });
    }
  }
  if (/[?&]preview=1/.test(location.search) && window.parent !== window) {
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin) return;
      var d = e.data;
      if (d && typeof d.pfpGoto === "string") {
        var target = document.getElementById(d.pfpGoto);
        if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 60, behavior: "instant" });
        return;
      }
      if (d && typeof d.pfpTry === "string") { tryMotion(d.pfpTry); return; }
      if (!d || !d.pfpLive) return;
      var t = d.pfpLive.theme || {};
      buildThemeStyle(t);
      var mode = t.mode;
      if (mode === "dark" || mode === "light") { root.setAttribute("data-theme", mode); }
      applyTexts(d.pfpLive.text || {});
      applyLook(d.pfpLive.look || {});
      /* Karusel, etalase, dan galeri menghitung ulang ukurannya */
      window.dispatchEvent(new Event("resize"));
    });
  }

  /* ---------- Teks tetap, bagian, nama di judul ---------- */
  function ready(fn) { if (document.readyState === "complete") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    ["profil", "unggulan", "projek", "galeri", "keahlian", "kontak"].forEach(function (k) {
      var v = text["nav_" + k];
      if (v) Array.prototype.forEach.call(document.querySelectorAll('[data-s="' + k + '"]'), function (a) { a.textContent = v; });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (el) {
      var v = text[el.getAttribute("data-t")];
      if (v) el.textContent = v;
    });
    var px = text.px_h;
    var pxEl = document.querySelector(".px-h");
    if (px && pxEl) {
      var words = px.split(" "), last = words.pop();
      pxEl.innerHTML = "";
      pxEl.appendChild(document.createTextNode(words.join(" ") + " "));
      var em = document.createElement("em"); em.textContent = last; pxEl.appendChild(em);
    }

    var hide = ov.sections || {};
    ["unggulan", "etalase", "projek", "galeri", "keahlian"].forEach(function (k) {
      if (hide[k] === false) {
        var sec = document.getElementById(k);
        if (sec) sec.setAttribute("data-hidden", "");
        Array.prototype.forEach.call(document.querySelectorAll('[data-s="' + k + '"]'), function (a) { a.setAttribute("data-hidden", ""); });
      }
    });

    var mt = ov.meta || {};
    function setMeta(sel, v) { var el = document.querySelector(sel); if (el && v) el.setAttribute("content", v); }
    if (mt.title) document.title = mt.title;
    setMeta('meta[name="description"]', mt.description);
    setMeta('meta[property="og:title"]', mt.ogTitle || mt.title);
    setMeta('meta[property="og:description"]', mt.ogDescription || mt.description);

    var name = ((P.site || {}).name || "").trim();
    var h1 = document.getElementById("hero-title");
    if (h1 && name) {
      var w = name.split(/\s+/), lastW = w.pop(), first = w.join(" ");
      var lines = h1.querySelectorAll(".ln > span");
      h1.setAttribute("aria-label", name);
      if (lines.length === 2) {
        if (first) { lines[0].textContent = first; lines[1].firstChild.nodeValue = lastW; }
        else { lines[0].textContent = lastW; lines[1].firstChild.nodeValue = ""; }
      }
    }
  });
})();

;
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
    sc.src = "assets/js/kamus-en.js?v=73de2d0243";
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

;
/* =========================================================
   Alamat tanpa tanda #: /projek, /galeri, /projek/nama-projek.
   Berlaku di situs yang tayang (build memasang <base href="/"> dan Vercel
   mengarahkan semua jalur ini ke index.html). Dibuka dari komputer tanpa
   build, atau di pratinjau admin, alamat tidak diubah.
   ========================================================= */
(function () {
  "use strict";

  var SECTIONS = ["profil", "unggulan", "etalase", "projek", "galeri", "keahlian", "kontak"];
  var clean = !!document.querySelector("base") && !/[?&]preview=1/.test(location.search);
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function query() { return location.search; }
  function pathSection() {
    var s = location.pathname.replace(/^\/+|\/+$/g, "");
    return SECTIONS.indexOf(s) >= 0 ? s : "";
  }
  /* Tautan lama (#projek, #/projek/x) tetap dikenali. */
  function hashSection() {
    var s = location.hash.slice(1);
    return SECTIONS.indexOf(s) >= 0 ? s : "";
  }
  function detailId() {
    var m = /^#\/projek\/(.+)$/.exec(location.hash) || (clean && /^\/projek\/([^/]+)\/?$/.exec(location.pathname));
    return m ? decodeURIComponent(m[1]) : "";
  }
  function sectionUrl(id) { return (id && id !== "atas" ? "/" + id : "/") + query(); }

  function scrollToId(id, instant) {
    var el = document.getElementById(id);
    if (!el) return;
    var top = id === "atas" ? 0 : el.getBoundingClientRect().top + window.scrollY - (window.innerWidth <= 760 ? 58 : 60);
    window.scrollTo({ top: Math.max(0, top), behavior: instant || calm ? "instant" : "smooth" });
  }

  /* Selama menggulir ke tujuan, alamat tidak diganti oleh bagian yang dilewati. */
  var quietUntil = 0;
  window.pfpRoute = {
    detailId: detailId,
    detailUrl: function (id) { return clean ? "/projek/" + encodeURIComponent(id) + query() : "#/projek/" + id; },
    listUrl: function () { return clean ? sectionUrl("projek") : location.pathname + location.search + "#projek"; },
    spy: function (id) {
      if (!clean || !id || detailId() || Date.now() < quietUntil) return;
      var next = sectionUrl(id);
      if (location.pathname + location.search !== next || location.hash) history.replaceState(history.state, "", next);
    }
  };

  /* Tautan ditulis ulang supaya alamat yang terlihat dan yang disalin juga bersih. */
  function target(a) {
    var h = a.getAttribute("href") || "";
    if (a.dataset.sec) return a.dataset.sec;
    var id = h.charAt(0) === "#" ? h.slice(1) : "";
    return id === "atas" || id === "main" || SECTIONS.indexOf(id) >= 0 ? id : "";
  }
  function rewrite() {
    if (!clean) return;
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
      var id = target(a);
      if (!id || id === "main") return;
      a.dataset.sec = id;
      a.setAttribute("href", sectionUrl(id));
    });
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var id = target(a);
    if (!id) return;
    /* #email dan tautan lain yang bukan bagian dibiarkan. */
    e.preventDefault();
    if (id === "main") { var main = document.getElementById("main"); if (main) { main.focus({ preventScroll: true }); main.scrollIntoView(); } return; }
    quietUntil = Date.now() + 1200;
    if (clean) { if (location.pathname + location.search !== sectionUrl(id)) history.pushState(null, "", sectionUrl(id)); }
    scrollToId(id);
  });
  window.addEventListener("popstate", function () {
    if (!clean || detailId()) return;
    var id = pathSection() || "atas";
    quietUntil = Date.now() + 800;
    scrollToId(id, true);
  });

  /* Membuka /galeri langsung: gulir ke sana, ulangi saat tata letak selesai bergeser. */
  var wanted = hashSection() || (clean ? pathSection() : "");
  function start() {
    rewrite();
    if (!wanted) return;
    quietUntil = Date.now() + 2200;
    if (clean) history.replaceState(null, "", sectionUrl(wanted));
    var touched = false;
    ["wheel", "touchstart", "keydown"].forEach(function (t) { window.addEventListener(t, function () { touched = true; }, { once: true, passive: true }); });
    [0, 350, 1200].forEach(function (ms) { setTimeout(function () { if (!touched) scrollToId(wanted, true); }, ms); });
  }
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);
  document.addEventListener("DOMContentLoaded", rewrite);
  document.addEventListener("pfp:lang", rewrite);
})();

;
/* =========================================================
   DATA DIAGRAM PER PROJEK
   Kunci = id projek di data.js. Isinya diringkas dari deskripsi
   projek dan repositorinya, tanpa fitur tambahan.

   activity:
     lanes  = jalur (siapa atau komponen apa yang mengerjakan)
     steps  = urutan langkah, tiap langkah satu baris:
       { l: nomor jalur, t: "teks" }                     langkah biasa
       { l, t, go: nomor | "E" }                         lompat, bukan ke langkah berikutnya
       { l, q: "pertanyaan", y: "Ya", n: "Tidak", to }   keputusan; "Ya" lanjut ke langkah
                                                        berikutnya, "Tidak" ke langkah nomor `to`
                                                        (atau "E" untuk selesai)
   usecase:
     system = nama batas sistem
     actors = [{ n: nama, c: [nomor use case], r: true bila di sisi kanan (sistem luar) }]
     cases  = daftar use case
     rel    = [[dari, ke, "include" | "extend"]]
   ========================================================= */
window.FLOWS = {
  "antikobongan": {
    activity: {
      lanes: ["Node ESP32", "Logger Python", "Supabase", "Dasbor web"],
      steps: [
        { l: 0, t: "Baca suhu, kelembapan, gas dan asap, tekanan, kelembapan tanah" },
        { l: 0, t: "Kirim JSON lewat MQTT" },
        { l: 1, t: "Terima dan periksa pembacaan" },
        { l: 2, t: "Simpan pembacaan" },
        { l: 1, q: "Perlu peringatan?", y: "Ya", n: "Tidak", to: 6 },
        { l: 1, t: "Kirim peringatan ke Telegram" },
        { l: 3, t: "Ambil data lewat API serverless" },
        { l: 3, t: "Tampilkan indeks risiko, tren, peta node, log" },
        { l: 3, q: "Node masih mengirim?", y: "Ya", n: "Tidak", to: 10 },
        { l: 3, t: "Tampilkan pembacaan terkini", go: "E" },
        { l: 3, t: "Tandai offline (last-will MQTT) dan tulis berapa lama lalu" }
      ]
    },
    usecase: {
      system: "Sistem AntiKobongan",
      actors: [
        { n: "Pengguna dasbor", c: [0, 1, 2, 3, 4, 5] },
        { n: "Node ESP32", c: [6, 4], r: true }
      ],
      cases: [
        "Melihat indeks risiko kebakaran",
        "Melihat tren sensor",
        "Melihat peta node",
        "Membaca log peringatan",
        "Memantau status online atau offline node",
        "Menerima peringatan di Telegram",
        "Mengirim pembacaan sensor"
      ]
    }
  },

  "rumisync": {
    activity: {
      lanes: ["Perangkat ESP32", "Layanan Node.js", "Supabase", "Dasbor React"],
      steps: [
        { l: 0, t: "Baca suhu tubuh, suara kunyah, tag BLE" },
        { l: 0, t: "Publikasikan lewat MQTT" },
        { l: 1, t: "Terima aliran MQTT" },
        { l: 2, t: "Simpan data" },
        { l: 3, t: "Baca data per hewan" },
        { l: 3, t: "Tampilkan skor kesehatan gabungan (GHSI)" },
        { l: 3, q: "Sinyal BLE (RSSI) melemah?", y: "Ya", n: "Tidak", to: "E" },
        { l: 3, t: "Tandai koneksi melemah di kontrol sistem" }
      ]
    },
    usecase: {
      system: "Sistem Rumisync",
      actors: [
        { n: "Peternak", c: [0, 1, 2, 3, 4, 5] },
        { n: "Dokter hewan", c: [0, 1] },
        { n: "Perangkat ESP32", c: [6], r: true }
      ],
      cases: [
        "Melihat pembacaan langsung per hewan",
        "Melihat skor kesehatan (GHSI)",
        "Memformulasi pakan dengan baseline metana",
        "Memakai pengoptimal pakan berbasis AI",
        "Mengatur kamera, pemindai, dan segmen rel",
        "Memantau RSSI dan log sistem",
        "Mengirim data sensor"
      ],
      rel: [[3, 2, "extend"]]
    }
  },

  "gent-vision": {
    activity: {
      lanes: ["Pengguna", "Aplikasi (browser)"],
      steps: [
        { l: 0, t: "Pilih mode retail atau konsumen" },
        { l: 0, t: "Sejajarkan stiker di bingkai stensil, ambil foto" },
        { l: 1, t: "Rata-rata 10 frame, kalibrasi Von Kries" },
        { l: 1, t: "Ubah sRGB ke RGB linear, XYZ, lalu CIE Lab" },
        { l: 1, t: "Perkirakan pH dan TVB-N dari spektrum kurkumin-DES" },
        { l: 1, t: "Tampilkan hasil dan saran penyimpanan (FEFO)" },
        { l: 1, t: "Simpan riwayat di localStorage" },
        { l: 0, q: "Perlu laporan?", y: "Ya", n: "Tidak", to: "E" },
        { l: 1, t: "Buat laporan PDF berisi foto dan pembacaan" }
      ]
    },
    usecase: {
      system: "Sistem GENT-Vision",
      actors: [
        { n: "Pekerja toko", c: [0, 1, 2, 3, 4] },
        { n: "Pembeli", c: [0, 1, 2, 3, 4] }
      ],
      cases: [
        "Memindai stiker indikator",
        "Melihat pH dan TVB-N",
        "Menerima saran penyimpanan FEFO",
        "Melihat riwayat pemindaian",
        "Mengunduh laporan PDF"
      ]
    }
  },

  "salmosens": {
    activity: {
      lanes: ["Perangkat sensor", "API Next.js", "Basis data", "Dasbor web"],
      steps: [
        { l: 0, t: "Uji sampel (ayam, telur, susu mentah, daging sapi)" },
        { l: 0, t: "Kirim CFU, hasil, GPS, baterai, varian ke /api/tests" },
        { l: 1, t: "Terima catatan uji" },
        { l: 2, t: "Simpan catatan (Prisma)" },
        { l: 1, q: "Hasil positif?", y: "Ya", n: "Tidak", to: 6 },
        { l: 1, t: "Tampilkan di /api/alerts" },
        { l: 3, t: "Tampilkan data sesuai peran (GOVERNMENT, PRO, HOME)" },
        { l: 3, t: "Tampilkan peta sebaran dan angka gabungan" },
        { l: 3, t: "Buat laporan lewat /api/report" }
      ]
    },
    usecase: {
      system: "Sistem Salmosens",
      actors: [
        { n: "Regulator (GOVERNMENT)", c: [1, 2, 3, 4, 5] },
        { n: "Penguji profesional (PRO)", c: [1, 2, 3, 5] },
        { n: "Rumah tangga (HOME)", c: [1, 2] },
        { n: "Perangkat sensor", c: [0], r: true }
      ],
      cases: [
        "Mengirim hasil uji sampel",
        "Melihat catatan uji sesuai peran",
        "Melihat sebaran kontaminasi di peta",
        "Melihat peringatan hasil positif",
        "Melihat gambaran dari banyak penguji",
        "Membuat laporan"
      ]
    }
  },

  "saratrasaaa": {
    activity: {
      lanes: ["Relawan", "Aplikasi web", "YoBasePay", "Admin"],
      steps: [
        { l: 0, t: "Isi pendaftaran, verifikasi OTP" },
        { l: 1, t: "Simpan pendaftaran" },
        { l: 0, q: "Bayar otomatis?", y: "Ya", n: "Unggah bukti", to: 4 },
        { l: 2, t: "Kirim webhook (shared secret, allowlist IP)", go: 5 },
        { l: 3, t: "Konfirmasi bukti bayar" },
        { l: 1, t: "Tandai pembayaran lunas" },
        { l: 1, t: "Kirim notifikasi WhatsApp (Fonnte)" },
        { l: 0, t: "Unggah swafoto saat hari acara" },
        { l: 1, t: "Catat check-in" }
      ]
    },
    usecase: {
      system: "Sistem SaratRasaaa Web",
      actors: [
        { n: "Relawan", c: [0, 1, 2, 3, 4] },
        { n: "Admin panitia", c: [5, 6, 7, 8] },
        { n: "YoBasePay", c: [6], r: true },
        { n: "WhatsApp (Fonnte)", c: [7], r: true }
      ],
      cases: [
        "Mendaftar dengan OTP",
        "Memeriksa status pendaftaran",
        "Membayar (bukti atau otomatis)",
        "Check-in dengan swafoto",
        "Melihat papan peringkat dan galeri",
        "Mengelola acara dan pendaftar",
        "Mengonfirmasi pembayaran",
        "Menyiarkan pesan WhatsApp",
        "Mengelola keuangan dan testimoni"
      ]
    }
  },

  "tofu-heal": {
    activity: {
      lanes: ["Pengguna", "Aplikasi (browser)"],
      steps: [
        { l: 0, t: "Potret sensor di atas luka lewat stensil kamera" },
        { l: 1, t: "Tampilkan metrik kalibrasi RGB" },
        { l: 1, t: "Koreksi warna ke iluminan D65" },
        { l: 1, t: "Buang piksel silau dan bayangan" },
        { l: 1, t: "Hitung hue" },
        { l: 1, q: "Warna terlalu pudar?", y: "Ya", n: "Tidak", to: 7 },
        { l: 1, t: "Tampilkan galat, bukan angka", go: "E" },
        { l: 1, t: "Petakan hue ke pH 4 sampai 10" },
        { l: 1, t: "Beri label dan tingkat keyakinan" },
        { l: 1, t: "Simpan di localStorage, tampilkan tren" }
      ]
    },
    usecase: {
      system: "Sistem Tofu-Heal",
      actors: [{ n: "Pengguna", c: [0, 1, 2, 3, 4] }],
      cases: [
        "Memotret sensor dengan panduan stensil",
        "Melihat metrik kalibrasi",
        "Melihat pH, label, dan keyakinan",
        "Melihat riwayat dan tren",
        "Menghapus riwayat analisis"
      ],
      rel: [[2, 0, "include"]]
    }
  },

  "bilova": {
    activity: {
      lanes: ["Pasien", "Aplikasi React", "Supabase", "Admin"],
      steps: [
        { l: 0, t: "Daftar atau masuk (Supabase Auth)" },
        { l: 1, t: "Baca kolom role di tabel profiles" },
        { l: 1, q: "Role admin?", y: "Ya", n: "Pasien", to: 4 },
        { l: 3, t: "Buka dasbor admin", go: 9 },
        { l: 0, t: "Buka beranda dan jadwal obat" },
        { l: 0, t: "Ketuk konfirmasi dosis" },
        { l: 2, t: "Catat di compliance_logs, kurangi stok" },
        { l: 0, t: "Catat gejala" },
        { l: 2, t: "Simpan di symptom_logs" },
        { l: 3, t: "Lihat riwayat kepatuhan dan lini masa gejala" }
      ]
    },
    usecase: {
      system: "Sistem Bilova",
      actors: [
        { n: "Pasien", c: [0, 1, 2, 3, 4] },
        { n: "Dokter atau apoteker (admin)", c: [0, 5, 6, 7] }
      ],
      cases: [
        "Masuk dan reset kata sandi",
        "Melihat jadwal obat",
        "Mengonfirmasi dosis",
        "Mencatat gejala",
        "Membaca artikel dan kuis edukasi",
        "Melihat data pasien dan riwayat kepatuhan",
        "Melihat lini masa gejala",
        "Mengelola artikel dan kuis"
      ]
    }
  },

  "pantau-tokder": {
    activity: {
      lanes: ["Pengguna", "Sistem", "Platform sosial"],
      steps: [
        { l: 0, t: "Masuk ke aplikasi" },
        { l: 1, q: "Pemilik?", y: "Ya", n: "Staf", to: 3 },
        { l: 1, t: "Tampilkan pendapatan, pengaturan, analitik channel", go: 4 },
        { l: 1, t: "Tampilkan dasbor harian dan data milik sendiri" },
        { l: 0, t: "Unggah file untuk diposting" },
        { l: 1, t: "Simpan file sekali di Vercel Blob, buat draf" },
        { l: 0, t: "Terbitkan secara eksplisit" },
        { l: 2, t: "Tayang di TikTok, Instagram, Facebook, YouTube" }
      ]
    },
    usecase: {
      system: "Sistem Pantau Tokder",
      actors: [
        { n: "Pemilik", c: [0, 1, 2, 3, 4, 5] },
        { n: "Staf", c: [6, 7, 8, 5] },
        { n: "Platform sosial", c: [5], r: true }
      ],
      cases: [
        "Melihat analitik beberapa channel YouTube",
        "Melihat saran konten",
        "Melihat pendapatan dan pengaturan",
        "Mengelola penggajian",
        "Melacak tautan keluar dan impor CSV",
        "Memposting ke banyak platform",
        "Absen (IP Wi-Fi dan GPS)",
        "Melihat dasbor harian dan kinerja sendiri",
        "Mengajukan cuti dan klaim"
      ]
    }
  },

  "kopi-kenteng": {
    activity: {
      lanes: ["Admin", "Situs Next.js", "Pengunjung", "Groq (LLM)"],
      steps: [
        { l: 0, t: "Masuk ke area admin (JWT)" },
        { l: 0, t: "Ubah produk, promo, testimoni, atau pengaturan" },
        { l: 1, t: "Simpan ke Postgres lewat Prisma" },
        { l: 2, t: "Buka beranda, blog, atau FAQ" },
        { l: 1, t: "Tampilkan konten terbaru" },
        { l: 2, t: "Tanya menu, jam buka, atau lokasi di chat" },
        { l: 1, t: "Teruskan ke /api/chat (Vercel AI SDK)" },
        { l: 3, t: "Susun jawaban" },
        { l: 1, t: "Tampilkan jawaban di chat" }
      ]
    },
    usecase: {
      system: "Sistem Kopi Kenteng",
      actors: [
        { n: "Pengunjung", c: [0, 1, 2] },
        { n: "Admin", c: [3, 4, 5] },
        { n: "Groq (LLM)", c: [2], r: true }
      ],
      cases: [
        "Melihat produk dan promo",
        "Membaca blog dan FAQ",
        "Bertanya lewat chat",
        "Masuk ke area admin",
        "Mengelola produk, promo, testimoni",
        "Mengubah pengaturan situs"
      ]
    }
  },

  "bbb-id": {
    activity: {
      lanes: ["Penjual", "Pembeli", "Situs dan fungsi serverless", "YoBasePay"],
      steps: [
        { l: 0, t: "Daftar dan isi profil (kampus, telepon, tahun masuk)" },
        { l: 0, t: "Pasang barang lewat formulir" },
        { l: 1, t: "Jelajah dan buka detail produk" },
        { l: 1, t: "Pesan barang" },
        { l: 2, t: "Buat pesanan dan pembayaran" },
        { l: 3, t: "Kirim callback pembayaran" },
        { l: 2, q: "Tanda tangan HMAC valid?", y: "Ya", n: "Tidak", to: 8 },
        { l: 2, t: "Tandai pesanan lunas", go: "E" },
        { l: 2, t: "Tolak callback" }
      ]
    },
    usecase: {
      system: "Sistem BBB.id",
      actors: [
        { n: "Penjual", c: [0, 1, 4] },
        { n: "Pembeli", c: [0, 2, 3, 4] },
        { n: "YoBasePay", c: [5], r: true }
      ],
      cases: [
        "Daftar, masuk, reset kata sandi",
        "Memasang barang",
        "Menjelajah dan melihat detail produk",
        "Memesan dan membayar",
        "Melihat barang dan pesanan sendiri",
        "Mengonfirmasi pembayaran lewat callback"
      ],
      rel: [[3, 5, "include"]]
    }
  },

  "zoonocheck": {
    activity: {
      lanes: ["Pengunjung", "Situs PWA"],
      steps: [
        { l: 0, t: "Buka situs" },
        { l: 1, t: "Service worker menyimpan halaman untuk offline" },
        { l: 0, t: "Baca ensiklopedia zoonosis" },
        { l: 0, t: "Jawab 7 pertanyaan skrining" },
        { l: 1, t: "Simpan jawaban di perangkat, 0 data ke server" },
        { l: 1, t: "Tampilkan takaran paparan di rumah" },
        { l: 0, t: "Ulangi kebiasaan bersih sesuai pengingat" }
      ]
    },
    usecase: {
      system: "Sistem ZoonoCheck",
      actors: [{ n: "Pengunjung", c: [0, 1, 2, 3] }],
      cases: [
        "Membaca ensiklopedia zoonosis",
        "Mengisi skrining risiko (7 pertanyaan)",
        "Melihat pengingat kebiasaan bersih",
        "Memasang sebagai PWA dan membuka offline"
      ]
    }
  },

  "claros": {
    activity: {
      lanes: ["Pengguna", "Aplikasi (browser)"],
      steps: [
        { l: 0, t: "Catat satu keyakinan (Belief Audit)" },
        { l: 0, t: "Telusuri asal dan kekuatan keyakinan" },
        { l: 1, t: "Petakan sumber terhadap tingkat keyakinan (Origin Map)" },
        { l: 0, t: "Berlatih di Critical Gym" },
        { l: 1, t: "Nilai jawaban dengan rutin lokal" },
        { l: 1, t: "Simpan di localStorage" },
        { l: 1, t: "Hitung Clarity Score, tampilkan di dashboard" }
      ]
    },
    usecase: {
      system: "Sistem Claros",
      actors: [{ n: "Pengguna", c: [0, 1, 2, 3, 4] }],
      cases: [
        "Mencatat dan mengaudit keyakinan",
        "Melihat Origin Map",
        "Berlatih steel-manning",
        "Menjalankan simulator bias kognitif",
        "Melihat Clarity Score dan ringkasan"
      ]
    }
  },

  "nutrisea": {
    activity: {
      lanes: ["Orang tua", "Aplikasi pelacak", "Admin"],
      steps: [
        { l: 0, t: "Masuk ke akun orang tua" },
        { l: 0, t: "Isi data balita" },
        { l: 1, t: "Simpan ke Supabase" },
        { l: 0, t: "Baca konten edukasi, kerjakan kuis" },
        { l: 2, t: "Kelola data balita, pasien, konten, dan kuis" },
        { l: 2, t: "Pantau kepatuhan" }
      ]
    },
    usecase: {
      system: "Sistem NutriSea",
      actors: [
        { n: "Calon pelanggan, mitra, juri", c: [0] },
        { n: "Orang tua", c: [1, 2, 3] },
        { n: "Admin", c: [4, 5, 6] }
      ],
      cases: [
        "Membaca gagasan produk di landing page",
        "Mengisi data balita",
        "Membaca konten edukasi",
        "Mengerjakan kuis",
        "Mengelola data balita dan pasien",
        "Mengelola konten edukasi dan kuis",
        "Memantau kepatuhan"
      ]
    }
  },

  "kidzy-daily": {
    activity: {
      lanes: ["Pengunjung", "Situs (browser)"],
      steps: [
        { l: 0, t: "Ikuti cerita: beri makan Kidzy, pelajari ginjal" },
        { l: 0, t: "Check-in: pilih minuman, makanan, item apotek" },
        { l: 1, t: "Susun Kidney Receipt" },
        { l: 0, t: "Lacak empat kebiasaan" },
        { l: 1, t: "Tulis entri ke IndexedDB, cermin ke localStorage, rantai hash SHA-256" },
        { l: 1, q: "Rantai hash utuh saat dimuat?", y: "Ya", n: "Putus", to: 7 },
        { l: 1, t: "Tampilkan riwayat 30 hari dan Streak Card PNG", go: "E" },
        { l: 1, t: "Tandai data diubah di luar aplikasi" }
      ]
    },
    usecase: {
      system: "Sistem Kidzy Daily",
      actors: [{ n: "Pengunjung", c: [0, 1, 2, 3, 4, 5, 6] }],
      cases: [
        "Mengikuti cerita dan memberi makan Kidzy",
        "Check-in dan menerima Kidney Receipt",
        "Melacak empat kebiasaan",
        "Melihat riwayat 30 hari dan check-up",
        "Mengunduh Streak Card PNG",
        "Mencadangkan dan memulihkan data",
        "Membaca sumber bernomor dan beralih bahasa"
      ]
    }
  },

  "ngisingers": {
    activity: {
      lanes: ["Pengguna","Aplikasi web","Supabase"],
      steps: [
        { l: 0, t: "Daftar atau masuk dengan verifikasi Turnstile" },
        { l: 0, t: "Mulai mencatat di toilet terdaftar" },
        { l: 1, t: "Periksa jarak dan akurasi GPS" },
        { l: 1, q: "Lokasi valid?", y: "Ya", n: "Tidak", to: 7 },
        { l: 1, t: "Simpan catatan dan antrekan sinkronisasi" },
        { l: 2, t: "Validasi ulang dan hitung XP di server" },
        { l: 1, t: "Perbarui statistik, streak, dan klasemen", go: "E" },
        { l: 1, t: "Tampilkan toilet terdekat di peta" }
      ]
    },
    usecase: {
      system: "Sistem Ngisingers",
      actors: [
        { n: "Pengguna", c: [0, 1, 2, 3, 4, 5] },
        { n: "Supabase", c: [5], r: true }
      ],
      cases: [
        "Mencatat waktu, durasi, dan skala Bristol",
        "Melihat statistik dan mengunduh laporan PDF",
        "Mencari toilet terdekat di peta",
        "Menilai dan mengulas toilet",
        "Mengikuti klan, duel, dan klasemen",
        "Menyinkronkan data antarperangkat"
      ]
    }
  },

  "banding-in": {
    activity: {
      lanes: ["Penjual", "Pembeli", "Aplikasi (Firebase)"],
      steps: [
        { l: 0, t: "Pasang barang dengan harga dan foto" },
        { l: 2, t: "Unggah foto ke Storage, simpan data ke Firestore" },
        { l: 1, t: "Jelajah dan saring barang" },
        { l: 1, t: "Bandingkan harga dengan barang sejenis" },
        { l: 1, t: "Chat dengan penjual" },
        { l: 2, t: "Simpan riwayat chat" }
      ]
    },
    usecase: {
      system: "Sistem Banding.in",
      actors: [
        { n: "Penjual", c: [0, 1, 4] },
        { n: "Pembeli", c: [0, 2, 3, 4] }
      ],
      cases: [
        "Masuk (Firebase Auth)",
        "Memasang barang",
        "Menjelajah dan menyaring barang",
        "Membandingkan harga",
        "Chat sebelum memutuskan"
      ]
    }
  },

  "before-the-bite": {
    activity: {
      lanes: ["Pengunjung", "Panduan (browser)"],
      steps: [
        { l: 0, t: "Pilih peran" },
        { l: 1, t: "Tampilkan tahap: sebelum, saat, sesudah paparan" },
        { l: 0, t: "Kerjakan langkah komitmen tahap itu" },
        { l: 1, q: "Langkah selesai?", y: "Ya", n: "Belum", to: 2 },
        { l: 0, t: "Jalankan pengatur waktu cuci luka" },
        { l: 0, t: "Jawab pemeriksa mitos dan fakta" },
        { l: 1, t: "Validasi jawaban, lanjut ke tahap berikutnya" }
      ]
    },
    usecase: {
      system: "Sistem Before the Bite",
      actors: [{ n: "Pengunjung", c: [0, 1, 2, 3, 4] }],
      cases: [
        "Memilih peran",
        "Mengikuti tiga tahap pencegahan",
        "Memakai pengatur waktu cuci luka",
        "Memeriksa mitos dan fakta",
        "Melihat kemajuan di bilah navigasi"
      ]
    }
  },

  "kantorai": {
    activity: {
      lanes: ["Pengguna (Bos)", "Kantor Piksel", "Server AI / Telegram"],
      steps: [
        { l: 0, t: "Rekrut agen, atur persona & skill" },
        { l: 0, t: "Kirim brief tugas atau panggil rapat" },
        { l: 1, q: "Mode Live aktif?", y: "Ya", n: "Simulasi", to: 5 },
        { l: 2, t: "Jalankan model AI & stream hasil lewat SSE" },
        { l: 2, t: "Catat token, energi agen, dan kirim notifikasi Telegram" },
        { l: 1, t: "Tampilkan progres di kantor piksel & tunggu persetujuan" }
      ]
    },
    usecase: {
      system: "Sistem KantorAI",
      actors: [
        { n: "Pengguna (Bos)", c: [0, 1, 2, 3] },
        { n: "Agen AI", c: [1, 2, 4] }
      ],
      cases: [
        "Merekrut dan mengatur persona agen",
        "Menugaskan brief riset, tulis, dan review",
        "Mengadakan rapat tim dengan notulen otomatis",
        "Menyetujui atau meminta revisi hasil",
        "Sinkronisasi tugas lewat Telegram & Keychain Mac"
      ]
    }
  },

  "beben-game": {
    activity: {
      lanes: ["Pemain (Anak)", "Game PWA", "Audio & Penyimpanan"],
      steps: [
        { l: 0, t: "Pilih bahasa (ID / EN) dan mini-game" },
        { l: 2, t: "Putar musik synthesizer & narator suara neural" },
        { l: 0, t: "Mainkan level dan kumpulkan bintang" },
        { l: 1, q: "Level selesai?", y: "Ya", n: "Coba lagi", to: 2 },
        { l: 2, t: "Simpan progres & koleksi Pokédex lokal (offline)" }
      ]
    },
    usecase: {
      system: "Petualangan Laut Pokémon",
      actors: [{ n: "Pemain", c: [0, 1, 2, 3, 4] }],
      cases: [
        "Memainkan 19 mini-game edukasi (5 level tiap game)",
        "Mendengarkan narator neural dua bahasa",
        "Menjelajah Pokédex 1.025 Pokémon",
        "Menyimpan bintang & progres tanpa akun",
        "Memasang dan bermain offline sebagai PWA"
      ]
    }
  }
};

;
/* =========================================================
   Penggambar diagram: activity diagram berjalur (swimlane) dan
   use case diagram, dibuat sebagai SVG dari window.FLOWS.
   Warna semua dari variabel tema, jadi ikut terang dan gelap.
   ========================================================= */
(function () {
  "use strict";

  var CW = 6.3;          /* perkiraan lebar satu huruf pada 12.5px */
  var uid = 0;

  function tr(s) { return window.pfpT ? window.pfpT(s) : s; }
  /* Salinan definisi dengan semua teksnya diterjemahkan. */
  function localized(v) {
    if (typeof v === "string") return tr(v);
    if (Array.isArray(v)) return v.map(localized);
    if (v && typeof v === "object") { var o = {}; Object.keys(v).forEach(function (k) { o[k] = localized(v[k]); }); return o; }
    return v;
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function wrap(text, max) {
    var words = String(text).split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) {
      if (!cur) { cur = w; return; }
      if ((cur + " " + w).length <= max) cur += " " + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function textBlock(cx, cy, lines, cls, lh) {
    lh = lh || 15;
    var y0 = cy - ((lines.length - 1) * lh) / 2;
    return '<text class="' + cls + '" x="' + cx + '" y="' + y0 + '" text-anchor="middle" dominant-baseline="central">' +
      lines.map(function (ln, i) { return '<tspan x="' + cx + '" dy="' + (i ? lh : 0) + '">' + esc(ln) + "</tspan>"; }).join("") +
      "</text>";
  }

  /* ---------- Activity diagram ---------- */
  function activity(def, title) {
    var lanes = def.lanes, steps = def.steps;
    var LW = lanes.length <= 2 ? 270 : lanes.length === 3 ? 235 : 185;
    var NW = LW - 34;
    var maxA = Math.floor((NW - 20) / CW);
    var maxD = 15;
    var HEAD = 42, GAP = 34, PAD = 18;

    var jumps = 0;
    steps.forEach(function (s) { if (s.q != null || s.go != null) jumps += 1; });
    var gutter = jumps ? 26 + jumps * 14 : 12;
    var W = LW * lanes.length + gutter;

    var nodes = [];
    var y = HEAD + PAD;
    var first = { type: "start", cx: steps[0].l * LW + LW / 2, r: 9 };
    first.top = y; first.bottom = y + 18; first.cy = y + 9;
    nodes.push(first);
    y = first.bottom + GAP;

    steps.forEach(function (s) {
      var n = { l: s.l, cx: s.l * LW + LW / 2, s: s };
      if (s.q != null) {
        n.type = "dec"; n.lines = wrap(s.q, maxD);
        n.w = NW + 14; n.h = Math.max(62, 26 + n.lines.length * 15);
      } else {
        n.type = "act"; n.lines = wrap(s.t, maxA);
        n.w = NW; n.h = Math.max(40, 18 + n.lines.length * 15);
      }
      n.top = y; n.bottom = y + n.h; n.cy = y + n.h / 2;
      nodes.push(n);
      y = n.bottom + GAP;
    });

    var last = steps[steps.length - 1];
    var end = { type: "end", cx: last.l * LW + LW / 2, r: 11 };
    end.top = y; end.bottom = y + 22; end.cy = y + 11;
    nodes.push(end);
    var H = end.bottom + PAD;

    var id = "dg" + (++uid);
    var out = [];
    out.push('<svg class="dg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-labelledby="' + id + 't" focusable="false" style="min-width:' + Math.round(W * 0.92) + 'px;max-width:' + Math.round(W * 1.12) + 'px">');
    out.push('<title id="' + id + 't">' + esc(title) + "</title>");
    out.push('<defs><marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z"/></marker></defs>');

    /* jalur */
    lanes.forEach(function (name, i) {
      out.push('<rect class="dg-lane' + (i % 2 ? " alt" : "") + '" x="' + i * LW + '" y="0" width="' + LW + '" height="' + H + '"/>');
      out.push('<rect class="dg-lh" x="' + i * LW + '" y="0" width="' + LW + '" height="' + HEAD + '"/>');
      out.push(textBlock(i * LW + LW / 2, HEAD / 2, wrap(name, Math.floor((LW - 16) / 7)), "dg-lt", 14));
    });
    out.push('<rect class="dg-frame" x="0.5" y="0.5" width="' + (LW * lanes.length - 1) + '" height="' + (H - 1) + '"/>');

    /* garis penghubung */
    var g = 0;
    function arrow(d, cls) { return '<path class="dg-e' + (cls ? " " + cls : "") + '" d="' + d + '" marker-end="url(#' + id + 'a)"/>'; }
    function edge(a, b) {
      if (a.cx === b.cx) return arrow("M" + a.cx + " " + a.bottom + "V" + b.top);
      var mid = Math.round(a.bottom + (b.top - a.bottom) / 2);
      return arrow("M" + a.cx + " " + a.bottom + "V" + mid + "H" + b.cx + "V" + b.top);
    }
    function rightX(n) { return n.type === "act" ? n.cx + n.w / 2 : n.type === "dec" ? n.cx + n.w / 2 : n.cx + n.r; }
    function jump(a, b, label) {
      var gx = LW * lanes.length + 18 + g * 14; g += 1;
      var d = "M" + rightX(a) + " " + a.cy + "H" + gx + "V" + b.cy + "H" + (rightX(b) + 1);
      var s = arrow(d, "dash");
      if (label) s += '<text class="dg-yn" x="' + (rightX(a) + 6) + '" y="' + (a.cy - 6) + '">' + esc(label) + "</text>";
      return s;
    }

    nodes.forEach(function (n, i) {
      if (n.type === "end") return;
      var next = nodes[i + 1];
      if (n.type === "start") { out.push(edge(n, next)); return; }
      var s = n.s;
      if (s.q != null) {
        out.push(edge(n, next));
        out.push('<text class="dg-yn" x="' + (n.cx + 8) + '" y="' + (n.bottom + 14) + '">' + esc(s.y || tr("Ya")) + "</text>");
        var tgt = s.to === "E" ? end : nodes[s.to + 1];
        out.push(jump(n, tgt, s.n || tr("Tidak")));
      } else if (s.go != null) {
        out.push(jump(n, s.go === "E" ? end : nodes[s.go + 1]));
      } else {
        out.push(edge(n, next));
      }
    });

    /* node */
    nodes.forEach(function (n) {
      if (n.type === "start") out.push('<circle class="dg-start" cx="' + n.cx + '" cy="' + n.cy + '" r="' + n.r + '"/>');
      else if (n.type === "end") {
        out.push('<circle class="dg-endo" cx="' + n.cx + '" cy="' + n.cy + '" r="' + n.r + '"/><circle class="dg-start" cx="' + n.cx + '" cy="' + n.cy + '" r="6"/>');
      } else if (n.type === "dec") {
        var hw = n.w / 2, hh = n.h / 2;
        out.push('<polygon class="dg-dec" points="' + n.cx + "," + n.top + " " + (n.cx + hw) + "," + n.cy + " " + n.cx + "," + n.bottom + " " + (n.cx - hw) + "," + n.cy + '"/>');
        out.push(textBlock(n.cx, n.cy, n.lines, "dg-tx dg-tq", 14));
      } else {
        out.push('<rect class="dg-act" x="' + (n.cx - n.w / 2) + '" y="' + n.top + '" width="' + n.w + '" height="' + n.h + '" rx="6"/>');
        out.push(textBlock(n.cx, n.cy, n.lines, "dg-tx", 15));
      }
    });
    out.push("</svg>");

    var alt = steps.map(function (s, i) {
      var who = lanes[s.l];
      if (s.q != null) return "<li>" + esc(who) + ": " + esc(s.q) + " " + esc(s.y || tr("Ya")) + ", " + esc(tr("lanjut")) + ". " + esc(s.n || tr("Tidak")) + ", " + esc(s.to === "E" ? tr("selesai") : tr("ke langkah") + " " + (s.to + 1)) + ".</li>";
      return "<li>" + esc(who) + ": " + esc(s.t) + (s.go === "E" ? " " + tr("(selesai)") : s.go != null ? (window.pfpLang && window.pfpLang() === "en" ? " (go to step " : " (lanjut ke langkah ") + (s.go + 1) + ")" : "") + "</li>";
    }).join("");
    return { svg: out.join(""), alt: "<ol>" + alt + "</ol>" };
  }

  /* ---------- Use case diagram ---------- */
  function usecase(def, title) {
    var cases = def.cases, actors = def.actors, rel = def.rel || [];
    var left = actors.filter(function (a) { return !a.r; });
    var right = actors.filter(function (a) { return a.r; });
    var EW = 250, GAPY = 22, COL = 150;
    var padL = 30, padR = rel.length ? 74 : 30;
    var bx = (left.length ? COL : 12), bw = EW + padL + padR;
    var W = bx + bw + (right.length ? COL : 12);
    var top = 14, titleH = 42;

    var y = top + titleH;
    var cs = cases.map(function (t) {
      var lines = wrap(t, Math.floor((EW - 34) / CW));
      var h = Math.max(42, 18 + lines.length * 15);
      var c = { lines: lines, h: h, cy: y + h / 2, cx: bx + padL + EW / 2 };
      y += h + GAPY;
      return c;
    });
    var bodyBottom = y - GAPY + 22;

    function place(list) {
      var ys = list.map(function (a) {
        var m = a.c.reduce(function (s, i) { return s + cs[i].cy; }, 0) / a.c.length;
        return { a: a, y: m };
      }).sort(function (p, q) { return p.y - q.y; });
      var min = 112;
      ys.forEach(function (p, i) {
        if (i && p.y < ys[i - 1].y + min) p.y = ys[i - 1].y + min;
      });
      return ys;
    }
    var L = place(left), R = place(right);
    var need = 0;
    L.concat(R).forEach(function (p) { need = Math.max(need, p.y + 78); });
    var bh = Math.max(bodyBottom, need) - top;
    var H = top + bh + 14;

    var id = "dg" + (++uid);
    var o = [];
    o.push('<svg class="dg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-labelledby="' + id + 't" focusable="false" style="min-width:' + Math.round(W * 0.92) + 'px;max-width:' + Math.round(W * 1.25) + 'px">');
    o.push('<title id="' + id + 't">' + esc(title) + "</title>");
    o.push('<defs><marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z"/></marker></defs>');
    o.push('<rect class="dg-sys" x="' + bx + '" y="' + top + '" width="' + bw + '" height="' + bh + '" rx="8"/>');
    o.push('<text class="dg-st" x="' + (bx + bw / 2) + '" y="' + (top + 24) + '" text-anchor="middle">' + esc(def.system) + "</text>");

    function link(p, side) {
      var ax = side === "l" ? COL / 2 + 0 : bx + bw + COL / 2;
      var hx = side === "l" ? ax + 16 : ax - 16;
      p.a.c.forEach(function (i) {
        var c = cs[i];
        var ex = side === "l" ? c.cx - EW / 2 : c.cx + EW / 2;
        o.push('<line class="dg-ln" x1="' + hx + '" y1="' + (p.y - 14) + '" x2="' + ex + '" y2="' + c.cy + '"/>');
      });
    }
    L.forEach(function (p) { link(p, "l"); });
    R.forEach(function (p) { link(p, "r"); });

    rel.forEach(function (r) {
      var a = cs[r[0]], b = cs[r[1]];
      var x0 = a.cx + EW / 2, bulge = x0 + 40;
      var mid = (a.cy + b.cy) / 2;
      o.push('<path class="dg-e dash" d="M' + x0 + " " + a.cy + "C" + bulge + " " + a.cy + " " + bulge + " " + b.cy + " " + (b.cx + EW / 2 + 1) + " " + b.cy + '" marker-end="url(#' + id + 'a)"/>');
      o.push('<text class="dg-rl" x="' + (x0 + 31) + '" y="' + mid + '" text-anchor="middle" transform="rotate(90 ' + (x0 + 31) + " " + mid + ')">«' + esc(r[2]) + "»</text>");
    });

    cs.forEach(function (c) {
      o.push('<ellipse class="dg-uc" cx="' + c.cx + '" cy="' + c.cy + '" rx="' + EW / 2 + '" ry="' + c.h / 2 + '"/>');
      o.push(textBlock(c.cx, c.cy, c.lines, "dg-tx", 15));
    });

    function actor(p, x) {
      var y0 = p.y;
      o.push('<g class="dg-ac"><circle cx="' + x + '" cy="' + (y0 - 32) + '" r="8"/>' +
        '<path d="M' + x + " " + (y0 - 24) + "V" + (y0 + 6) + "M" + (x - 16) + " " + (y0 - 14) + "H" + (x + 16) + "M" + x + " " + (y0 + 6) + "L" + (x - 12) + " " + (y0 + 26) + "M" + x + " " + (y0 + 6) + "L" + (x + 12) + " " + (y0 + 26) + '"/></g>');
      o.push(textBlock(x, y0 + 46 + (wrap(p.a.n, 18).length - 1) * 7, wrap(p.a.n, 18), "dg-tx dg-an", 14));
    }
    L.forEach(function (p) { actor(p, COL / 2); });
    R.forEach(function (p) { actor(p, bx + bw + COL / 2); });
    o.push("</svg>");

    var altList = actors.map(function (a) {
      return "<li><b>" + esc(a.n) + ":</b> " + a.c.map(function (i) { return esc(cases[i]); }).join("; ") + ".</li>";
    }).join("");
    return { svg: o.join(""), alt: "<ul>" + altList + "</ul>" };
  }

  /* ---------- Gambar diagram selebar ponsel: satu kolom, tanpa digeser ----------
     Aturan UML-nya sama; jalur pada activity ditulis di dalam tiap simpul. */
  function svgOpen(id, W, H, title) {
    return '<svg class="dg dg-narrow" viewBox="0 0 ' + W + " " + H + '" role="img" aria-labelledby="' + id + 't" focusable="false"><title id="' + id + 't">' + esc(title) + "</title>" +
      '<defs><marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z"/></marker></defs>';
  }
  function activityNarrow(def, title) {
    var lanes = def.lanes, steps = def.steps;
    /* Ruang kiri sama lebar dengan lajur garis lompat di kanan, supaya kolom simpul tepat di tengah. */
    var NW = 252, SIDE = 46, CX = SIDE + NW / 2, GAP = 34, PAD = 12;
    var jumps = steps.filter(function (s) { return s.q != null || s.go != null; }).length;
    var step = jumps > 1 ? Math.min(14, 30 / (jumps - 1)) : 0;
    var W = NW + SIDE * 2;
    var nodes = [{ type: "start", top: PAD, bottom: PAD + 18, cy: PAD + 9, half: 9 }], y = PAD + 18 + GAP;
    steps.forEach(function (s) {
      var n = { s: s };
      if (s.q != null) { n.type = "dec"; n.lines = wrap(s.q, 22); n.h = 62 + n.lines.length * 22; }
      else { n.type = "act"; n.lines = wrap(s.t, 34); n.h = 40 + n.lines.length * 17; }
      n.half = NW / 2; n.top = y; n.bottom = y + n.h; n.cy = y + n.h / 2;
      nodes.push(n); y = n.bottom + GAP;
    });
    var end = { type: "end", top: y, bottom: y + 22, cy: y + 11, half: 11 };
    nodes.push(end);
    var H = end.bottom + PAD, id = "dg" + (++uid), o = [svgOpen(id, W, H, title)], g = 0;
    function arrow(d, cls) { return '<path class="dg-e' + (cls ? " " + cls : "") + '" d="' + d + '" marker-end="url(#' + id + 'a)"/>'; }
    function jump(a, b, label) {
      var gx = SIDE + NW + 10 + g * step; g += 1;
      var s = arrow("M" + (CX + a.half) + " " + a.cy + "H" + gx + "V" + b.cy + "H" + (CX + b.half + 1), "dash");
      if (label) s += '<text class="dg-yn" x="' + (CX + a.half - 4) + '" y="' + (a.cy - 12) + '" text-anchor="end">' + esc(label) + "</text>";
      return s;
    }
    function target(t) { return t === "E" ? end : nodes[t + 1]; }
    nodes.forEach(function (n, i) {
      var s = n.s || {};
      if (n.type === "end") return;
      if (s.go == null) o.push(arrow("M" + CX + " " + n.bottom + "V" + nodes[i + 1].top));
      if (s.q != null) {
        o.push('<text class="dg-yn" x="' + (CX + 8) + '" y="' + (n.bottom + 15) + '">' + esc(s.y || tr("Ya")) + "</text>");
        o.push(jump(n, target(s.to), s.n || tr("Tidak")));
      } else if (s.go != null) o.push(jump(n, target(s.go)));
    });
    nodes.forEach(function (n) {
      if (n.type === "start") o.push('<circle class="dg-start" cx="' + CX + '" cy="' + n.cy + '" r="9"/>');
      else if (n.type === "end") o.push('<circle class="dg-endo" cx="' + CX + '" cy="' + n.cy + '" r="11"/><circle class="dg-start" cx="' + CX + '" cy="' + n.cy + '" r="6"/>');
      else {
        var who = lanes[n.s.l], textY = n.cy + 9;
        if (n.type === "dec") o.push('<polygon class="dg-dec" points="' + CX + "," + n.top + " " + (CX + n.half) + "," + n.cy + " " + CX + "," + n.bottom + " " + (CX - n.half) + "," + n.cy + '"/>');
        else o.push('<rect class="dg-act" x="' + (CX - n.half) + '" y="' + n.top + '" width="' + NW + '" height="' + n.h + '" rx="10"/>');
        o.push('<text class="dg-who" x="' + CX + '" y="' + (n.type === "dec" ? textY - (n.lines.length * 17) / 2 - 8 : n.top + 18) + '" text-anchor="middle">' + esc(who) + "</text>");
        o.push(textBlock(CX, textY + (n.type === "dec" ? 2 : 3), n.lines, "dg-tx", 17));
      }
    });
    o.push("</svg>");
    return o.join("");
  }
  function usecaseNarrow(def, title) {
    var cases = def.cases, rel = def.rel || [];
    var W = 336, BX = 98, BW = W - BX - 2, CXU = BX + BW / 2, RX = BW / 2 - 12;
    var y = 48, parts = [], actors = [];
    def.actors.forEach(function (a, k) {
      if (k) { parts.push('<line class="dg-sep" x1="' + (BX + 14) + '" y1="' + y + '" x2="' + (BX + BW - 14) + '" y2="' + y + '"/>'); y += 14; }
      var from = y, list = a.c.map(function (i) {
        var extra = [];
        rel.filter(function (r) { return r[0] === i; }).forEach(function (r) { extra = extra.concat(wrap("«" + r[2] + "» " + cases[r[1]], 34)); });
        var lines = wrap(cases[i], 25), h = Math.max(46, 24 + lines.length * 16);
        var c = { lines: lines, h: h, cy: y + h / 2, extra: extra };
        y += h + (extra.length ? extra.length * 14 + 6 : 0) + 12;
        return c;
      });
      var name = wrap(a.n, 13);
      if (y - from < 90 + name.length * 14) y = from + 90 + name.length * 14;
      actors.push({ name: name, mid: (from + y - 12) / 2, list: list, r: a.r });
    });
    var H = y + 8, id = "dg" + (++uid), o = [svgOpen(id, W, H, title)];
    o.push('<rect class="dg-sys" x="' + BX + '" y="1" width="' + BW + '" height="' + (H - 2) + '" rx="10"/>');
    o.push(textBlock(CXU, 24, wrap(def.system, 30), "dg-st", 14));
    o = o.concat(parts);
    actors.forEach(function (a) {
      var x = 44, y0 = a.mid - 12;
      a.list.forEach(function (c) { o.push('<line class="dg-ln" x1="' + (x + 18) + '" y1="' + (y0 - 14) + '" x2="' + (CXU - RX) + '" y2="' + c.cy + '"/>'); });
      o.push('<g class="dg-ac"><circle cx="' + x + '" cy="' + (y0 - 32) + '" r="8"/><path d="M' + x + " " + (y0 - 24) + "V" + (y0 + 6) + "M" + (x - 16) + " " + (y0 - 14) + "H" + (x + 16) + "M" + x + " " + (y0 + 6) + "L" + (x - 12) + " " + (y0 + 26) + "M" + x + " " + (y0 + 6) + "L" + (x + 12) + " " + (y0 + 26) + '"/></g>');
      o.push(textBlock(x, y0 + 46 + (a.name.length - 1) * 7, a.name, "dg-tx dg-an", 14));
      a.list.forEach(function (c) {
        o.push('<ellipse class="dg-uc" cx="' + CXU + '" cy="' + c.cy + '" rx="' + RX + '" ry="' + c.h / 2 + '"/>');
        o.push(textBlock(CXU, c.cy, c.lines, "dg-tx", 16));
        if (c.extra.length) o.push(textBlock(CXU, c.cy + c.h / 2 + 4 + c.extra.length * 7, c.extra, "dg-rl", 14));
      });
    });
    o.push("</svg>");
    return o.join("");
  }

  /* ---------- Bentuk ponsel: urutan ke bawah, bukan gambar lebar yang harus digeser ---------- */
  function activityPhone(def) {
    var lanes = def.lanes;
    function goTo(t) { return t === "E" ? tr("selesai") : tr("ke langkah") + " " + (t + 1); }
    return '<ol class="dgm">' + def.steps.map(function (s) {
      var ask = s.q != null, extra = "";
      if (ask) extra = '<ul class="dgm-br"><li><b>' + esc(s.y || tr("Ya")) + "</b> " + esc(tr("lanjut")) + "</li><li><b>" + esc(s.n || tr("Tidak")) + "</b> " + esc(goTo(s.to)) + "</li></ul>";
      else if (s.go != null) extra = '<p class="dgm-go">' + esc(goTo(s.go)) + "</p>";
      return '<li class="dgm-s' + (ask ? " ask" : "") + '" style="--l:' + s.l + '"><span class="dgm-who">' + esc(lanes[s.l]) + '</span><p class="dgm-t">' + esc(ask ? s.q : s.t) + "</p>" + extra + "</li>";
    }).join("") + "</ol>";
  }
  function usecasePhone(def) {
    var cases = def.cases, rel = def.rel || [];
    return '<div class="dgm-uc"><p class="dgm-sys">' + esc(def.system) + "</p>" + def.actors.map(function (a) {
      return '<section class="dgm-ac' + (a.r ? " ext" : "") + '"><h4>' + esc(a.n) + "</h4><ul>" + a.c.map(function (i) {
        var more = rel.filter(function (r) { return r[0] === i; }).map(function (r) { return "<small>«" + esc(r[2]) + "» " + esc(cases[r[1]]) + "</small>"; }).join("");
        return "<li>" + esc(cases[i]) + more + "</li>";
      }).join("") + "</ul></section>";
    }).join("") + "</div>";
  }
  function phoneToggle() { return '<button type="button" class="dgm-toggle" aria-expanded="false">' + esc(tr("Lihat bentuk diagram")) + "</button>"; }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".dgm-toggle");
    if (!b) return;
    var on = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", String(on));
    b.textContent = tr(on ? "Sembunyikan bentuk diagram" : "Lihat bentuk diagram");
    b.parentNode.classList.toggle("show-svg", on);
  });

  /* ---------- Bagian diagram di halaman detail ---------- */
  function section(item) {
    var f = (window.FLOWS || {})[item.id];
    if (!f) return "";
    var html = "";
    if (f.activity) {
      var ad = localized(f.activity), a = activity(ad, "Activity diagram " + item.title);
      html +=
        '<section class="dgs" id="dg-activity" aria-labelledby="dg-activity-h">' +
          '<h3 id="dg-activity-h">Activity diagram</h3>' +
          '<p class="dgs-p">' + esc(tr("Urutan langkah dari awal sampai selesai. Tiap jalur menunjukkan siapa atau komponen apa yang mengerjakan langkah itu. Belah ketupat adalah percabangan, garis putus-putus menuju jawaban selain lanjut.")) + '</p>' +
          activityPhone(ad) + phoneToggle() +
          '<div class="dg-wrap" tabindex="0" role="group" aria-label="' + "Activity diagram" + '">' + a.svg + activityNarrow(ad, "Activity diagram " + item.title) + "</div>" +
          '<details class="dg-alt"><summary>' + esc(tr("Baca sebagai daftar langkah")) + '</summary>' + a.alt + "</details>" +
        "</section>";
    }
    if (f.usecase) {
      var ud = localized(f.usecase), u = usecase(ud, "Use case diagram " + item.title);
      html +=
        '<section class="dgs" id="dg-usecase" aria-labelledby="dg-usecase-h">' +
          '<h3 id="dg-usecase-h">Use case diagram</h3>' +
          '<p class="dgs-p">' + esc(tr("Siapa saja yang memakai sistem dan apa yang bisa mereka lakukan. Tokoh di kiri adalah pengguna, tokoh di kanan adalah sistem atau perangkat luar yang ikut terlibat.")) + '</p>' +
          usecasePhone(ud) + phoneToggle() +
          '<div class="dg-wrap" tabindex="0" role="group" aria-label="' + "Use case diagram" + '">' + u.svg + usecaseNarrow(ud, "Use case diagram " + item.title) + "</div>" +
          '<details class="dg-alt"><summary>' + esc(tr("Baca sebagai daftar")) + '</summary>' + u.alt + "</details>" +
        "</section>";
    }
    return html;
  }

  window.Diagram = { section: section, has: function (id) { return !!(window.FLOWS || {})[id]; } };
})();

;
﻿/* =========================================================
   LOGIKA PORTOFOLIO
   - render hero, tentang, daftar projek, keahlian
   - filter kategori, overlay detail dengan alamat per projek
   - scrollspy, progress bar, pratinjau gambar, tema
   ========================================================= */
(function () {
  "use strict";

  var DATA = window.PORTFOLIO || {};
  var site = DATA.site || {};
  var categories = DATA.categories || {};
  var items = Array.isArray(DATA.items) ? DATA.items : [];
  var skills = Array.isArray(DATA.skills) ? DATA.skills : [];

  var ICONS = {"GitHub": "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12", "Instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "Medium": "M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z", "LinkedIn": "M4 0h16a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4zM6.5 5.6a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM5 10.2h3v8.6H5zM10 10.2h2.9v1.2c.5-.9 1.6-1.5 3-1.5 2.9 0 3.6 1.9 3.6 4.4v4.5h-3v-4c0-1.1 0-2.3-1.5-2.3s-1.7 1.1-1.7 2.2v4.1h-3z"};

  var BASE_TITLE = ((window.SITE_ACTIVE || {}).meta || {}).title || ("Portofolio | " + (site.name || ""));
  var PHOTO_FALLBACK = "assets/img/profile-placeholder.svg";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Tema ---------- */
  var themeToggle = $("#theme-toggle");
  var htmlEl = document.documentElement;

  function getStoredTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }
  function setStoredTheme(t) {
    try { localStorage.setItem("theme", t); } catch (e) {}
  }
  function applyTheme(theme) {
    var t = theme === "dark" ? "dark" : "light";
    htmlEl.setAttribute("data-theme", t);
    if (themeToggle) themeToggle.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
    var chromeColor = t === "dark" ? "#090e1a" : "#f1f4fa";
    $$('meta[name="theme-color"]').forEach(function (meta) { meta.setAttribute("content", chromeColor); });
  }
  /* Ganti tema: bawaan tirai seperti ganti bahasa. Pilihan lain (lingkaran, sapuan, pudar) diatur dari admin. */
  var themeBusy = false;
  function syncThemeMeta(t) {
    setStoredTheme(t);
    if (themeToggle) themeToggle.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
    var chromeColor = t === "dark" ? "#090e1a" : "#f1f4fa";
    $$('meta[name="theme-color"]').forEach(function (meta) { meta.setAttribute("content", chromeColor); });
  }
  function toggleTheme(e) {
    if (themeBusy) return;
    var next = htmlEl.getAttribute("data-theme") === "light" ? "dark" : "light";
    var o = window.__themeOrigin; window.__themeOrigin = null;
    if (!o) {
      var r = themeToggle.getBoundingClientRect();
      o = { x: (e && e.clientX) || r.left + r.width / 2, y: (e && e.clientY) || r.top + r.height / 2 };
    }
    var style = htmlEl.getAttribute("data-m-tema") || "tirai";
    if (style === "langsung" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme(next);
      setStoredTheme(next);
      return;
    }
    if (style === "tirai" && window.pfpCurtain && document.body.animate) {
      themeBusy = true;
      var word = next === "dark" ? "Gelap" : "Terang";
      window.pfpCurtain(window.pfpT ? window.pfpT(word) : word, function () {
        /* Transisi warna dimatikan sebentar supaya halaman sudah rapi saat tirai terangkat. */
        htmlEl.classList.add("theme-switching");
        applyTheme(next);
        setStoredTheme(next);
        window.requestAnimationFrame(function () { window.requestAnimationFrame(function () { htmlEl.classList.remove("theme-switching"); }); });
      }, function () { themeBusy = false; });
      return;
    }
    var radius = Math.ceil(Math.hypot(Math.max(o.x, window.innerWidth - o.x), Math.max(o.y, window.innerHeight - o.y)));
    var from = "circle(0px at " + Math.round(o.x) + "px " + Math.round(o.y) + "px)";
    var to = "circle(" + radius + "px at " + Math.round(o.x) + "px " + Math.round(o.y) + "px)";
    var pace = { cepat: 0.65, lambat: 1.5 }[htmlEl.getAttribute("data-m-laju")] || 1;
    var time = (window.pfpLite ? 480 : 560) * pace;
    var frames = style === "sapu" ? { clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"] } : style === "pudar" ? { opacity: [0, 1] } : { clipPath: [from, to] };
    if (document.startViewTransition) {
      themeBusy = true;
      htmlEl.classList.add("theme-switching");
      var calm = function () {
        themeBusy = false;
        htmlEl.classList.remove("theme-switching");
        syncThemeMeta(next);
      };
      /* Callback hanya mengubah satu atribut agar jeda capture GPU seminimal mungkin. */
      var vt = document.startViewTransition(function () {
        htmlEl.setAttribute("data-theme", next);
      });
      vt.ready.then(function () {
        htmlEl.animate(frames, { duration: time, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both", pseudoElement: "::view-transition-new(root)" });
      }).catch(function () {});
      vt.finished.then(calm, calm);
      return;
    }
    /* Cadangan tanpa View Transitions: lapisan warna tema tujuan tumbuh dulu, lalu tema diganti. */
    themeBusy = true;
    var cover = document.createElement("div");
    cover.style.cssText = "position:fixed;inset:0;z-index:9999;pointer-events:none;contain:strict;will-change:clip-path;background:" + (next === "dark" ? "#090e1a" : "#f1f4fa") + ";clip-path:" + from;
    document.body.appendChild(cover);
    var an = cover.animate({ clipPath: [from, to] }, { duration: Math.round(time), easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
    an.onfinish = function () {
      applyTheme(next);
      setStoredTheme(next);
      cover.animate({ opacity: [1, 0] }, { duration: 220 }).onfinish = function () { cover.remove(); themeBusy = false; };
    };
  }

  if (themeToggle) themeToggle.addEventListener("click", toggleTheme);

  /* Menu ponsel */
  var menuBtn = document.getElementById("menu-toggle"), menuBox = document.getElementById("tabs");
  function setMenu(open) {
    if (!menuBtn || !menuBox) return;
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  }
  if (menuBtn && menuBox) {
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("click", function (e) {
      if (!document.body.classList.contains("menu-open") || menuBtn.contains(e.target)) return;
      if (!menuBox.contains(e.target) || e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 760) setMenu(false); });
  }

  /* ---------- Utilitas ---------- */
  function tr(s) { return window.pfpT ? window.pfpT(s) : s; }
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function labelFor(key) { return (categories[key] && categories[key].label) || key; }
  function readingTime(item) {
    var text = (Array.isArray(item.body) ? item.body : []).join(" ");
    var words = text.replace(/[#>\-*`]/g, " ").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }
  /* Sampul huruf untuk projek tanpa tangkapan layar. Sengaja tidak meniru
     tampilan aplikasi: hanya monogram dan nama. */
  function monogram(title) {
    var words = String(title || "").replace(/[^\p{L}\p{N}\s.-]/gu, "").split(/[\s.-]+/).filter(Boolean);
    var letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] || "?")[0];
    return letters.toUpperCase();
  }
  function generatedCover(item) {
    var accent = item.accent || (categories[item.category] && categories[item.category].color) || "#3b6fd8";
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + accent + '"/><stop offset="1" stop-color="#171614"/>' +
        "</linearGradient></defs>" +
        '<rect width="800" height="500" fill="url(#g)"/>' +
        '<text x="400" y="300" text-anchor="middle" font-family="Georgia,serif" font-size="210" fill="#fff" fill-opacity=".92">' + esc(monogram(item.title)) + "</text>" +
        '<text x="400" y="440" text-anchor="middle" font-family="monospace" font-size="26" letter-spacing="4" fill="#fff" fill-opacity=".75">' + esc(String(labelFor(item.category)).toUpperCase()) + "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function coverSrc(item) { return item.cover || generatedCover(item); }

  /* ---------- Teks ringan (## judul, - daftar, > kutipan, `kode`, **tebal**) ---------- */
  function inline(text) {
    return esc(tr(text))
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }
  function renderBody(lines) {
    var html = "";
    var inList = false;
    function closeList() { if (inList) { html += "</ul>"; inList = false; } }
    (Array.isArray(lines) ? lines : []).forEach(function (raw) {
      var line = String(raw == null ? "" : raw);
      if (line.indexOf("- ") === 0) {
        if (!inList) { html += "<ul>"; inList = true; }
        html += "<li>" + inline(line.slice(2)) + "</li>";
        return;
      }
      closeList();
      if (line.indexOf("## ") === 0) html += "<h3>" + inline(line.slice(3)) + "</h3>";
      else if (line.indexOf("> ") === 0) html += "<blockquote>" + inline(line.slice(2)) + "</blockquote>";
      else if (line.trim()) html += "<p>" + inline(line) + "</p>";
    });
    closeList();
    return html;
  }

  /* ---------- Hero, statistik, tentang, keahlian ---------- */
  function renderStatic() {
    var role = $("#hero-role");
    if (role && site.role) role.textContent = site.role;

    var lead = $("#hero-lead");
    if (lead) lead.textContent = site.lead || "";

    var shortName = $("[data-site-short]");
    if (shortName && site.shortName) shortName.textContent = site.shortName;
    var footerName = $("#footer-name");
    if (footerName && site.name) footerName.textContent = site.name;
    var year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    var photo = $("#profile-photo");
    if (photo) {
      photo.alt = "Foto " + (site.name || "pemilik portofolio");
      photo.addEventListener("error", function onError() {
        photo.removeEventListener("error", onError);
        photo.src = PHOTO_FALLBACK;
        var stage = photo.closest(".photo-stage");
        if (stage) stage.classList.add("is-placeholder");
      });
      photo.src = site.photo || PHOTO_FALLBACK;
    }

    var about = $("#about-text");
    if (about && Array.isArray(site.about)) {
      about.innerHTML = site.about.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    }
    var facts = $("#about-facts");
    if (facts && Array.isArray(site.facts)) {
      facts.innerHTML = site.facts.map(function (pair) {
        return "<li><span>" + esc(pair[0]) + "</span><b>" + esc(pair[1]) + "</b></li>";
      }).join("");
    }

    var skillBox = $("#skills");
    if (skillBox && skills.length) {
      skillBox.innerHTML =
        '<div class="sk-nav" role="tablist" aria-label="Bidang keahlian" aria-orientation="vertical">' +
          skills.map(function (group, i) {
            return '<button type="button" role="tab" class="sk-tab" id="sk-t' + i + '" aria-controls="sk-p' + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' +
              '<span>' + esc(group.group) + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>';
          }).join("") +
        "</div>" +
        '<div class="sk-panels">' +
          skills.map(function (group, i) {
            return '<div role="tabpanel" class="sk-panel' + (i === 0 ? " on" : "") + '" id="sk-p' + i + '" aria-labelledby="sk-t' + i + '"' + (i === 0 ? "" : " hidden") + ">" +
              '<h3 class="sk-h">' + esc(group.group) + "</h3>" +
              "<ul>" + group.items.map(function (name) { return "<li>" + esc(name) + "</li>"; }).join("") + "</ul></div>";
          }).join("") +
        "</div>";
      var skTabs = $$(".sk-tab", skillBox), skPanels = $$(".sk-panel", skillBox);
      var pickSkill = function (i, focus) {
        skTabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
        skPanels.forEach(function (p, k) { p.hidden = k !== i; p.classList.toggle("on", k === i); });
        if (focus) skTabs[i].focus();
      };
      skTabs.forEach(function (t, i) {
        t.addEventListener("click", function () { pickSkill(i); });
        t.addEventListener("keydown", function (e) {
          var next = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? skTabs.length - 1 : null;
          if (next === null) return;
          e.preventDefault();
          pickSkill((next + skTabs.length) % skTabs.length, true);
        });
      });
    }

    var email = $("#email");
    if (email && site.email) {
      email.href = "mailto:" + site.email;
      email.textContent = site.email;
    }
    var socials = $("#socials");
    if (socials && Array.isArray(site.socials)) {
      socials.innerHTML = site.socials.map(function (social) {
        var path = ICONS[social[0]] || "";
        return '<a class="soc" href="' + esc(social[1]) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="soc-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" fill-rule="' + (social[0] === "LinkedIn" ? "evenodd" : "nonzero") + '"><path d="' + path + '"/></svg></span>' +
          '<span class="soc-tx"><b>' + esc(social[0]) + "</b><span>" + esc(social[2] || "") + "</span></span>" +
          '<span class="soc-ar" aria-hidden="true">↗</span></a>';
      }).join("");
    }
  }

  /* ---------- Daftar projek + filter ---------- */
  var activeFilter = "semua";
  var PAGE = 8;
  var shownCount = PAGE;
  var rowsBox = $("#rows");
  var moreBox = $("#rows-more");
  var filtersBox = $("#filters");

  function visibleItems() {
    return items.filter(function (item) { return activeFilter === "semua" || item.category === activeFilter; });
  }

  function renderFilters() {
    if (!filtersBox) return;
    var keys = Object.keys(categories).filter(function (key) {
      return items.some(function (item) { return item.category === key; });
    });
    var all = [["semua", "Semua", items.length]].concat(keys.map(function (key) {
      return [key, labelFor(key), items.filter(function (item) { return item.category === key; }).length];
    }));
    filtersBox.innerHTML = all.map(function (f) {
      return '<button type="button" class="chip" data-f="' + esc(f[0]) + '" aria-pressed="' + (f[0] === activeFilter) + '">' +
        esc(f[1]) + ' <span>' + f[2] + "</span></button>";
    }).join("");
  }

  function renderRows() {
    if (!rowsBox) return;
    var all = visibleItems();
    var list = all.slice(0, shownCount);
    rowsBox.innerHTML = "";
    renderMore(all.length, list.length);
    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "Belum ada projek di kategori ini.";
      rowsBox.appendChild(empty);
      return;
    }
    list.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "card";
      button.dataset.id = item.id;
      button.style.setProperty("--a", item.accent || (categories[item.category] || {}).color || "#3b6fd8");
      button.setAttribute("aria-label", item.title + ", " + labelFor(item.category));

      var media = document.createElement("span");
      media.className = "card-media" + (item.cover ? "" : " is-generated");
      if (item.bg) media.style.setProperty("--shot-bg", item.bg);
      var img = document.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 320;
      img.height = 200;
      img.dataset.fallback = generatedCover(item);
      img.src = window.pfpImg(coverSrc(item));
      media.appendChild(img);

      var main = document.createElement("span");
      main.className = "card-main";
      var title = document.createElement("span");
      title.className = "t";
      title.textContent = item.title;
      var summary = document.createElement("span");
      summary.className = "sm";
      summary.textContent = item.summary || "";
      main.appendChild(title);
      main.appendChild(summary);

      var meta = document.createElement("span");
      meta.className = "card-meta";
      var cat = document.createElement("span");
      cat.className = "cat";
      cat.textContent = labelFor(item.category);
      var tags = document.createElement("span");
      tags.className = "tg";
      tags.textContent = item.tags || "";
      meta.appendChild(cat);
      meta.appendChild(tags);

      var go = document.createElement("span");
      go.className = "card-go";
      go.setAttribute("aria-hidden", "true");
      go.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

      button.appendChild(media);
      button.appendChild(main);
      button.appendChild(meta);
      button.appendChild(go);
      button.addEventListener("click", function () { openDetail(item.id, { push: true }); });
      rowsBox.appendChild(button);
    });
  }

  var ARROW_DOWN = '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
  function renderMore(total, shown) {
    if (!moreBox) return;
    if (total <= PAGE) { moreBox.innerHTML = ""; return; }
    var left = total - shown;
    moreBox.innerHTML = left > 0
      ? '<button type="button" class="more-row" data-act="more"><span class="more-t">Lihat <em>' + left + "</em> projek lainnya</span>" +
        '<span class="more-c">Menampilkan ' + shown + " dari " + total + '</span><span class="more-go" aria-hidden="true">' + ARROW_DOWN + "</span></button>"
      : '<button type="button" class="more-row" data-act="less"><span class="more-t">Ringkas daftar</span>' +
        '<span class="more-c">Semua ' + total + ' projek ditampilkan</span><span class="more-go" aria-hidden="true">' + ARROW_DOWN + "</span></button>";
  }
  if (moreBox) {
    moreBox.addEventListener("click", function (event) {
      var btn = event.target.closest(".more-row");
      if (!btn) return;
      if (btn.dataset.act === "more") {
        var before = shownCount;
        shownCount += PAGE;
        renderRows();
        var first = rowsBox.children[before];
        if (first) first.focus({ preventScroll: false });
      } else {
        shownCount = PAGE;
        renderRows();
        var head = document.querySelector(".ch-head");
        if (head) {
          var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: Math.max(0, head.getBoundingClientRect().top + window.scrollY - 84), behavior: calm ? "auto" : "smooth" });
        }
      }
    });
  }

  if (filtersBox) {
    filtersBox.addEventListener("click", function (event) {
      var chip = event.target.closest(".chip");
      if (!chip) return;
      activeFilter = chip.dataset.f;
      shownCount = PAGE;
      renderFilters();
      renderRows();
      var again = $('.chip[data-f="' + activeFilter + '"]', filtersBox);
      if (again) again.focus({ preventScroll: true });
    });
  }

  /* ---------- Penampil layar penuh untuk tangkapan layar ---------- */
  var lb = $("#lb");
  var lbImg = lb ? $("img", lb) : null;
  var lbCaption = lb ? $(".lb-cap", lb) : null;
  var lbClose = lb ? $(".lb-close", lb) : null;
  var lbScroll = lb ? $(".lb-scroll", lb) : null;
  var lbReturn = null;

  function lightboxOpen() { return !!lb && lb.classList.contains("open"); }
  function openLightbox(src, caption, trigger) {
    if (!lb || !lbImg) return;
    lbReturn = trigger || document.activeElement;
    lb.dataset.kind = /mobile/i.test(caption) ? "mobile" : "desktop";
    lbImg.src = src;
    lbImg.alt = caption;
    var wide = lb.dataset.kind === "desktop" && window.innerWidth < 1000;
    lbCaption.textContent = caption + (wide ? " · " + tr("geser untuk melihat seluruhnya") : "");
    lbScroll.scrollTop = 0;
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    lbClose.focus({ preventScroll: true });
  }
  function closeLightbox() {
    if (!lightboxOpen()) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    lbImg.removeAttribute("src");
    if (lbReturn && document.contains(lbReturn)) lbReturn.focus({ preventScroll: true });
    lbReturn = null;
  }
  if (lb) {
    lb.addEventListener("click", function (event) {
      if (event.target === lb || event.target === lbScroll || event.target.closest(".lb-close")) closeLightbox();
    });
  }

  /* ---------- Detail ---------- */
  var dt = $("#dt");
  var dc = $("#dc");
  var counter = $("#ct");
  var btnBack = $("#bk");
  var btnPrev = $("#pr");
  var btnNext = $("#nt");
  var page = $("#page");
  var currentId = null;
  var pushedState = false;
  var lastFocus = null;

  function indexOfId(id) {
    for (var i = 0; i < items.length; i += 1) if (items[i].id === id) return i;
    return -1;
  }

  function metaHtml(item) {
    var meta = Array.isArray(item.meta) ? item.meta : [];
    if (!meta.length) return "";
    return "<dl>" + meta.map(function (pair) {
      return "<div><dt>" + esc(tr(pair[0])) + "</dt><dd>" + esc(tr(pair[1])) + "</dd></div>";
    }).join("") + "</dl>";
  }

  function linksHtml(item) {
    return (Array.isArray(item.links) ? item.links : []).map(function (link) {
      var href = link[1];
      if (!href || href === "#") return "";
      var external = /^https?:\/\//i.test(href);
      return '<a class="btn" href="' + esc(href) + '"' +
        (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
        esc(tr(link[0])) + (external ? ' <span aria-hidden="true">↗</span>' : "") + "</a>";
    }).join("");
  }

  /* Tangkapan layar tampil utuh di dalam bingkai browser atau ponsel dengan
     lebar tetap; klik membuka penampil layar penuh. */
  function shotsHtml(item) {
    var gallery = Array.isArray(item.gallery) ? item.gallery : [];
    if (!gallery.length) return "";
    return '<div class="shots">' + gallery.map(function (shot) {
      var mobile = /mobile/i.test(shot[0]);
      var label = tr("Tampilan " + shot[0].toLowerCase() + " " + item.title);
      return '<figure class="dev ' + (mobile ? "dev-m" : "dev-d") + '">' +
        '<button type="button" class="dev-open" data-src="' + esc(shot[1]) + '" data-cap="' + esc(label) + '" aria-label="' + esc(tr("Perbesar") + ": " + label) + '">' +
          (mobile ? '<span class="dev-notch" aria-hidden="true"></span>' : '<span class="dev-bar" aria-hidden="true"><i></i><i></i><i></i></span>') +
          '<span class="dev-screen"' + (item.bg && !mobile ? ' style="--shot-bg:' + esc(item.bg) + '"' : "") + '>' +
            '<img loading="eager" decoding="sync" fetchpriority="high" alt="' + esc(label) + '" src="' + esc(window.pfpShot(shot[1])) + '">' +
          "</span>" +
        "</button><figcaption>" + esc(tr(shot[0])) + "</figcaption></figure>";
    }).join("") + "</div>";
  }

  /* Gambar disiapkan sebelum dibutuhkan: saat tombol projek disentuh atau disorot,
     dan untuk projek di kiri-kanan yang sedang dibuka. Disimpan supaya tidak diunduh ulang. */
  var warmed = Object.create(null);
  function warm(index) {
    var item = items[(index + items.length) % items.length];
    if (!item) return;
    (item.gallery || []).forEach(function (shot) {
      var src = shot[1] && window.pfpShot(shot[1]);
      if (!src || warmed[src]) return;
      var im = new Image();
      im.decoding = "async";
      im.onerror = function () { delete warmed[src]; };
      im.src = src;
      if (im.decode) im.decode().catch(function () {});
      warmed[src] = im;
    });
  }
  function warmFrom(event) {
    var el = event.target && event.target.closest && event.target.closest("[data-id]");
    if (!el) return;
    var index = indexOfId(el.getAttribute("data-id"));
    if (index >= 0) warm(index);
  }
  ["pointerover", "touchstart", "focusin"].forEach(function (type) { document.addEventListener(type, warmFrom, { passive: true }); });
  [btnPrev, btnNext].forEach(function (button, i) {
    if (button) button.addEventListener("pointerover", function () { if (currentId != null) warm(indexOfId(currentId) + (i ? 2 : -2)); });
  });

  /* Selama detail menutupi layar penuh, halaman di belakangnya tidak perlu digambar. */
  var coverTimer = 0;
  function cover(on) {
    window.clearTimeout(coverTimer);
    if (!on) { page.style.visibility = ""; return; }
    coverTimer = window.setTimeout(function () { if (dt.classList.contains("open")) page.style.visibility = "hidden"; }, 700);
  }

  function renderDetail(index) {
    var item = items[index];
    var next = items[(index + 1) % items.length];
    var minutes = readingTime(item);

    counter.textContent = (window.pfpLang && window.pfpLang() === "en" ? "Project " : "Projek ") + (index + 1) + " / " + items.length;

    var shots = shotsHtml(item);
    dc.innerHTML =
      '<article class="art">' +
        '<header class="art-head">' +
          '<span class="eb">' + esc(tr(labelFor(item.category))) + " · ±" + minutes + " " + esc(tr("menit baca")) + "</span>" +
          '<h1 id="dt-title" tabindex="-1">' + esc(item.title) + "</h1>" +
        "</header>" +
        (shots ? '<div class="art-stage">' + shots + "</div>" : "") +
        "<aside>" +
          (item.tags ? '<p class="tags">' + esc(tr(item.tags)) + "</p>" : "") +
          metaHtml(item) +
          linksHtml(item) +
        "</aside>" +
        '<div class="body">' +
          (item.summary ? '<p class="sum">' + esc(tr(item.summary)) + "</p>" : "") +
          '<div class="rd" id="dg-text">' + renderBody(item.body) + "</div>" +
          (window.Diagram ? window.Diagram.section(item) : "") +
          '<button class="nx" id="nx" type="button"><small>' + esc(tr("Projek berikutnya")) + "</small> <span>" +
            esc(next.title) + ' <span aria-hidden="true">→</span></span></button>' +
        "</div>" +
      "</article>";

    var nextButton = $("#nx");
    if (nextButton) {
      nextButton.addEventListener("click", function () { openDetail(next.id, { focus: "title", replace: true }); });
    }
  }

  /* Pindah projek: isi baru masuk dari arah tujuan. */
  function enter(direction) {
    dc.classList.remove("in-next", "in-prev");
    void dc.offsetWidth;
    dc.classList.add(direction > 0 ? "in-next" : "in-prev");
  }

  /* Detail digambar ulang saat bahasa berganti. */
  document.addEventListener("pfp:lang", function () { if (currentId != null) renderDetail(indexOfId(currentId)); });

  function focusTitle() {
    var title = $("#dt-title");
    if (title) title.focus({ preventScroll: true });
  }

  function openDetail(id, options) {
    options = options || {};
    var index = indexOfId(id);
    if (index < 0) return;

    var wasOpen = dt.classList.contains("open");
    if (!wasOpen) {
      warm(index);
      lastFocus = document.activeElement;
      if ("inert" in page) page.inert = true;
      else page.setAttribute("aria-hidden", "true");
      document.body.classList.add("is-locked");
    }

    var from = wasOpen && currentId != null ? indexOfId(currentId) : -1;
    currentId = id;
    renderDetail(index);
    if (wasOpen && from >= 0 && from !== index) enter(options.dir || (index === (from + 1) % items.length ? 1 : -1));

    /* Tata letak isi dihitung dulu, baru gerak dimulai, supaya bingkai pertamanya tidak tersendat. */
    if (!wasOpen) void dt.offsetHeight;
    dt.classList.add("open");
    dt.setAttribute("aria-hidden", "false");
    if (!wasOpen) cover(true);
    window.setTimeout(function () { if (currentId === id) { warm(index + 1); warm(index - 1); } }, 250);
    dt.scrollTop = 0;
    document.title = items[index].title + " | " + BASE_TITLE;

    var url = window.pfpRoute.detailUrl(id);
    if (options.push && !wasOpen) {
      history.pushState({ detail: true }, "", url);
      pushedState = true;
    } else if (options.push || options.replace) {
      history.replaceState({ detail: true }, "", url);
    }

    if (!wasOpen || from !== index) document.dispatchEvent(new CustomEvent("pfp:projek", { detail: id }));

    if (options.focus === "title") focusTitle();
    else if (options.focus === false) { if (!dt.contains(document.activeElement)) focusTitle(); }
    else btnBack.focus({ preventScroll: true });
  }

  function closeDetail(fromHistory) {
    if (!dt.classList.contains("open")) return;
    closeLightbox();
    dc.classList.remove("in-next", "in-prev");

    cover(false);
    dt.classList.remove("open");
    dt.setAttribute("aria-hidden", "true");
    if ("inert" in page) page.inert = false;
    else page.removeAttribute("aria-hidden");
    document.body.classList.remove("is-locked");
    document.title = BASE_TITLE;
    var viewedId = currentId;
    currentId = null;

    if (!fromHistory) {
      if (pushedState) history.back();
      else history.replaceState(null, "", window.pfpRoute.listUrl());
    }
    pushedState = false;

    var viewedCard = viewedId ? $('.card[data-id="' + viewedId + '"]') : null;
    var target = viewedCard || (lastFocus && document.contains(lastFocus) ? lastFocus : null);
    if (target) {
      target.focus({ preventScroll: true });
      /* Navigasi riwayat ke alamat ber-hash membuat browser melepas fokus;
         pulihkan setelah navigasi selesai. */
      window.setTimeout(function () {
        if (!dt.classList.contains("open") && document.contains(target)) target.focus({ preventScroll: true });
      }, 80);
    }
    lastFocus = null;
  }

  function navigate(direction) {
    if (currentId == null) return;
    var index = (indexOfId(currentId) + direction + items.length) % items.length;
    openDetail(items[index].id, { focus: false, replace: true, dir: direction });
  }

  function trapFocus(event) {
    if (event.key !== "Tab" || !dt.classList.contains("open")) return;
    var focusables = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', dt)
      .filter(function (el) { return el.offsetParent !== null; });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  if (btnBack) btnBack.addEventListener("click", function () { closeDetail(false); });
  if (btnPrev) btnPrev.addEventListener("click", function () { navigate(-1); });
  if (btnNext) btnNext.addEventListener("click", function () { navigate(1); });

  if (dc) {
    dc.addEventListener("click", function (event) {
      var open = event.target.closest(".dev-open");
      if (open) { openLightbox(open.dataset.src, open.dataset.cap, open); return; }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (lightboxOpen()) {
      if (event.key === "Escape") { event.preventDefault(); closeLightbox(); }
      else if (event.key === "Tab") { event.preventDefault(); lbClose.focus(); }
      return;
    }
    if (!dt.classList.contains("open")) return;
    if (event.key === "Escape") { event.preventDefault(); closeDetail(false); return; }
    if (event.key === "ArrowRight") { event.preventDefault(); navigate(1); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); navigate(-1); }
    trapFocus(event);
  });

  /* Tombol Back/Forward browser dan tautan langsung ke satu projek */
  function syncFromLocation() {
    var id = window.pfpRoute.detailId();
    if (id) {
      if (indexOfId(id) >= 0) { openDetail(id, { focus: dt.classList.contains("open") ? false : undefined }); return; }
    }
    closeDetail(true);
  }
  window.addEventListener("popstate", syncFromLocation);

  /* ---------- Progress, scrollspy ---------- */
  var sections = $$(".ea-hero, .about, .ob, .ch, .gl, .sk, .ct");
  var navLinks = $$("[data-s]");

  function setActive(id) {
    navLinks.forEach(function (link) {
      var active = link.dataset.s === id;
      link.classList.toggle("on", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function updateSpy() {
    if (!sections.length) return;
    var probe = window.innerHeight * 0.35;
    var active = "";
    sections.forEach(function (section) {
      var rect = section.getBoundingClientRect();
      if (rect.top <= probe && rect.bottom > probe) active = section.id;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      active = sections[sections.length - 1].id;
    }
    setActive(active);
    window.pfpRoute.spy(active);
  }
  var scrollRaf = 0;
  function onScroll() {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = 0;
      updateSpy();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* Gambar rusak: pakai sampul huruf */
  document.addEventListener("error", function (event) {
    var img = event.target;
    if (!img || img.tagName !== "IMG" || !img.dataset.fallback) return;
    var fallback = img.dataset.fallback;
    img.removeAttribute("data-fallback");
    if (img.src !== fallback) img.src = fallback;
  }, true);

  /* ---------- Email selalu satu baris ---------- */
  function fitEmail() {
    var el = $("#email");
    if (!el || !el.textContent) return;
    var st = el.style;
    st.fontSize = "";
    var base = parseFloat(getComputedStyle(el).fontSize);
    /* Lebar tersedia diukur dengan huruf sangat kecil, supaya teks tidak ikut melebarkan kotaknya. */
    st.display = "block"; st.width = "100%"; st.justifySelf = "stretch"; st.alignSelf = "stretch"; st.fontSize = "1px";
    var cs = getComputedStyle(el), room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    st.display = ""; st.width = ""; st.justifySelf = ""; st.alignSelf = ""; st.fontSize = "";
    var range = document.createRange(); range.selectNodeContents(el);
    var need = range.getBoundingClientRect().width;
    if (room > 0 && need > room) st.fontSize = Math.floor(base * room / need * 98) / 100 + "px";
  }
  function fitEmailSoon() { window.requestAnimationFrame(fitEmail); }
  window.addEventListener("resize", fitEmailSoon);
  window.addEventListener("load", fitEmailSoon);
  if (document.fonts) {
    document.fonts.ready.then(fitEmailSoon);
    if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fitEmailSoon);
  }
  new MutationObserver(function () { setTimeout(fitEmail, 60); }).observe(htmlEl, { attributes: true, attributeFilter: ["data-l-kontak", "data-l-lebar", "data-lh", "data-ls"] });

  /* ---------- Mulai ---------- */
  document.title = BASE_TITLE;
  applyTheme(getStoredTheme() || htmlEl.getAttribute("data-theme"));
  renderStatic();
  fitEmailSoon();
  renderFilters();
  renderRows();
  updateSpy();
  /* Dipakai karusel unggulan dan galeri untuk membuka detail */
  window.openProject = function (id) { openDetail(id, { push: true }); };

  if (window.pfpRoute.detailId()) syncFromLocation();
})();

;
/* =========================================================
   Perilaku tambahan: pengalaman kerja, salin email, toast,
   dan kemunculan bagian saat digulir (satu gerakan pendek,
   dimatikan bila pengguna meminta gerak dikurangi).
   ========================================================= */
(function () {
  "use strict";

  var DATA = window.PORTFOLIO || {};
  var site = DATA.site || {};
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Toast ---------- */
  var toastEl = $("#toast");
  var toastTimer = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  /* ---------- Salin email ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-100px;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  var copyBtn = $("#copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      copyText(site.email || "").then(function () {
        toast("Email disalin: " + site.email);
        var old = copyBtn.textContent;
        copyBtn.textContent = "Tersalin";
        copyBtn.classList.add("ok");
        setTimeout(function () { copyBtn.textContent = old; copyBtn.classList.remove("ok"); }, 1800);
      }, function () { toast("Gagal menyalin. Salin manual: " + site.email); });
    });
  }

  /* ---------- Pengalaman kerja (dari LinkedIn) ---------- */
  (function renderExperience() {
    var list = $("#xp-list");
    var exp = Array.isArray(site.experience) ? site.experience : [];
    var box = $("#xp");
    if (!list || !exp.length) { if (box) box.hidden = true; return; }
    list.innerHTML = exp.map(function (x) {
      return '<li class="xp-item">' +
        '<span class="per">' + esc(x.period) + (x.span ? " · " + esc(x.span) : "") + "</span>" +
        "<h4>" + esc(x.role) + "</h4>" +
        '<p class="org">' + esc(x.org) + " · " + esc(x.type) + " · " + esc(x.place) + "</p>" +
        '<p class="tx">' + esc(x.text) + "</p>" +
        (x.skills && x.skills.length ? "<ul>" + x.skills.map(function (k) { return "<li>" + esc(k) + "</li>"; }).join("") + "</ul>" : "") +
        "</li>";
    }).join("");
  })();

  /* ---------- Muncul saat digulir: hanya judul bagian ---------- */
  if (!reduced && "IntersectionObserver" in window) {
    root.classList.add("fx");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    $$(".about-head, .side, .sk-head, .xp-title").forEach(function (el) {
      el.classList.add("rv");
      io.observe(el);
    });
  }
})();

;
/* =========================================================
   Galeri dokumentasi kegiatan (lomba dan lainnya): slide foto yang
   melebur lewat noise (WebGL), dari komponen Morph Gallery di
   prompt3.md, ditulis ulang dalam JavaScript biasa. Panah, thumbnail,
   geser jari, keyboard, dan putar otomatis sama dengan komponennya.

   Data dari window.PORTFOLIO.site.moments (lihat data.js). Detail
   kegiatan (judul, tanggal, tempat, hasil, cerita, label) tampil di
   bilah di bawah galeri, bukan di atas foto.

   Tekstur WebGL butuh gambar satu asal (atau header CORS): online tidak
   masalah. Dibuka langsung dari folder (file://), foto dimuat dari
   assets/js/slides-local.js (dibuat tools/build-local-gallery.py). Bila
   WebGL tetap gagal, galeri memakai pudar kabur bertahap sebagai cadangan.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var section = document.getElementById("galeri");
  var mount = document.getElementById("mg");
  if (!section || !mount) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var esc = function (v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };

  /* ---------- Slide: dokumentasi kegiatan ---------- */
  var slides = ((P.site || {}).moments || []).filter(function (m) { return m && m.src; }).map(function (m) {
    return {
      src: window.pfpShot(m.src), thumb: window.pfpThumb(m),
      title: m.title || "Kegiatan", date: m.date || "", place: m.place || "", badge: m.badge || "",
      desc: m.desc || "", tags: Array.isArray(m.tags) ? m.tags : [],
      alt: m.alt || m.title || "Dokumentasi kegiatan"
    };
  });
  var n = slides.length;


  /* ---------- Keadaan kosong: belum ada foto ---------- */
  if (!n) {
    mount.innerHTML = '<div class="mg-empty"><p>Dokumentasi lomba dan kegiatan sedang disiapkan.</p></div>';
    return;
  }

  /* ---------- DOM: galeri seperti komponen, detail kegiatan di bilah bawah ---------- */
  mount.innerHTML =
    '<section class="mg" id="mg-root" role="region" aria-roledescription="carousel" aria-label="Dokumentasi kegiatan" tabindex="0">' +
      '<div class="mg-stage" id="mg-stage">' +
        '<img class="mg-ph" id="mg-ph" alt="" width="1600" height="1000" decoding="async" draggable="false">' +
        '<canvas class="mg-canvas" id="mg-canvas" aria-hidden="true"></canvas>' +
        '<div class="mg-fb" id="mg-fb" hidden></div>' +
        '<div class="mg-spin" id="mg-spin" role="status"><i aria-hidden="true"></i><span id="mg-spin-t">Memuat foto</span></div>' +
        '<div class="mg-grad" aria-hidden="true"></div>' +
        (n > 1 ?
          '<button type="button" class="mg-arrow mg-prev" id="mg-prev" aria-label="Foto sebelumnya"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg></button>' +
          '<button type="button" class="mg-arrow mg-next" id="mg-next" aria-label="Foto berikutnya"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></button>' +
          '<ul class="mg-thumbs" id="mg-thumbs">' + slides.map(function (s, i) {
            return '<li><button type="button" class="mg-th" data-i="' + i + '" aria-label="Tampilkan ' + esc(s.title) + '" aria-current="false">' +
              '<img src="' + esc(s.thumb) + '" alt="" width="80" height="50" loading="lazy" decoding="async"></button></li>';
          }).join("") + "</ul>" : "") +
      '<article class="mg-detail" id="mg-detail">' +
        '<div class="mg-d-head">' +
          '<p class="mg-meta"><span id="mg-date"></span><span id="mg-place"></span></p>' +
          '<h3 id="mg-title">' + esc(slides[0].title) + '</h3>' +
          '<p class="mg-badge" id="mg-badge"></p>' +
        "</div>" +
        '<div class="mg-d-body"><p class="mg-desc" id="mg-desc"></p><ul class="mg-tags" id="mg-tags"></ul></div>' +
      "</article>" +
      "</div>" +
      '<span class="sr-only" id="mg-sr" aria-live="polite"></span>' +
    "</section>";

  var $ = function (id) { return document.getElementById(id); };
  var root = $("mg-root"), stage = $("mg-stage"), canvas = $("mg-canvas"), fb = $("mg-fb");
  var ph = $("mg-ph"), spin = $("mg-spin"), spinT = $("mg-spin-t"), detail = $("mg-detail");
  var thumbs = Array.prototype.slice.call(mount.querySelectorAll(".mg-th"));
  root.classList.add("mg-loading");

  /* ---------- Keadaan ---------- */
  var active = 0;        /* slide yang dipilih pengguna */
  var tuning = { duration: 1500, noiseScale: 3.5, edge: 0.15, drift: 0.5 };
  var failed = false;

  /* Indikator memuat: tampil bila menunggu lebih dari 200 ms, sehingga tidak berkedip */
  var spinTimer = 0;
  function spinOn(text, now) {
    root.classList.add("mg-loading");
    spinT.textContent = text || "Memuat foto";
    clearTimeout(spinTimer);
    if (now) { spin.classList.add("on"); return; }
    spinTimer = setTimeout(function () { spin.classList.add("on"); }, 200);
  }
  function spinOff() { clearTimeout(spinTimer); spin.classList.remove("on"); root.classList.remove("mg-loading"); }

  function setUI(i) {
    var sl = slides[i];
    $("mg-date").textContent = sl.date;
    $("mg-place").textContent = sl.place;
    $("mg-title").textContent = sl.title;
    $("mg-badge").textContent = sl.badge;
    $("mg-badge").hidden = !sl.badge;
    $("mg-desc").textContent = sl.desc;
    $("mg-desc").hidden = !sl.desc;
    $("mg-tags").innerHTML = sl.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    detail.classList.remove("swap"); void detail.offsetWidth; detail.classList.add("swap");
    ph.src = sl.thumb;
    $("mg-sr").textContent = sl.title + (sl.date ? ", " + sl.date : "") + (sl.place ? ", " + sl.place : "") + ". " + (i + 1) + " dari " + n;
    thumbs.forEach(function (b, k) { b.setAttribute("aria-current", k === i ? "true" : "false"); });
    var b = thumbs[i], strip = $("mg-thumbs");
    if (b && strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
    }
    if (failed) showFallback(i);
  }

  /* ---------- Cadangan tanpa shader ---------- */
  function showFallback(i) {
    if (!fb.children.length) {
      fb.innerHTML = slides.map(function (s, k) {
        return '<img src="' + esc(s.src) + '" alt="' + esc(s.alt) + '" width="1600" height="1000" decoding="async"' + (k ? ' loading="lazy"' : "") + ">";
      }).join("");
    }
    fb.hidden = false;
    canvas.hidden = true;
    ph.hidden = true;
    spinOff();
    Array.prototype.forEach.call(fb.children, function (im, k) {
      im.classList.toggle("on", k === i);
      im.setAttribute("aria-hidden", k === i ? "false" : "true");
    });
  }
  function fail() { failed = true; showFallback(active); }

  /* ---------- WebGL ---------- */
  var VERT = "attribute vec2 a_position;varying vec2 v_uv;void main(){v_uv=a_position*0.5+0.5;gl_Position=vec4(a_position,0.0,1.0);}";
  var FRAG = [
    "precision highp float;",
    "uniform sampler2D u_from;uniform sampler2D u_to;uniform float u_progress;uniform vec2 u_resolution;",
    "uniform float u_fromAspect;uniform float u_toAspect;uniform float u_scale;uniform float u_direction;uniform float u_edge;uniform float u_drift;",
    "varying vec2 v_uv;",
    "vec3 permute(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}",
    "float snoise(vec2 v){",
    "  const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);",
    "  vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);",
    "  vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);",
    "  vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.0);",
    "  vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));",
    "  vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);",
    "  m=m*m;m=m*m;",
    "  vec3 x=2.0*fract(p*C.www)-1.0;vec3 h=abs(x)-0.5;vec3 ox=floor(x+0.5);vec3 a0=x-ox;",
    "  m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);",
    "  vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;",
    "  return 130.0*dot(m,g);",
    "}",
    "float fbm(vec2 v){float value=0.0;float amplitude=0.5;for(int i=0;i<5;i++){value+=amplitude*snoise(v);v*=2.0;amplitude*=0.5;}return value;}",
    "vec2 mirror(vec2 uv){return 1.0-abs(1.0-mod(uv,2.0));}",
    "vec2 coverUV(vec2 uv,float imgAspect){",
    "  float canvasAspect=u_resolution.x/u_resolution.y;",
    "  vec2 scale=(canvasAspect>imgAspect)?vec2(1.0,imgAspect/canvasAspect):vec2(canvasAspect/imgAspect,1.0);",
    "  return mirror((uv-0.5)*scale+0.5);",
    "}",
    "void main(){",
    "  float adjusted=u_progress*(1.0+2.0*u_edge)-u_edge;",
    "  float noise=fbm(v_uv*u_scale+vec2(0.0,u_progress*u_direction))*0.5+0.5;",
    "  noise=smoothstep(0.0,2.0,length(texture2D(u_to,coverUV(v_uv,u_toAspect)).rgb)+noise);",
    "  float mixFactor=1.0-smoothstep(adjusted-u_edge,adjusted+u_edge,noise);",
    "  vec2 fromUV=coverUV(v_uv+vec2(0.0,noise*u_progress*u_drift*u_direction),u_fromAspect);",
    "  vec2 toUV=coverUV(v_uv+vec2(0.0,noise*(1.0-u_progress)*-0.5*u_drift*u_direction),u_toAspect);",
    "  gl_FragColor=mix(texture2D(u_from,fromUV),texture2D(u_to,toUV),mixFactor);",
    "}"
  ].join("\n");

  var easeInOutQuint = function (t) {
    var x = clamp(t, 0, 1);
    return x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2;
  };

  var gl = null, program = null, buffer = null, U = {};
  var textures = [], aspects = [], loading = [];
  var from = 0, to = 0, progress = 1, startedAt = 0, direction = 1;
  var raf = 0, dirty = true, disposed = false, firstDrawn = false;

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  function initGL() {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false }) || canvas.getContext("experimental-webgl");
    if (!gl) throw new Error("tanpa WebGL");
    var v = compile(gl.VERTEX_SHADER, VERT), f = compile(gl.FRAGMENT_SHADER, FRAG);
    program = gl.createProgram();
    gl.attachShader(program, v); gl.attachShader(program, f);
    gl.linkProgram(program);
    gl.deleteShader(v); gl.deleteShader(f);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["from", "to", "progress", "resolution", "fromAspect", "toAspect", "scale", "direction", "edge", "drift"].forEach(function (k) {
      U[k] = gl.getUniformLocation(program, "u_" + k);
    });
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.crossOrigin = "anonymous";
      im.decoding = "async";
      im.onload = function () { resolve(im); };
      im.onerror = function () { reject(new Error("gagal memuat " + src)); };
      im.src = (window.SLIDE_DATA && window.SLIDE_DATA[src]) || src;
    });
  }

  /* Tekstur dimuat sesuai kebutuhan dan dibuang bila terlalu jauh dari slide aktif */
  var MAX_TEX = window.matchMedia("(max-width: 760px)").matches ? 6 : 10;
  function evict() {
    var held = [];
    textures.forEach(function (t, i) { if (t) held.push(i); });
    if (held.length <= MAX_TEX) return;
    var dist = function (i) { var d = Math.abs(i - active); return Math.min(d, n - d); };
    held.filter(function (i) { return i !== from && i !== to && i !== active; })
      .sort(function (a, b) { return dist(b) - dist(a); })
      .slice(0, held.length - MAX_TEX)
      .forEach(function (i) { gl.deleteTexture(textures[i]); textures[i] = null; loading[i] = null; });
  }
  function ensure(i) {
    if (textures[i]) return Promise.resolve(true);
    if (loading[i]) return loading[i];
    loading[i] = loadImage(slides[i].src).then(function (im) {
      if (disposed || failed) return false;
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); /* gagal bila lintas asal */
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      textures[i] = tex;
      aspects[i] = im.naturalWidth / Math.max(im.naturalHeight, 1);
      evict();
      return true;
    }).catch(function () { loading[i] = null; return false; });
    return loading[i];
  }

  function resize() {
    if (!gl) return;
    var dpr = Math.min(window.devicePixelRatio || 1, window.pfpLite ? 1.25 : 2);
    var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h || (canvas.width === w && canvas.height === h)) return;
    canvas.width = w; canvas.height = h;
    gl.viewport(0, 0, w, h);
    dirty = true; kick();
  }

  function draw() {
    var ft = textures[from] || textures[to], tt = textures[to] || textures[from];
    if (!ft || !tt) return;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ft); gl.uniform1i(U.from, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tt); gl.uniform1i(U.to, 1);
    gl.uniform1f(U.progress, progress);
    gl.uniform2f(U.resolution, canvas.width, canvas.height);
    gl.uniform1f(U.fromAspect, aspects[from] || aspects[to] || 1);
    gl.uniform1f(U.toAspect, aspects[to] || aspects[from] || 1);
    gl.uniform1f(U.scale, tuning.noiseScale);
    gl.uniform1f(U.direction, direction);
    gl.uniform1f(U.edge, Math.max(tuning.edge, 0.001));
    gl.uniform1f(U.drift, tuning.drift);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!firstDrawn) { firstDrawn = true; canvas.classList.add("ready"); spinOff(); }
  }

  function frame() {
    raf = 0;
    if (disposed || failed) return;
    if (progress < 1) {
      var span = reduced ? 0 : Math.max(tuning.duration, 1);
      progress = span === 0 ? 1 : easeInOutQuint((performance.now() - startedAt) / span);
      dirty = true;
    }
    if (dirty) { dirty = false; try { draw(); } catch (e) { fail(); return; } }
    if (progress < 1) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !failed) raf = requestAnimationFrame(frame); }

  /* Memuat tekstur dengan percobaan ulang; gagal total baru pindah ke cadangan */
  function ensureRetry(i, tries) {
    return ensure(i).then(function (ok) {
      if (ok || failed || tries <= 0) return ok;
      return new Promise(function (r) { setTimeout(r, 900); }).then(function () { return ensureRetry(i, tries - 1); });
    });
  }
  /* Pramuat slide di sekitar yang aktif saat browser lengang, supaya perpindahan tidak menunggu */
  var warmTimer = 0;
  function warm() {
    clearTimeout(warmTimer);
    warmTimer = setTimeout(function () {
      if (failed || disposed) return;
      var order = [1, -1, 2, -2];
      (function next(k) {
        if (k >= order.length || failed || disposed) return;
        ensure(((active + order[k]) % n + n) % n).then(function () { next(k + 1); });
      })(0);
    }, 250);
  }

  /* Pindah ke slide i: tekstur dimuat dulu, baru dilebur */
  var seq = 0;
  function go(next) {
    next = ((next % n) + n) % n;
    if (next === active) return;
    var prevShown = progress < 1 ? to : active;
    active = next;
    setUI(active);
    if (failed) return;
    var mine = ++seq;
    if (!textures[next]) spinOn("Memuat foto");
    ensureRetry(next, 2).then(function (ok) {
      if (mine !== seq || disposed) return;
      spinOff();
      if (!ok) { if (!failed) fail(); return; }
      from = prevShown; to = next;
      var fwd = ((to - from + n) % n) * 2 <= n;
      direction = fwd ? 1 : -1;
      progress = 0; startedAt = performance.now();
      dirty = true; kick();
      warm();
    });
  }

  function start() {
    try { initGL(); } catch (e) { fail(); return; }
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
    canvas.addEventListener("webglcontextrestored", function () {
      textures = []; loading = []; firstDrawn = false;
      canvas.classList.remove("ready");
      spinOn("Memuat foto", true);
      try { initGL(); } catch (e) { fail(); return; }
      resize();
      ensureRetry(active, 2).then(function (ok) { if (!ok) { fail(); return; } from = to = active; progress = 1; dirty = true; kick(); warm(); });
    });
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas); else window.addEventListener("resize", resize);
    resize();
    spinOn("Memuat foto", true);
    ensureRetry(0, 2).then(function (ok) {
      if (!ok) { fail(); return; }
      from = to = 0; progress = 1; dirty = true; resize(); kick(); warm();
    });
  }

  /* ---------- Kontrol ---------- */
  if (n > 1) {
    $("mg-prev").addEventListener("click", function () { go(active - 1); });
    $("mg-next").addEventListener("click", function () { go(active + 1); });
    thumbs.forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.i); }); });
  }

  root.addEventListener("keydown", function (e) {
    if (e.target !== root) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
  });

  /* Geser lebih dari 48px untuk berpindah */
  var sx = null;
  stage.addEventListener("pointerdown", function (e) { sx = e.clientX; });
  stage.addEventListener("pointerup", function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 48) go(active + (dx < 0 ? 1 : -1));
  });
  stage.style.touchAction = "pan-y";

  /* Putar otomatis tiap 4,5 detik, seperti komponen: berhenti saat kursor atau fokus di galeri,
     saat tab tersembunyi, saat galeri di luar layar, dan selama foto dimuat. Mati bila pengguna
     meminta gerak dikurangi. */
  var paused = false, hidden = document.hidden, inView = false;
  root.addEventListener("mouseenter", function () { paused = true; });
  root.addEventListener("mouseleave", function () { paused = false; });
  root.addEventListener("focusin", function () { paused = true; });
  root.addEventListener("focusout", function () { paused = false; });
  document.addEventListener("visibilitychange", function () { hidden = document.hidden; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: 0.35 }).observe(root);
  } else inView = true;
  if (!reduced && n > 1) {
    window.setInterval(function () {
      if (!paused && !hidden && inView && progress >= 1 && !root.classList.contains("mg-loading")) go(active + 1);
    }, 4500);
  }

  /* Foto dan shader baru disiapkan saat galeri mendekati layar. */
  function boot() {
  setUI(0);
  if (location.protocol === "file:") {
    /* Dibuka dari folder: muat foto sebagai data: (tools/build-local-gallery.py) agar shader bisa membacanya */
    var sc = document.createElement("script");
    sc.src = "assets/js/slides-local.js";
    sc.onload = start;
    sc.onerror = start;
    document.head.appendChild(sc);
  } else start();
  }
  /* Diamati setelah semua bagian tergambar; sebelum itu galeri masih tampak dekat dengan atas halaman. */
  function watch() {
    if (!("IntersectionObserver" in window)) { boot(); return; }
    var near = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { near.disconnect(); boot(); } }, { rootMargin: "700px 0px" });
    near.observe(root);
  }
  if (document.readyState === "complete") watch(); else window.addEventListener("load", watch);
})();

;
/* =========================================================
   Etalase: seluruh projek dalam bagian tersendiri, dengan beberapa
   gaya. Gaya dibaca dari <html data-l-etalase> sehingga admin bisa
   menggantinya langsung di pratinjau. Isi diatur di site.showcase.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var section = document.getElementById("etalase");
  var root = document.getElementById("px");
  var mount = document.getElementById("px-rows");
  if (!section || !root || !mount) return;

  var C = (P.site || {}).showcase || {};
  var cats = P.categories || {};
  var all = Array.isArray(P.items) ? P.items : [];
  var list = all;
  if (C.source === "unggulan") {
    var ids = (((P.site || {}).featured) || []).map(function (f) { return f.id; });
    list = all.filter(function (x) { return ids.indexOf(x.id) >= 0; });
  } else if (C.source === "pilih" && Array.isArray(C.ids)) {
    list = all.filter(function (x) { return C.ids.indexOf(x.id) >= 0; });
  } else if (C.source && cats[C.source]) {
    list = all.filter(function (x) { return x.category === C.source; });
  }
  if (Number(C.limit) > 0) list = list.slice(0, Number(C.limit));
  if (!list.length) { section.hidden = true; return; }

  var html = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var esc = function (v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  var ROWS = clamp(Number(C.rows) || 3, 1, 4);
  var SPEED = { lambat: 0.6, sedang: 1, cepat: 1.8 }[C.speed] || 1;
  root.setAttribute("data-size", C.size || "sedang");
  root.setAttribute("data-cap", C.captions || "sorot");

  function monogram(title) {
    var w = String(title || "").replace(/[^\p{L}\p{N}\s.-]/gu, "").split(/[\s.-]+/).filter(Boolean);
    return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || "?")[0]).toUpperCase();
  }
  function accentOf(it) { return it.accent || (cats[it.category] || {}).color || "#3b6fd8"; }
  function labelOf(it) { return (cats[it.category] || {}).label || it.category || ""; }
  function media(it) {
    return it.cover
      ? '<img src="' + esc(window.pfpImg(it.cover)) + '" alt="" loading="lazy" decoding="async" draggable="false">'
      : '<span class="px-mono" style="background:linear-gradient(135deg,' + esc(accentOf(it)) + ',#171614)">' + esc(monogram(it.title)) + "</span>";
  }
  function card(it, copy) {
    return '<button type="button" class="px-card" data-id="' + esc(it.id) + '" style="--a:' + esc(accentOf(it)) + '"' + (copy ? ' tabindex="-1" aria-hidden="true"' : "") + ">" +
      media(it) + '<span class="px-ov"></span><span class="px-t"><b>' + esc(it.title) + "</b><small>" + esc(labelOf(it)) + "</small></span></button>";
  }
  function split(n) {
    var b = [];
    for (var r = 0; r < n; r++) b.push([]);
    list.forEach(function (it, i) { b[i % n].push(it); });
    return b.filter(function (x) { return x.length; });
  }

  var onScroll = null, current = null, widths = null, seen = true;
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  function render() {
    var style = html.getAttribute("data-l-etalase") || "miring";
    if (style === current) return;
    current = style;
    onScroll = null; widths = null;
    root.className = "px px-v-" + style;

    if (style === "miring" || style === "rata") {
      mount.innerHTML = '<div class="px-plane">' + split(ROWS).map(function (l) { return '<div class="px-row">' + l.map(function (it) { return card(it); }).join("") + "</div>"; }).join("") + "</div>";
      if (reduced) { root.classList.add("px-static"); return; }
      var plane = mount.firstChild, rows = Array.prototype.slice.call(plane.children);
      onScroll = function () {
        var vw = root.clientWidth, vh = window.innerHeight, rect = root.getBoundingClientRect();
        /* 0 saat bagian ini baru muncul di tepi bawah layar, 1 saat sudah lewat di tepi atas */
        var p = clamp((vh - rect.top) / (vh + rect.height), 0, 1);
        var q = clamp((p - 0.5) * SPEED + 0.5, 0, 1);
        var tilt = style === "miring" && !window.pfpLite ? 1 - clamp(p / 0.4, 0, 1) : 0;
        plane.style.transform = tilt ? "rotateX(" + (14 * tilt).toFixed(2) + "deg) translateY(" + (-40 * tilt).toFixed(1) + "px)" : "";
        plane.style.opacity = tilt ? (0.35 + 0.65 * (1 - tilt)).toFixed(3) : "";
        /* Lebar baris diukur sekali, bukan tiap bingkai gulir. */
        if (!widths) widths = rows.map(function (row) { return row.scrollWidth; });
        rows.forEach(function (row, i) {
          var w = widths[i], over = Math.max(0, w - vw + 80), x;
          if (!over) x = (vw - w) / 2 + (q - 0.5) * 56 * (i % 2 === 0 ? 1 : -1);
          else x = i % 2 === 0 ? -over * (1 - q) : -over * q;
          row.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
        });
      };
    } else if (style === "jalan") {
      mount.innerHTML = '<button type="button" class="px-pause" aria-pressed="false">Jeda gerak</button>' + split(ROWS).map(function (l, i) {
        var base = l; while (base.length < 6) base = base.concat(l);
        return '<div class="px-lane"><div class="px-row' + (i % 2 ? " rev" : "") + '" style="--dur:' + (base.length * 7 / SPEED).toFixed(0) + 's">' +
          base.map(function (it, k) { return card(it, k >= l.length); }).join("") + base.map(function (it) { return card(it, true); }).join("") + "</div></div>";
      }).join("");
    } else if (style === "kolom") {
      var n = window.innerWidth < 700 ? 2 : clamp(ROWS + 1, 2, 4);
      mount.innerHTML = '<div class="px-cols">' + split(n).map(function (l) { return '<div class="px-col">' + l.map(function (it) { return card(it); }).join("") + "</div>"; }).join("") + "</div>";
      if (reduced) { root.classList.add("px-static"); return; }
      var box = mount.firstChild, cols = Array.prototype.slice.call(box.children);
      onScroll = function () {
        var vh = window.innerHeight, rect = box.getBoundingClientRect();
        var p = clamp(((vh - rect.top) / (vh + rect.height) - 0.5) * SPEED + 0.5, 0, 1);
        cols.forEach(function (col, i) {
          var over = Math.max(0, col.scrollHeight - box.clientHeight);
          col.style.transform = "translate3d(0," + (-over * (i % 2 ? 1 - p : p)).toFixed(1) + "px,0)";
        });
      };
    } else if (style === "geser") {
      mount.innerHTML = '<div class="px-track">' + list.map(function (it) { return card(it); }).join("") + "</div>" +
        '<div class="px-nav"><button type="button" class="px-arrow" data-d="-1" aria-label="Geser ke kiri">' + ARROW + '</button><button type="button" class="px-arrow next" data-d="1" aria-label="Geser ke kanan">' + ARROW + "</button></div>";
    } else if (style === "sorot") {
      mount.innerHTML = '<div class="px-spot"><ul>' + list.map(function (it, i) {
        return '<li><button type="button" class="px-line' + (i ? "" : " on") + '" data-id="' + esc(it.id) + '" data-i="' + i + '"><span class="px-th">' + media(it) + "</span><b>" + esc(it.title) + "</b><small>" + esc(labelOf(it)) + "</small></button></li>";
      }).join("") + '</ul><div class="px-view" aria-hidden="true">' + list.map(function (it, i) { return '<figure class="' + (i ? "" : "on") + '">' + media(it) + "<figcaption>" + esc(it.summary || "") + "</figcaption></figure>"; }).join("") + "</div></div>";
      var show = function (e) {
        var b = e.target.closest(".px-line"); if (!b) return;
        Array.prototype.forEach.call(mount.querySelectorAll(".px-line"), function (x) { x.classList.toggle("on", x === b); });
        Array.prototype.forEach.call(mount.querySelectorAll(".px-view figure"), function (f, i) { f.classList.toggle("on", i === Number(b.dataset.i)); });
      };
      mount.firstChild.addEventListener("pointerover", show);
      mount.firstChild.addEventListener("focusin", show);
    } else if (style === "nama") {
      mount.innerHTML = '<ul class="px-names">' + list.map(function (it) {
        return '<li><button type="button" class="px-name" data-id="' + esc(it.id) + '" style="--a:' + esc(accentOf(it)) + '"><b>' + esc(it.title) + "</b><small>" + esc(labelOf(it)) + "</small></button></li>";
      }).join("") + "</ul>";
    } else {
      /* kisi, dinding, tumpuk, akordeon: kartu yang sama, disusun lewat CSS */
      var use = (style === "tumpuk" || style === "akordeon") && !Number(C.limit) ? list.slice(0, 8) : list;
      mount.innerHTML = '<div class="px-flow">' + use.map(function (it, i) { return card(it).replace('style="', 'style="--i:' + i + ";"); }).join("") + "</div>";
    }
    request();
  }

  mount.addEventListener("click", function (e) {
    var pause = e.target.closest(".px-pause");
    if (pause) {
      var on = pause.getAttribute("aria-pressed") !== "true";
      pause.setAttribute("aria-pressed", String(on)); pause.textContent = on ? "Jalankan gerak" : "Jeda gerak";
      root.classList.toggle("px-paused", on); return;
    }
    var arrow = e.target.closest(".px-arrow");
    if (arrow) { var t = mount.querySelector(".px-track"); t.scrollBy({ left: Number(arrow.dataset.d) * t.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" }); return; }
    var c = e.target.closest("[data-id]");
    if (c && window.openProject) window.openProject(c.dataset.id);
  });

  var ticking = false;
  function request() { if (seen && !ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; if (onScroll) onScroll(); }); } }
  window.addEventListener("scroll", request, { passive: true });
  function remeasure() { widths = null; request(); }
  window.addEventListener("resize", remeasure);
  window.addEventListener("load", remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  /* Di luar layar tidak ada yang dihitung. */
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; request(); }, { rootMargin: "200px 0px" }).observe(section);
  new MutationObserver(function () { root.classList.remove("px-static"); render(); }).observe(html, { attributes: true, attributeFilter: ["data-l-etalase"] });
  render();
})();

;
/* =========================================================
   Unggulan: projek pilihan ditampilkan di dalam bingkai monitor
   dan ponsel. Berpindah hanya lewat panah, thumbnail, keyboard,
   atau geser jari. Halaman tidak ditahan saat digulir.
   Pergantian memakai gsap (CDN) untuk ayunan perangkat, sapuan
   judul, dan busur warna. Tanpa gsap, pergantian instan.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var mount = document.getElementById("ob-mount");
  var section = document.getElementById("unggulan");
  var byId = {};
  (P.items || []).forEach(function (x) { byId[x.id] = x; });

  function small(src) { return window.pfpShot(src); }
  var list = (((P.site || {}).featured || []).map(function (f) {
    var it = byId[f.id];
    if (!it) return null;
    var pick = function (name) {
      var g = (it.gallery || []).filter(function (x) { return x[0] === name; })[0];
      return g ? g[1] : "";
    };
    var stack = ((it.meta || []).filter(function (m) { return m[0] === "Stack"; })[0] || [0, ""])[1];
    var clean = function (t) { return String(t).replace(/`/g, "").replace(/\*\*/g, "").replace(/^-\s+/, "").trim(); };
    var body = it.body || [];
    var lead = body.filter(function (t) { return !/^(##|- )/.test(t); })[0] || it.summary;
    var points = body.filter(function (t) { return /^- /.test(t); }).slice(0, 3).map(clean);
    var meta = (it.meta || []).filter(function (m) { return m[0] !== "Stack"; });
    return {
      id: it.id, title: it.title, line1: f.line1, line2: f.line2, eyebrow: f.eyebrow,
      desktop: small(pick("Desktop") || it.cover), mobile: small(pick("Mobile")),
      summary: it.summary, lead: clean(lead), points: points, meta: meta, accent: it.accent || "#6a9cff",
      stack: stack.split(",").map(function (s) { return s.trim(); }).filter(Boolean),
      link: (it.links || [])[0]
    };
  })).filter(Boolean);
  if (!mount || list.length < 2) { if (section) section.hidden = true; return; }

  var n = list.length;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsapLoading = false;
  function loadGsap() {
    if (window.gsap || gsapLoading || reduced) return;
    gsapLoading = true;
    var s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js";
    s.crossOrigin = "anonymous";
    s.async = true;
    document.head.appendChild(s);
  }
  if (!reduced && section) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { loadGsap(); io.disconnect(); }
      }, { rootMargin: "450px 0px" });
      io.observe(section);
    } else {
      window.addEventListener("load", loadGsap, { once: true });
    }
  }
  var esc = function (v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  var pad = function (i) { return String(i + 1).padStart(2, "0"); };

  /* ---------- Busur warna di belakang perangkat ---------- */
  var CX = 640, CY = 270, R = 215, W = 120;
  var REST = [[150, 400], [130, 430], [170, 390], [140, 420]];
  var SWEEP = [95, 470];
  function arcPath(a0, a1) {
    var steps = 48, outer = [], inner = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps, a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
      var h = (W / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
      var c = Math.cos(a), s = Math.sin(a);
      outer.push((CX + c * (R + h)).toFixed(1) + " " + (CY + s * (R + h)).toFixed(1));
      inner.push((CX + c * (R - h)).toFixed(1) + " " + (CY + s * (R - h)).toFixed(1));
    }
    return "M" + outer.join("L") + "L" + inner.reverse().join("L") + "Z";
  }
  function fit(chars, max, width, em) { return Math.min(max, width / (Math.max(1, chars) * em)); }

  /* ---------- DOM ---------- */
  mount.innerHTML =
    '<div class="ob-wrap" id="ob-root" role="region" aria-roledescription="carousel" aria-label="Projek unggulan" tabindex="0">' +
    '<div class="ob-head"><div class="sk-head">' +
    '<h2 id="unggulan-title">' + esc(((window.SITE_ACTIVE || {}).text || {}).h_unggulan || "Unggulan") + '</h2>' +
    "</div>" +
    '<div class="ob-ctl"><div class="ob-dots" role="tablist" aria-label="Pilih projek">' + list.map(function (d, i) {
      return '<button type="button" role="tab" class="ob-dot" data-i="' + i + '" style="--a:' + esc(d.accent) + '" aria-label="' + esc(d.title) + '"><i></i></button>';
    }).join("") + "</div>" +
    '<button type="button" class="ob-arrow" id="ob-prev" aria-label="Projek sebelumnya"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button type="button" class="ob-arrow" id="ob-next" aria-label="Projek berikutnya"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div>' +

    '<div class="ob-stage" id="ob-stage">' +
    '<svg class="ob-arc" viewBox="0 0 960 540" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><path id="ob-arcp"></path></svg>' +

    '<div class="ob-copy">' + list.map(function (d) {
      return '<div class="ob-item" aria-hidden="true"><p class="ob-eye">' + esc(d.eyebrow) + "</p>" +
        '<h3 class="ob-h"><span class="ob-t1" style="font-size:' + fit(d.line1.length, 54, 400, 0.7).toFixed(1) + 'px"><b>' + esc(d.line1) + "</b></span>" +
        '<span class="ob-t2" style="font-size:' + fit(d.line2.length, 64, 400, 0.82).toFixed(1) + 'px"><b>' + esc(d.line2) + "</b></span></h3>" +
        '<p class="ob-sum">' + esc(d.lead) + "</p>" +
        (d.points.length ? '<ul class="ob-pts">' + d.points.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
        (d.meta.length ? '<dl class="ob-meta">' + d.meta.map(function (m) { return "<div><dt>" + esc(m[0]) + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl>" : "") +
        '<ul class="ob-stack">' + d.stack.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
        '<div class="ob-acts"><button type="button" class="ob-go" data-id="' + esc(d.id) + '">Lihat detail</button>' +
        (d.link ? '<a class="ob-live" href="' + esc(d.link[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(d.link[0]) + " ↗</a>" : "") +
        "</div></div>";
    }).join("") + "</div>" +

    '<div class="ob-devs" id="ob-devs">' + list.map(function (d) {
      return '<div class="ob-dev" aria-hidden="true">' +
        '<div class="mon"><div class="mon-bezel"><span class="mon-cam"></span><div class="mon-screen"><img src="' + esc(d.desktop) + '" alt="Tampilan desktop ' + esc(d.title) + '" loading="lazy" decoding="async" draggable="false"></div></div>' +
        '<div class="mon-neck"></div><div class="mon-base"></div></div>' +
        (d.mobile ? '<div class="ph"><div class="ph-bezel"><div class="ph-inner"><span class="ph-isl"></span><div class="ph-screen"><img src="' + esc(d.mobile) + '" alt="Tampilan ponsel ' + esc(d.title) + '" loading="lazy" decoding="async" draggable="false"></div><span class="ph-home"></span></div></div></div>' : "") +
        "</div>";
    }).join("") + "</div></div>" +
    '<p class="ob-sr" id="ob-sr" aria-live="polite"></p></div>';

  var $ = function (s) { return mount.querySelector(s); };
  var root = $("#ob-root"), arcP = $("#ob-arcp"), srEl = $("#ob-sr");
  var items = [].slice.call(mount.querySelectorAll(".ob-item"));
  var devs = [].slice.call(mount.querySelectorAll(".ob-dev"));
  var thumbs = [].slice.call(mount.querySelectorAll(".ob-dot"));

  var index = 0, shown = -1, dir = 1, tl = null, pending = null;
  var arc = { a0: 0, a1: 0 };
  function drawArc() { arcP.setAttribute("d", arcPath(arc.a0, arc.a1)); }
  function vis(el, on) { el.style.visibility = on ? "visible" : "hidden"; el.style.opacity = on ? "1" : "0"; }
  function parts(i) {
    var c = items[i], d = devs[i];
    return {
      copy: c, dev: d,
      eye: c.querySelector(".ob-eye"),
      lines: [].slice.call(c.querySelectorAll(".ob-t1 b, .ob-t2 b")),
      rest: [].slice.call(c.querySelectorAll(".ob-sum, .ob-pts, .ob-meta, .ob-stack, .ob-acts")),
      mon: d.querySelector(".mon"), ph: d.querySelector(".ph")
    };
  }
  function devPieces(x) { return [x.mon, x.ph].filter(Boolean); }

  function chrome(to) {
    items.forEach(function (el, i) { el.setAttribute("aria-hidden", i !== to); el.inert = i !== to; });
    devs.forEach(function (el, i) { el.setAttribute("aria-hidden", i !== to); });
    thumbs.forEach(function (t, i) {
      t.setAttribute("aria-selected", i === to);
      if (i === to) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
    });
    $("#ob-prev").disabled = to === 0;
    $("#ob-next").disabled = to === n - 1;
    srEl.textContent = "Projek " + (to + 1) + " dari " + n + ": " + list[to].title;
  }

  /* Urutan: konten lama keluar (searah gerak), jeda singkat, konten baru masuk.
     Monitor, ponsel, judul, dan teks masuk bertahap agar terasa berlapis. */
  function swap(to) {
    var from = shown, rest = REST[to % REST.length], tint = list[to].accent;
    var g = window.gsap;
    chrome(to);
    var b = parts(to);
    if (!g || from === -1 || from === to || reduced) {
      for (var i = 0; i < n; i++) if (i !== to) { var p = parts(i); vis(p.copy, false); vis(p.dev, false); }
      vis(b.copy, true); vis(b.dev, true);
      arc.a0 = rest[0]; arc.a1 = rest[1]; drawArc(); arcP.style.fill = tint;
      shown = to;
      return;
    }
    var a = parts(from), d = dir, X = 64;
    var textOut = [a.eye].concat(a.rest);
    tl = g.timeline({
      defaults: { overwrite: "auto" },
      onComplete: function () {
        tl = null;
        if (pending !== null && pending !== index) { var t = pending; pending = null; go(t); } else pending = null;
      }
    });
    /* Keluar */
    tl.to(textOut, { autoAlpha: 0, x: -20 * d, duration: 0.28, ease: "power2.in", stagger: 0.025 }, 0)
      .to(a.lines, { yPercent: -115, duration: 0.38, ease: "power2.in", stagger: 0.05 }, 0)
      .to(a.mon, { x: -X * d, autoAlpha: 0, scale: 0.97, duration: 0.42, ease: "power2.in" }, 0.02);
    if (a.ph) tl.to(a.ph, { x: -X * 1.8 * d, autoAlpha: 0, duration: 0.38, ease: "power2.in" }, 0);
    tl.set([a.copy, a.dev], { autoAlpha: 0 }, 0.46)
      .set(textOut.concat(a.lines, devPieces(a)), { clearProps: "transform,opacity,visibility" }, 0.46);
    /* Masuk */
    tl.set([b.copy, b.dev], { autoAlpha: 1 }, 0.4)
      .fromTo(b.mon, { x: X * d, autoAlpha: 0, scale: 0.97 }, { x: 0, autoAlpha: 1, scale: 1, duration: 0.85, ease: "power3.out" }, 0.4);
    if (b.ph) tl.fromTo(b.ph, { x: X * 1.8 * d, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out" }, 0.52);
    tl.fromTo(b.eye, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.46)
      .fromTo(b.lines, { yPercent: 115 }, { yPercent: 0, duration: 0.8, ease: "power3.out", stagger: 0.09 }, 0.5)
      .fromTo(b.rest, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08 }, 0.66);
    /* Busur warna ikut meregang lalu menetap. Di ponsel hanya berganti warna: menggambar ulang busur tiap bingkai terlalu berat. */
    if (window.pfpLite) { arc.a0 = rest[0]; arc.a1 = rest[1]; drawArc(); tl.set(arcP, { fill: tint }, 0.4); }
    else tl.to(arc, { a0: SWEEP[0], a1: SWEEP[1], duration: 0.55, ease: "power2.inOut", onUpdate: drawArc }, 0)
      .to(arc, { a0: rest[0], a1: rest[1], duration: 0.9, ease: "power3.out", onUpdate: drawArc }, 0.5)
      .to(arcP, { fill: tint, duration: 1, ease: "power1.inOut" }, 0.1);
    shown = to;
  }

  function go(to, d) {
    if (to < 0 || to > n - 1 || to === index) return;
    /* Klik beruntun: percepat animasi yang berjalan, lalu lanjut ke tujuan terakhir */
    if (tl) { pending = to; tl.timeScale(3.2); index = shown; return; }
    dir = d || (to > index ? 1 : -1);
    index = to;
    swap(to);
  }

  $("#ob-prev").addEventListener("click", function () { go(index - 1, -1); });
  $("#ob-next").addEventListener("click", function () { go(index + 1, 1); });
  thumbs.forEach(function (t) { t.addEventListener("click", function () { go(+t.dataset.i); }); });
  mount.addEventListener("click", function (e) {
    var b = e.target.closest(".ob-go");
    if (b && window.openProject) window.openProject(b.dataset.id);
  });
  root.addEventListener("keydown", function (e) {
    if (e.target !== root) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, -1); }
  });

  /* Geser jari di seluruh panggung (perangkat dan teks); gulir vertikal tetap milik halaman */
  var sw = null, devsEl = $("#ob-stage");
  devsEl.addEventListener("pointerdown", function (e) { sw = { x: e.clientX, y: e.clientY }; });
  devsEl.addEventListener("pointerup", function (e) {
    if (!sw || e.target.closest("button, a")) { sw = null; return; }
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    sw = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  devsEl.addEventListener("pointercancel", function () { sw = null; });

  swap(0);

  /* Panjang judul berbeda tiap bahasa. */
  document.addEventListener("pfp:lang", function () {
    items.forEach(function (el) {
      var a = el.querySelector(".ob-t1"), b = el.querySelector(".ob-t2");
      if (a) a.style.fontSize = fit(a.textContent.length, 54, 400, 0.7).toFixed(1) + "px";
      if (b) b.style.fontSize = fit(b.textContent.length, 64, 400, 0.82).toFixed(1) + "px";
    });
  });
})();

;
/* =========================================================
   Susunan tambahan yang butuh elemen sendiri: Unggulan (bertumpuk,
   studi kasus), Galeri (kisi, polaroid, pita film), Pengalaman yang
   bisa dibuka tutup, dan Keahlian dengan projek sebagai bukti.
   Aktif lewat atribut data-l-* di <html>, jadi bisa diganti langsung.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var S = P.site || {};
  var items = P.items || [];
  var html = document.documentElement;
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function attr(k) { return html.getAttribute("data-l-" + k) || ""; }
  var byId = {};
  items.forEach(function (x) { byId[x.id] = x; });

  /* ---------- Unggulan: daftar studi kasus ---------- */
  function featured() {
    var sec = document.getElementById("unggulan");
    if (!sec || document.getElementById("ob-alt") || !/^(tumpuk|kasus)$/.test(attr("unggulan"))) return;
    var list = (S.featured || []).map(function (f) {
      var it = byId[f.id];
      return it ? { id: it.id, title: it.title, eyebrow: f.eyebrow || "", lead: f.lead || it.summary || "", stack: f.stack || [], points: f.points || [], link: (it.links || [])[0], img: f.desktop || it.cover || "", accent: it.accent || "" } : null;
    }).filter(Boolean);
    if (!list.length) return;
    var box = document.createElement("div");
    box.id = "ob-alt";
    box.innerHTML = '<h2 class="alt-h">' + esc(((window.SITE_ACTIVE || {}).text || {}).h_unggulan || "Unggulan") + "</h2>" + list.map(function (d, i) {
      return '<article class="alt-case" style="--i:' + i + (d.accent ? ";--a:" + esc(d.accent) : "") + '"><div class="alt-copy"><p class="alt-eye">' + esc(d.eyebrow) + "</p><h3>" + esc(d.title) + "</h3><p>" + esc(d.lead) + "</p>" +
        (d.points.length ? '<ul class="alt-pts">' + d.points.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "") +
        (d.stack.length ? "<ul>" + d.stack.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "") +
        '<div class="alt-acts">' + (d.link && /^https?:/.test(d.link[1]) ? '<a class="alt-live" href="' + esc(d.link[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(d.link[0]) + "</a>" : "") +
        '<button type="button" class="alt-go" data-id="' + esc(d.id) + '">Lihat detail</button></div></div>' +
        (d.img ? '<img src="' + esc(window.pfpShot(d.img)) + '" alt="' + esc("Tampilan " + d.title) + '" loading="lazy" decoding="async">' : "") + "</article>";
    }).join("");
    sec.appendChild(box);
  }

  /* ---------- Galeri: semua foto sekaligus ---------- */
  function gallery() {
    var sec = document.getElementById("galeri");
    if (!sec || document.getElementById("gl-alt") || !/^(kisi|polaroid|pita)$/.test(attr("galeri"))) return;
    var list = (S.moments || []).filter(function (m) { return m && m.src; });
    if (!list.length) return;
    var box = document.createElement("div");
    box.id = "gl-alt";
    box.innerHTML = '<ul class="alt-photos">' + list.map(function (m, i) {
      var sub = [m.date, m.place].filter(Boolean).join(" · ");
      return '<li style="--i:' + i + '"><button type="button" data-n="' + i + '"><img src="' + esc(window.pfpThumb(m)) + '" alt="' + esc(m.alt || m.title || "Dokumentasi kegiatan") + '" loading="lazy" decoding="async"><span><b>' + esc(m.title || "Kegiatan") + "</b><small>" + esc(sub) + "</small></span></button></li>";
    }).join("") + '</ul><dialog class="alt-dlg" aria-label="Foto kegiatan"><button type="button" class="alt-close">Tutup</button><img alt=""><h3></h3><p></p></dialog>';
    sec.appendChild(box);
    var dlg = box.querySelector("dialog");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-n]");
      if (b) {
        var m = list[Number(b.dataset.n)], im = dlg.querySelector("img");
        im.src = m.src; im.alt = m.alt || m.title || "";
        dlg.querySelector("h3").textContent = m.title || "";
        dlg.querySelector("p").textContent = [[m.date, m.place, m.badge].filter(Boolean).join(" · "), m.desc].filter(Boolean).join(". ");
        if (dlg.showModal) dlg.showModal();
      } else if (e.target.closest(".alt-close") || e.target === dlg) dlg.close();
    });
  }

  /* ---------- Pengalaman: baris yang dibuka tutup ---------- */
  function experience() {
    if (attr("pengalaman") !== "lipat") return;
    Array.prototype.forEach.call(document.querySelectorAll(".xp-item"), function (item, i) {
      if (item.querySelector(".xp-toggle")) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "xp-toggle";
      b.setAttribute("aria-expanded", String(i === 0)); b.textContent = i === 0 ? "Tutup rincian" : "Buka rincian";
      if (i === 0) item.classList.add("open");
      b.addEventListener("click", function () {
        var on = item.classList.toggle("open");
        b.setAttribute("aria-expanded", String(on)); b.textContent = on ? "Tutup rincian" : "Buka rincian";
      });
      item.appendChild(b);
    });
  }

  /* ---------- Keahlian: projek yang memakainya (dicocokkan dari label tiap projek) ---------- */
  function proofs() {
    if (attr("keahlian") !== "bukti") return;
    var norm = function (s) { return " " + String(s).toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim() + " "; };
    var tagged = items.map(function (it) { return { it: it, tags: String(it.tags || "").split(/[·,|]/).map(norm).filter(function (t) { return t.trim(); }) }; });
    Array.prototype.forEach.call(document.querySelectorAll(".sk-panel li"), function (li) {
      if (li.querySelector(".sk-proof")) return;
      var key = norm(li.textContent);
      var hit = tagged.filter(function (x) { return x.tags.some(function (t) { return key.indexOf(t) >= 0; }); }).slice(0, 4);
      if (!hit.length) return;
      var span = document.createElement("span");
      span.className = "sk-proof";
      hit.forEach(function (x) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = x.it.title;
        b.addEventListener("click", function () { if (window.openProject) window.openProject(x.it.id); });
        span.appendChild(b);
      });
      li.appendChild(span);
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".alt-go");
    if (b && window.openProject) window.openProject(b.dataset.id);
  });
  function run() { featured(); gallery(); experience(); proofs(); }
  new MutationObserver(run).observe(html, { attributes: true, attributeFilter: ["data-l-unggulan", "data-l-galeri", "data-l-pengalaman", "data-l-keahlian"] });
  run();
})();

;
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

;
/* =========================================================
   Gaya beranda selain "klasik". Dipilih lewat site.hero.style.
   Satu susunan elemen, ditata ulang oleh heroes.css. Menu memakai
   header situs, jadi sama di semua gaya.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var S = P.site || {};
  var H = S.hero || {};
  var TXT = (window.SITE_ACTIVE || {}).text || {};
  var root = document.getElementById("atas");
  if (!root || !H.style || /^(papan|referensi)$/.test(H.style)) return; /* disusun papan.js atau referensi.js */

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var show = H.show || {};
  function on(k) { return show[k] !== false; }

  var name = String(S.name || S.shortName || "").trim();
  var parts = name.split(/\s+/).filter(Boolean);
  var first = parts[0] || "", last = parts.length > 1 ? parts[parts.length - 1] : "";
  var roles = (H.roles || []).filter(Boolean);
  var about = (S.about || []).filter(Boolean);
  var photos = (H.photos || []).filter(function (x) { return x && x.src; });
  var notes = (H.notes || []).filter(Boolean);

  var html = '<div class="h2-wrap">' +
    '<h1 class="h2-name" aria-label="' + esc(name) + '"><span class="h2-n1" aria-hidden="true">' + esc(first) + "</span>" + (last ? '<span class="h2-n2" aria-hidden="true">' + esc(last) + "</span>" : "") + "</h1>" +
    (on("photo") && S.photo ? '<figure class="h2-photo"><img src="' + esc(S.photo) + '" alt="' + esc("Foto " + name) + '" width="1200" height="1500" decoding="async" fetchpriority="high"></figure>' : "") +
    '<div class="h2-about">' + (roles.length ? '<p class="h2-roles">' + roles.map(function (r) { return "<span>" + esc(r) + "</span>"; }).join('<i aria-hidden="true">/</i>') + "</p>" : "") +
    (on("about") ? about.map(function (t) { return '<p class="h2-text">' + esc(t) + "</p>"; }).join("") : "") +
    (on("buttons") ? '<p class="h2-acts"><a class="h2-btn" href="#projek">' + esc(TXT.hero_btn1 || "Lihat projek") + '</a><a class="h2-btn ghost" href="#kontak" data-t="hero_btn2">' + esc(TXT.hero_btn2 || "Hubungi saya") + "</a></p>" : "") + "</div>" +
    (on("socials") ? '<ul class="h2-socials" aria-label="Media sosial">' + (S.socials || []).map(function (s) {
      return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + "</a></li>";
    }).join("") + "</ul>" : "") +
    (on("slides") && photos.length ? '<figure class="h2-slides" aria-label="Foto dokumentasi kegiatan">' + photos.map(function (p, i) {
      return '<img ' + (i < 2 ? "src" : "data-src") + '="' + esc(p.src) + '" alt="' + esc(p.alt || "") + '"' + (i ? "" : ' class="on"') + ' decoding="async" draggable="false">';
    }).join("") + "</figure>" : "") +
    (on("note") && notes.length ? '<aside class="h2-note"><p class="h2-note-t">' + esc(H.noteTitle || "Catatan singkat") + '</p><p class="h2-note-b" aria-live="polite">' + esc(notes[0]) + "</p>" +
      (notes.length > 1 ? '<button type="button" class="h2-note-n">Catatan berikutnya</button>' : "") + "</aside>" : "") +
    "</div>";

  /* Hasil build menyiapkan halaman untuk beranda Klasik; gaya lain memakai bilah atas biasa. */
  document.body.classList.remove("ea-on", "ea-past");
  root.className = "h2 h2-" + String(H.style).replace(/[^a-z]/g, "");
  root.setAttribute("aria-label", name || "Beranda");
  root.innerHTML = html;
  ["photo", "slides", "note"].forEach(function (k) { if (!root.querySelector(".h2-" + k)) root.classList.add("no-" + k); });
  if (window.parent !== window) root.classList.add("h2-instant");

  /* Nama mengisi lebar kolomnya: ukuran dihitung dari baris terpanjang, dibatasi --h2-max. */
  var title = root.querySelector(".h2-name");
  function fit() {
    var spans = Array.prototype.slice.call(title.children);
    title.style.fontSize = "100px";
    var widths = spans.map(function (s) { return s.getBoundingClientRect().width; });
    /* Bila baris-baris nama berdampingan (gaya sampul), yang dihitung jumlahnya. */
    var widest = getComputedStyle(spans[0]).display === "inline-block" ? widths.reduce(function (a, b) { return a + b + 40; }, 0) : Math.max.apply(null, widths);
    var cs = getComputedStyle(title), avail = title.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (!widest || !avail) return;
    var size = 100 * avail / widest;
    var byHeight = parseFloat(cs.getPropertyValue("--h2-vh")) || 0.24;
    size = Math.min(size, window.innerHeight * byHeight);
    var scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z-name")) || 1;
    size *= scale;
    title.style.fontSize = Math.floor(size) + "px";
    /* Di layar lebar beranda diusahakan pas satu layar: nama dan potret dikecilkan bertahap. */
    root.style.removeProperty("--h2-shrink");
    if (window.innerWidth >= 900) {
      var room = window.innerHeight - 61, k = 1;
      while (root.offsetHeight > room + 1 && k > 0.55) {
        k -= 0.05;
        root.style.setProperty("--h2-shrink", k.toFixed(2));
        title.style.fontSize = Math.floor(size * k) + "px";
      }
    }
  }
  fit();
  /* Bilah alamat ponsel yang muncul dan hilang saat menggulir mengubah tinggi saja: tidak perlu hitung ulang. */
  var lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.pfpLite && window.innerWidth === lastW) return;
    lastW = window.innerWidth; fit();
  });
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fit); setTimeout(fit, 1200); }
  window.addEventListener("load", fit);
  document.addEventListener("pfp:lang", fit);

  /* Foto dokumentasi berganti sendiri; berhenti saat disorot atau gerak dikurangi. */
  var slides = root.querySelectorAll(".h2-slides img"), si = 0, hold = false;
  if (slides.length > 1 && !reduced) {
    var box = root.querySelector(".h2-slides"), stopped = false;
    var pause = document.createElement("button");
    pause.type = "button"; pause.className = "h2-pause"; pause.textContent = "Jeda foto"; pause.setAttribute("aria-pressed", "false");
    pause.addEventListener("click", function () { stopped = !stopped; pause.setAttribute("aria-pressed", String(stopped)); pause.textContent = stopped ? "Putar foto" : "Jeda foto"; });
    box.appendChild(pause);
    box.addEventListener("pointerenter", function () { hold = true; });
    box.addEventListener("pointerleave", function () { hold = false; });
    setInterval(function () {
      if (hold || stopped || document.hidden) return;
      slides[si].classList.remove("on"); si = (si + 1) % slides.length; slides[si].classList.add("on");
      var after = slides[(si + 1) % slides.length];
      if (after.dataset.src && !after.getAttribute("src")) after.src = after.dataset.src;
    }, 4200);
  }
  var next = root.querySelector(".h2-note-n"), ni = 0;
  if (next) next.addEventListener("click", function () { ni = (ni + 1) % notes.length; root.querySelector(".h2-note-b").textContent = notes[ni]; });
})();

;
/* =========================================================
   Gaya beranda "papan" (site.hero.style = "papan"): tiap bagian menjadi
   satu papan, seperti layar menu. Beranda, Profil, Rekap projek, dan
   Kontak disusun di sini; bagian lain memakai susunan bawaan dan
   ditata oleh papan.css. Ikon teknologi: Simple Icons (CC0).
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {}, S = P.site || {}, H = S.hero || {};
  var IKON = [
    ["ESP32","M12.926 19.324a7.6 7.6 0 00-2.983-6.754 7.44 7.44 0 00-3.828-1.554.697.697 0 01-.606-.731.674.674 0 01.743-.617 8.97 8.97 0 018 9.805 7.828 7.828 0 01-.298 1.542l1.989.56a11.039 11.039 0 001.714-.651 12.159 12.159 0 00.217-2.343A12.57 12.57 0 007.212 6.171a5.53 5.53 0 00-2 0 4.354 4.354 0 00-2.16 1.337 4.274 4.274 0 001.909 6.856 9.896 9.896 0 001.074.195 4.011 4.011 0 013.337 3.954 3.965 3.965 0 01-.64 2.16l1.371.88a10.182 10.182 0 002.057.342 7.52 7.52 0 00.754-2.628m.16 4.73A13.073 13.073 0 01.001 10.983 12.982 12.982 0 013.83 1.737l.743.697a12.067 12.067 0 000 17.141 12.067 12.067 0 0017.141 0l.697.697a12.97 12.97 0 01-9.336 3.726M24 10.993A10.993 10.993 0 0012.949 0c-.389 0-.766 0-1.143.057l-.252.732a18.912 18.912 0 0111.588 11.576l.731-.263c0-.366.069-.732.069-1.143m-1.269 5.165A17.53 17.53 0 007.818 1.27a11.119 11.119 0 00-2.457 1.77v1.635A13.919 13.919 0 0119.268 18.57h1.634a11.713 11.713 0 001.771-2.446M7.92 17.884a1.691 1.691 0 11-1.69-1.691 1.691 1.691 0 011.69 1.691"],
    ["Arduino","M18.087 6.146c-.3 0-.607.017-.907.069-2.532.367-4.23 2.239-5.18 3.674-.95-1.435-2.648-3.307-5.18-3.674a6.49 6.49 0 0 0-.907-.069C2.648 6.146 0 8.77 0 12s2.656 5.854 5.913 5.854c.3 0 .607-.017.916-.069 2.531-.376 4.23-2.247 5.18-3.683.949 1.436 2.647 3.307 5.18 3.683.299.043.607.069.915.069C21.344 17.854 24 15.23 24 12s-2.656-5.854-5.913-5.854zM6.53 15.734a3.837 3.837 0 0 1-.625.043c-2.148 0-3.889-1.7-3.889-3.777 0-2.085 1.749-3.777 3.898-3.777.208 0 .416.017.624.043 2.39.35 3.847 2.768 4.347 3.734-.508.974-1.974 3.384-4.355 3.734zm11.558.043c-.208 0-.416-.017-.624-.043-2.39-.35-3.856-2.768-4.347-3.734.491-.966 1.957-3.384 4.347-3.734.208-.026.416-.043.624-.043 2.149 0 3.89 1.7 3.89 3.777 0 2.085-1.75 3.777-3.89 3.777zm1.65-4.404v1.134h-1.205v1.182h-1.156v-1.182H16.17v-1.134h1.206V10.19h1.156v1.183h1.206zM4.246 12.498H7.82v-1.125H4.245v1.125z"],
    ["MQTT","M10.657 23.994h-9.45A1.212 1.212 0 0 1 0 22.788v-9.18h.071c5.784 0 10.504 4.65 10.586 10.386Zm7.606 0h-4.045C14.135 16.246 7.795 9.977 0 9.942V6.038h.071c9.983 0 18.121 8.044 18.192 17.956Zm4.53 0h-.97C21.754 12.071 11.995 2.407 0 2.372v-1.16C0 .55.544.006 1.207.006h7.64C15.733 2.49 21.257 7.789 24 14.508v8.291c0 .663-.544 1.195-1.207 1.195ZM16.713.006h6.092A1.19 1.19 0 0 1 24 1.2v5.914c-.91-1.242-2.046-2.65-3.158-3.762C19.588 2.11 18.122.987 16.714.005Z"],
    ["React","M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z"],
    ["Next.js","M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z"],
    ["TypeScript","M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z"],
    ["Tailwind CSS","M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z"],
    ["Node.js","M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z"],
    ["Python","M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z"],
    ["PostgreSQL","M23.5594 14.7228a.5269.5269 0 0 0-.0563-.1191c-.139-.2632-.4768-.3418-1.0074-.2321-1.6533.3411-2.2935.1312-2.5256-.0191 1.342-2.0482 2.445-4.522 3.0411-6.8297.2714-1.0507.7982-3.5237.1222-4.7316a1.5641 1.5641 0 0 0-.1509-.235C21.6931.9086 19.8007.0248 17.5099.0005c-1.4947-.0158-2.7705.3461-3.1161.4794a9.449 9.449 0 0 0-.5159-.0816 8.044 8.044 0 0 0-1.3114-.1278c-1.1822-.0184-2.2038.2642-3.0498.8406-.8573-.3211-4.7888-1.645-7.2219.0788C.9359 2.1526.3086 3.8733.4302 6.3043c.0409.818.5069 3.334 1.2423 5.7436.4598 1.5065.9387 2.7019 1.4334 3.582.553.9942 1.1259 1.5933 1.7143 1.7895.4474.1491 1.1327.1441 1.8581-.7279.8012-.9635 1.5903-1.8258 1.9446-2.2069.4351.2355.9064.3625 1.39.3772a.0569.0569 0 0 0 .0004.0041 11.0312 11.0312 0 0 0-.2472.3054c-.3389.4302-.4094.5197-1.5002.7443-.3102.064-1.1344.2339-1.1464.8115-.0025.1224.0329.2309.0919.3268.2269.4231.9216.6097 1.015.6331 1.3345.3335 2.5044.092 3.3714-.6787-.017 2.231.0775 4.4174.3454 5.0874.2212.5529.7618 1.9045 2.4692 1.9043.2505 0 .5263-.0291.8296-.0941 1.7819-.3821 2.5557-1.1696 2.855-2.9059.1503-.8707.4016-2.8753.5388-4.1012.0169-.0703.0357-.1207.057-.1362.0007-.0005.0697-.0471.4272.0307a.3673.3673 0 0 0 .0443.0068l.2539.0223.0149.001c.8468.0384 1.9114-.1426 2.5312-.4308.6438-.2988 1.8057-1.0323 1.5951-1.6698zM2.371 11.8765c-.7435-2.4358-1.1779-4.8851-1.2123-5.5719-.1086-2.1714.4171-3.6829 1.5623-4.4927 1.8367-1.2986 4.8398-.5408 6.108-.13-.0032.0032-.0066.0061-.0098.0094-2.0238 2.044-1.9758 5.536-1.9708 5.7495-.0002.0823.0066.1989.0162.3593.0348.5873.0996 1.6804-.0735 2.9184-.1609 1.1504.1937 2.2764.9728 3.0892.0806.0841.1648.1631.2518.2374-.3468.3714-1.1004 1.1926-1.9025 2.1576-.5677.6825-.9597.5517-1.0886.5087-.3919-.1307-.813-.5871-1.2381-1.3223-.4796-.839-.9635-2.0317-1.4155-3.5126zm6.0072 5.0871c-.1711-.0428-.3271-.1132-.4322-.1772.0889-.0394.2374-.0902.4833-.1409 1.2833-.2641 1.4815-.4506 1.9143-1.0002.0992-.126.2116-.2687.3673-.4426a.3549.3549 0 0 0 .0737-.1298c.1708-.1513.2724-.1099.4369-.0417.156.0646.3078.26.3695.4752.0291.1016.0619.2945-.0452.4444-.9043 1.2658-2.2216 1.2494-3.1676 1.0128zm2.094-3.988-.0525.141c-.133.3566-.2567.6881-.3334 1.003-.6674-.0021-1.3168-.2872-1.8105-.8024-.6279-.6551-.9131-1.5664-.7825-2.5004.1828-1.3079.1153-2.4468.079-3.0586-.005-.0857-.0095-.1607-.0122-.2199.2957-.2621 1.6659-.9962 2.6429-.7724.4459.1022.7176.4057.8305.928.5846 2.7038.0774 3.8307-.3302 4.7363-.084.1866-.1633.3629-.2311.5454zm7.3637 4.5725c-.0169.1768-.0358.376-.0618.5959l-.146.4383a.3547.3547 0 0 0-.0182.1077c-.0059.4747-.054.6489-.115.8693-.0634.2292-.1353.4891-.1794 1.0575-.11 1.4143-.8782 2.2267-2.4172 2.5565-1.5155.3251-1.7843-.4968-2.0212-1.2217a6.5824 6.5824 0 0 0-.0769-.2266c-.2154-.5858-.1911-1.4119-.1574-2.5551.0165-.5612-.0249-1.9013-.3302-2.6462.0044-.2932.0106-.5909.019-.8918a.3529.3529 0 0 0-.0153-.1126 1.4927 1.4927 0 0 0-.0439-.208c-.1226-.4283-.4213-.7866-.7797-.9351-.1424-.059-.4038-.1672-.7178-.0869.067-.276.1831-.5875.309-.9249l.0529-.142c.0595-.16.134-.3257.213-.5012.4265-.9476 1.0106-2.2453.3766-5.1772-.2374-1.0981-1.0304-1.6343-2.2324-1.5098-.7207.0746-1.3799.3654-1.7088.5321a5.6716 5.6716 0 0 0-.1958.1041c.0918-1.1064.4386-3.1741 1.7357-4.4823a4.0306 4.0306 0 0 1 .3033-.276.3532.3532 0 0 0 .1447-.0644c.7524-.5706 1.6945-.8506 2.802-.8325.4091.0067.8017.0339 1.1742.081 1.939.3544 3.2439 1.4468 4.0359 2.3827.8143.9623 1.2552 1.9315 1.4312 2.4543-1.3232-.1346-2.2234.1268-2.6797.779-.9926 1.4189.543 4.1729 1.2811 5.4964.1353.2426.2522.4522.2889.5413.2403.5825.5515.9713.7787 1.2552.0696.087.1372.1714.1885.245-.4008.1155-1.1208.3825-1.0552 1.717-.0123.1563-.0423.4469-.0834.8148-.0461.2077-.0702.4603-.0994.7662zm.8905-1.6211c-.0405-.8316.2691-.9185.5967-1.0105a2.8566 2.8566 0 0 0 .135-.0406 1.202 1.202 0 0 0 .1342.103c.5703.3765 1.5823.4213 3.0068.1344-.2016.1769-.5189.3994-.9533.6011-.4098.1903-1.0957.333-1.7473.3636-.7197.0336-1.0859-.0807-1.1721-.151zm.5695-9.2712c-.0059.3508-.0542.6692-.1054 1.0017-.055.3576-.112.7274-.1264 1.1762-.0142.4368.0404.8909.0932 1.3301.1066.887.216 1.8003-.2075 2.7014a3.5272 3.5272 0 0 1-.1876-.3856c-.0527-.1276-.1669-.3326-.3251-.6162-.6156-1.1041-2.0574-3.6896-1.3193-4.7446.3795-.5427 1.3408-.5661 2.1781-.463zm.2284 7.0137a12.3762 12.3762 0 0 0-.0853-.1074l-.0355-.0444c.7262-1.1995.5842-2.3862.4578-3.4385-.0519-.4318-.1009-.8396-.0885-1.2226.0129-.4061.0666-.7543.1185-1.0911.0639-.415.1288-.8443.1109-1.3505.0134-.0531.0188-.1158.0118-.1902-.0457-.4855-.5999-1.938-1.7294-3.253-.6076-.7073-1.4896-1.4972-2.6889-2.0395.5251-.1066 1.2328-.2035 2.0244-.1859 2.0515.0456 3.6746.8135 4.8242 2.2824a.908.908 0 0 1 .0667.1002c.7231 1.3556-.2762 6.2751-2.9867 10.5405zm-8.8166-6.1162c-.025.1794-.3089.4225-.6211.4225a.5821.5821 0 0 1-.0809-.0056c-.1873-.026-.3765-.144-.5059-.3156-.0458-.0605-.1203-.178-.1055-.2844.0055-.0401.0261-.0985.0925-.1488.1182-.0894.3518-.1226.6096-.0867.3163.0441.6426.1938.6113.4186zm7.9305-.4114c.0111.0792-.049.201-.1531.3102-.0683.0717-.212.1961-.4079.2232a.5456.5456 0 0 1-.075.0052c-.2935 0-.5414-.2344-.5607-.3717-.024-.1765.2641-.3106.5611-.352.297-.0414.6111.0088.6356.1851z"],
    ["Supabase","M11.9 1.036c-.015-.986-1.26-1.41-1.874-.637L.764 12.05C-.33 13.427.65 15.455 2.409 15.455h9.579l.113 7.51c.014.985 1.259 1.408 1.873.636l9.262-11.653c1.093-1.375.113-3.403-1.645-3.403h-9.642z"],
    ["Firebase","M19.455 8.369c-.538-.748-1.778-2.285-3.681-4.569-.826-.991-1.535-1.832-1.884-2.245a146 146 0 0 0-.488-.576l-.207-.245-.113-.133-.022-.032-.01-.005L12.57 0l-.609.488c-1.555 1.246-2.828 2.851-3.681 4.64-.523 1.064-.864 2.105-1.043 3.176-.047.241-.088.489-.121.738-.209-.017-.421-.028-.632-.033-.018-.001-.035-.002-.059-.003a7.46 7.46 0 0 0-2.28.274l-.317.089-.163.286c-.765 1.342-1.198 2.869-1.252 4.416-.07 2.01.477 3.954 1.583 5.625 1.082 1.633 2.61 2.882 4.42 3.611l.236.095.071.025.003-.001a9.59 9.59 0 0 0 2.941.568q.171.006.342.006c1.273 0 2.513-.249 3.69-.742l.008.004.313-.145a9.63 9.63 0 0 0 3.927-3.335c1.01-1.49 1.577-3.234 1.641-5.042.075-2.161-.643-4.304-2.133-6.371m-7.083 6.695c.328 1.244.264 2.44-.191 3.558-1.135-1.12-1.967-2.352-2.475-3.665-.543-1.404-.87-2.74-.974-3.975.48.157.922.366 1.315.622 1.132.737 1.914 1.902 2.325 3.461zm.207 6.022c.482.368.99.712 1.513 1.028-.771.21-1.565.302-2.369.273a8 8 0 0 1-.373-.022c.458-.394.869-.823 1.228-1.279zm1.347-6.431c-.516-1.957-1.527-3.437-3.002-4.398-.647-.421-1.385-.741-2.194-.95.011-.134.026-.268.043-.4.014-.113.03-.216.046-.313.133-.689.332-1.37.589-2.025.099-.25.206-.499.321-.74l.004-.008c.177-.358.376-.719.61-1.105l.092-.152-.003-.001c.544-.851 1.197-1.627 1.942-2.311l.288.341c.672.796 1.304 1.548 1.878 2.237 1.291 1.549 2.966 3.583 3.612 4.48 1.277 1.771 1.893 3.579 1.83 5.375-.049 1.395-.461 2.755-1.195 3.933-.694 1.116-1.661 2.05-2.8 2.708-.636-.318-1.559-.839-2.539-1.599.79-1.575.952-3.28.479-5.072zm-2.575 5.397c-.725.939-1.587 1.55-2.09 1.856-.081-.029-.163-.06-.243-.093l-.065-.026c-1.49-.616-2.747-1.656-3.635-3.01-.907-1.384-1.356-2.993-1.298-4.653.041-1.19.338-2.327.882-3.379.316-.07.638-.114.96-.131l.084-.002c.162-.003.324-.003.478 0 .227.011.454.035.677.07.073 1.513.445 3.145 1.105 4.852.637 1.644 1.694 3.162 3.144 4.515z"],
    ["Flutter","M14.314 0L2.3 12 6 15.7 21.684.013h-7.357zm.014 11.072L7.857 17.53l6.47 6.47H21.7l-6.46-6.468 6.46-6.46h-7.37z"],
    ["Git","M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187"],
    ["Figma","M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z"]
  ];

  /* ---------- Papan ESP32: perangkat yang dipakai di projek IoT ---------- */
  function board() {
    var pins = "", trace = "", i, y;
    for (i = 0; i < 15; i++) {
      y = 74 + i * 17;
      pins += '<rect x="22" y="' + y + '" width="11" height="8" rx="1.5"/><rect x="187" y="' + y + '" width="11" height="8" rx="1.5"/>';
      if (i % 2 === 0) {
        trace += '<path d="M27 ' + (y + 4) + "H" + (6 - i * 2) + "l-" + (18 + i) + " " + (18 + i) + 'V420"/>';
        trace += '<path d="M193 ' + (y + 4) + "H" + (214 + i * 2) + "l" + (18 + i) + " " + (18 + i) + 'V420"/>';
      }
    }
    return '<svg class="pp-esp" viewBox="-60 0 340 400" role="img" aria-label="Ilustrasi papan ESP32">' +
      '<g class="tr">' + trace + "</g>" +
      '<rect class="pcb" x="14" y="16" width="192" height="334" rx="10"/>' +
      '<g class="pin">' + pins + "</g>" +
      '<path class="ant" d="M62 50V26h14v18h14V26h14v18h14V26h14v18h14V26h12"/>' +
      '<rect class="shield" x="54" y="58" width="112" height="126" rx="4"/>' +
      '<text x="110" y="118" class="t1">ESP32</text><text x="110" y="138" class="t2">Wi-Fi + Bluetooth</text>' +
      '<rect class="ic" x="84" y="204" width="34" height="34" rx="2"/><rect class="ic" x="134" y="210" width="22" height="16" rx="2"/>' +
      '<circle class="led" cx="66" cy="218" r="4"/>' +
      '<g class="btn"><rect x="50" y="300" width="26" height="22" rx="3"/><circle cx="63" cy="311" r="6"/><rect x="144" y="300" width="26" height="22" rx="3"/><circle cx="157" cy="311" r="6"/></g>' +
      '<text x="63" y="293" class="t2">EN</text><text x="157" y="293" class="t2">BOOT</text>' +
      '<rect class="usb" x="88" y="318" width="44" height="40" rx="4"/></svg>';
  }

  /* Dipakai juga oleh referensi.js */
  window.pfpAlat = { ikon: IKON, papan: board };
  if (H.style !== "papan") return;
  var items = P.items || [];
  var root = document.getElementById("atas");
  if (!root) return;
  document.documentElement.setAttribute("data-papan", "");
  document.body.classList.remove("ea-on", "ea-past");

  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function $(id) { return document.getElementById(id); }
  var year = new Date().getFullYear();
  var xp = S.experience || [];
  var show = H.show || {};

  /* ---------- Beranda ---------- */
  var notes = (H.notes || []).filter(Boolean);
  var menu = [["#unggulan", "Projek unggulan", (S.featured || []).length], ["#projek", "Semua projek", items.length], ["#profil", "Profil dan pengalaman", xp.length], ["#kontak", "Hubungi saya", ""]];
  root.className = "pp-hero";
  root.innerHTML = '<div class="pp-in">' +
    (S.photo ? '<figure class="pp-me"><img src="' + esc(S.photo) + '" alt="' + esc("Foto " + S.name) + '" width="1200" height="1500" decoding="async" fetchpriority="high"></figure>' : "") +
    '<div class="pp-main"><h1>' + esc(S.name) + "</h1>" +
      '<p class="pp-big"><span>Portofolio</span> <b translate="no">' + year + "</b></p>" +
      '<ul class="pp-roles">' + (H.roles || []).map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>" +
      '<p class="pp-lead">' + esc(S.lead) + "</p>" +
      '<nav class="pp-menu" aria-label="Menu beranda">' + menu.map(function (m) {
        return '<a href="' + m[0] + '"><span>' + esc(m[1]) + "</span>" + (m[2] ? "<b>" + m[2] + "</b>" : "") + "</a>";
      }).join("") + "</nav></div>" +
    '<div class="pp-side">' + board() +
      (show.note !== false && notes.length ? '<aside class="pp-note"><p class="pp-note-t">' + esc(H.noteTitle || "Catatan singkat") + '</p><p class="pp-note-b" aria-live="polite">' + esc(notes[0]) + "</p>" +
        (notes.length > 1 ? '<button type="button">Catatan berikutnya</button>' : "") + "</aside>" : "") +
    "</div></div>";
  var next = root.querySelector(".pp-note button"), ni = 0;
  if (next) next.addEventListener("click", function () { ni = (ni + 1) % notes.length; root.querySelector(".pp-note-b").textContent = notes[ni]; });

  /* ---------- Profil ---------- */
  var profil = $("profil");
  if (profil) {
    var isEdu = function (x) { return /pendidikan/i.test(x.type || ""); };
    var entry = function (x) {
      return '<li><p class="per">' + esc(x.period) + "</p><h4>" + esc(x.role) + '</h4><p class="org">' + esc(x.org) + "</p><p>" + esc(x.text) + "</p></li>";
    };
    var box = document.createElement("div");
    box.className = "pp-profil";
    box.innerHTML = '<div class="pp-about"><h2>Tentang saya</h2>' + (S.about || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
        '<dl>' + (S.facts || []).map(function (f) { return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>"; }).join("") + "</dl></div>" +
      '<div class="pp-tools"><h2>Teknologi</h2><ul>' + IKON.map(function (k) {
        return '<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + k[1] + '"/></svg><span translate="no">' + esc(k[0]) + "</span></li>";
      }).join("") + "</ul></div>" +
      '<div class="pp-edu"><h3>Pendidikan</h3><ol>' + xp.filter(isEdu).map(entry).join("") + "</ol></div>" +
      '<div class="pp-xp"><h3>Pengalaman</h3><ol>' + xp.filter(function (x) { return !isEdu(x); }).map(entry).join("") + "</ol></div>";
    profil.appendChild(box);
  }

  /* ---------- Rekap projek: kolase tangkapan layar desktop dan ponsel ---------- */
  var et = $("etalase");
  if (et) {
    var pick = function (it, name) { var g = (it.gallery || []).filter(function (x) { return x[0] === name; })[0]; return g ? g[1] : it.cover; };
    var tile = function (it, name) {
      return it ? '<button type="button" class="pp-' + name.toLowerCase() + '" data-id="' + esc(it.id) + '"><img src="' + esc(window.pfpShot(pick(it, name))) + '" alt="" loading="lazy" decoding="async"><span>' + esc(it.title) + "</span></button>" : "";
    };
    var c = items.slice(0, 8), wall = document.createElement("div");
    wall.className = "pp-rekap";
    wall.innerHTML = "<h2>Rekap projek <b translate=\"no\">" + year + '</b></h2><div class="pp-wall">' +
      "<div>" + tile(c[0], "Desktop") + tile(c[1], "Desktop") + "</div><div>" + tile(c[2], "Mobile") + "</div><div>" + tile(c[3], "Desktop") + tile(c[4], "Desktop") + "</div><div>" + tile(c[5], "Mobile") + "</div><div>" + tile(c[6], "Desktop") + tile(c[7], "Desktop") + "</div></div>";
    et.appendChild(wall);
    et.setAttribute("aria-label", "Rekap projek");
    et.removeAttribute("aria-labelledby");
    wall.addEventListener("click", function (e) { var b = e.target.closest("[data-id]"); if (b && window.openProject) window.openProject(b.dataset.id); });
  }

  /* ---------- Kontak ---------- */
  var ct = $("kontak"), mail = $("email");
  if (ct && mail) {
    var top = document.createElement("div"), photo = (H.photos || [])[1] || (H.photos || [])[0];
    top.className = "pp-kontak";
    top.innerHTML = (photo ? '<img src="' + esc(photo.src) + '" alt="' + esc(photo.alt || S.name) + '" width="756" height="912" loading="lazy" decoding="async">' : "") +
      '<div><p class="pp-big">Mari berkolaborasi</p><p>Terbuka untuk projek IoT, web, dan mobile. Sampaikan kebutuhan Anda melalui email, dan mari kita diskusikan solusinya.</p>' +
      '<a class="pp-mail" href="mailto:' + esc(S.email) + '">Kirim email</a></div>';
    ct.insertBefore(top, ct.firstChild);
  }
})();

;
/* =========================================================
   Gaya "referensi" (site.hero.style = "referensi"): empat layar 16:9
   (pembuka, profil, rekap projek, kontak) dengan ukuran relatif terhadap
   lebar layar (cqw). Bagian lain memakai bingkai dari papan.css.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {}, S = P.site || {}, H = S.hero || {};
  if (H.style !== "referensi") return;
  var html = document.documentElement, A = window.pfpAlat, items = P.items || [], xp = S.experience || [];
  var $ = function (id) { return document.getElementById(id); };
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  html.setAttribute("data-papan", ""); html.setAttribute("data-ref", "");
  document.body.classList.remove("ea-on", "ea-past");

  var year = new Date().getFullYear(), byId = {};
  items.forEach(function (x) { byId[x.id] = x; });
  var logo = '<a class="rf-logo" href="#atas" aria-label="Beranda" translate="no">GG</a>';
  function nav(on) {
    return logo + '<nav class="rf-nav" aria-label="Navigasi bagian">' + [["profil", "Profil"], ["etalase", "Projek"], ["kontak", "Kontak"]].map(function (m) {
      return '<a href="#' + m[0] + '"' + (m[0] === on ? ' class="on" aria-current="true"' : "") + ">" + m[1] + "</a>";
    }).join("") + "</nav>";
  }
  function screen(id, cls, inner) {
    var el = document.createElement("div");
    el.className = "rf " + cls; el.innerHTML = inner;
    $(id).insertBefore(el, $(id).firstChild);
    return el;
  }
  var face = '<img src="' + esc(S.photo) + '" alt="' + esc("Foto " + S.name) + '" width="1200" height="1500" decoding="async"';

  /* ---------- 1. Pembuka ---------- */
  $("atas").className = ""; $("atas").innerHTML = "";
  screen("atas", "rf-1", logo + '<figure class="rf-pill">' + face + ' fetchpriority="high"></figure>' +
    '<h1><span class="sr-only">' + esc(S.name) + '. </span><span class="rf-title">Portofolio</span> <span class="rf-year" translate="no">' + year + "</span></h1>" +
    '<p class="rf-role">' + esc(S.role) + "</p>" +
    '<nav class="rf-start" aria-label="Menu beranda"><a href="#profil">Mulai</a><a href="#projek">Pilihan</a><a href="#kontak">Keluar</a></nav>');

  /* ---------- 2. Profil ---------- */
  var edu = xp.filter(function (x) { return /pendidikan/i.test(x.type || ""); });
  var work = xp.filter(function (x) { return !/pendidikan|publikasi/i.test(x.type || ""); }).slice(0, 2);
  var pub = xp.filter(function (x) { return /publikasi/i.test(x.type || ""); })[0];
  var row = function (x) { return "<li><span>" + esc(x.period) + "</span><span>" + esc(x.org) + "</span><b>" + esc(x.role) + "</b></li>"; };
  var warna = { ESP32: "#e7352c", React: "#0b2a36", "Next.js": "#000000", TypeScript: "#3178c6", Python: "#3776ab", Supabase: "#1c1c1c", Flutter: "#02569b", Figma: "#f24e1e" };
  var isi = { React: "#61dafb", Supabase: "#3fcf8e" };
  screen("profil", "rf-2", nav("profil") +
    '<div class="rf-left"><p class="rf-hello"><span>Halo, saya</span> <b>' + esc(S.name) + '</b></p><figure class="rf-me">' + face + ' loading="lazy"><i aria-hidden="true"></i></figure></div>' +
    '<div class="rf-right"><h2>Tentang saya</h2><div class="rf-about">' + (S.about || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div>" +
    "<h2>Perangkat lunak</h2><ul class=\"rf-apps\">" + A.ikon.filter(function (k) { return warna[k[0]]; }).map(function (k) {
      return '<li title="' + esc(k[0]) + '" style="background:' + warna[k[0]] + ";color:" + (isi[k[0]] || "#fff") + '"><svg viewBox="0 0 24 24" role="img" aria-label="' + esc(k[0]) + '"><path fill="currentColor" d="' + k[1] + '"/></svg></li>';
    }).join("") + "</ul>" +
    '<div class="rf-cols"><div><h3>Pendidikan</h3><ul>' + edu.map(row).join("") + "</ul></div><div><h3>Pengalaman</h3><ul>" + work.map(row).join("") + "</ul></div></div>" +
    (pub ? '<div class="rf-pub"><h3>Publikasi</h3><ul>' + row(pub) + "</ul></div>" : "") + "</div>");
  var more = document.createElement("details");
  more.className = "rf-more"; more.innerHTML = "<summary>Lihat seluruh pengalaman</summary>";
  if ($("xp")) { more.appendChild($("xp")); $("profil").appendChild(more); }

  /* ---------- 3. Rekap projek ---------- */
  function shot(id, name, area) {
    var it = byId[id]; if (!it) return "";
    var g = (it.gallery || []).filter(function (x) { return x[0] === name; })[0];
    return '<button type="button" data-id="' + esc(id) + '" style="grid-area:' + area + '" aria-label="' + esc(it.title) + '"><img src="' + esc(window.pfpShot(g ? g[1] : it.cover)) + '" alt="" loading="lazy" decoding="async"><span>' + esc(it.title) + "</span></button>";
  }
  var icon = (S.icon || {}).image;
  var wall = screen("etalase", "rf-3", nav("etalase") + "<h2>Rekap projek " + '<span translate="no">' + year + "</span> <small>" + items.length + ' projek</small></h2><div class="rf-wall">' +
    shot("ngisingers", "Mobile", "a") + '<div class="rf-marks" style="grid-area:b"><img src="assets/img/projects/ngisingers-ikon.webp" alt="Logo Ngisingers" width="256" height="256" loading="lazy">' + (icon ? '<img src="' + esc(icon) + '" alt="' + esc("Foto " + S.name) + '" loading="lazy">' : "") + "</div>" +
    shot("rumisync", "Desktop", "c") + shot("salmosens", "Mobile", "d") + shot("gent-vision", "Desktop", "e") + shot("saratrasaaa", "Mobile", "f") + shot("antikobongan", "Desktop", "g") + shot("bilova", "Desktop", "h") + "</div>");
  $("etalase").removeAttribute("aria-labelledby"); $("etalase").setAttribute("aria-label", "Rekap projek");

  /* ---------- 4. Kontak ---------- */
  var ph = (H.photos || [])[1] || (H.photos || [])[0] || { src: S.photo };
  var soc = [].slice.call(document.querySelectorAll("#socials .soc")).map(function (a) { return [a.href, a.querySelector("svg").outerHTML]; });
  var thumb = function (id) { var it = byId[id]; return it ? '<button type="button" data-id="' + esc(id) + '"><img src="' + esc(window.pfpShot(it.cover)) + '" alt="" loading="lazy" decoding="async"><span>' + esc(it.title) + "</span></button>" : ""; };
  var end = screen("kontak", "rf-4", nav("kontak") + '<h2 class="rf-ch">Hubungi saya</h2>' +
    '<figure class="rf-ring"><img src="' + esc(ph.src) + '" alt="' + esc(ph.alt || S.name) + '" width="756" height="912" loading="lazy" decoding="async"><figcaption>' + esc(S.name) + "</figcaption></figure>" +
    '<ul class="rf-soc">' + (S.socials || []).map(function (s, i) {
      return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(s[0] + " " + s[2]) + '"><i>' + (soc[i] ? soc[i][1] : "") + "</i><span>" + esc(s[2]) + "</span></a></li>";
    }).join("") + "</ul>" +
    '<div class="rf-thanks"><p><span>Terima kasih</span> <span translate="no">' + year + '</span></p><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a></div>" +
    '<div class="rf-prev">' + thumb("ngisingers") + thumb("antikobongan") + "</div>" + '<div class="rf-obj">' + A.papan() + "</div>");
  [wall, end].forEach(function (box) {
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-id]"); if (b && window.openProject) window.openProject(b.dataset.id); });
  });
})();

;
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
