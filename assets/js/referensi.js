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
