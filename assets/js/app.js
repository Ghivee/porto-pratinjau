/* =========================================================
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
