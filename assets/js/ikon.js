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
