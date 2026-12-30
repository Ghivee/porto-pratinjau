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
