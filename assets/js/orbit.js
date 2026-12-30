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
