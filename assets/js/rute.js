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
