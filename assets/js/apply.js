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
