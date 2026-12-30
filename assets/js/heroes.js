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
