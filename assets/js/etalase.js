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
