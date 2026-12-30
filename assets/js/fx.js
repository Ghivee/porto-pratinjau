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
