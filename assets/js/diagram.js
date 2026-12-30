/* =========================================================
   Penggambar diagram: activity diagram berjalur (swimlane) dan
   use case diagram, dibuat sebagai SVG dari window.FLOWS.
   Warna semua dari variabel tema, jadi ikut terang dan gelap.
   ========================================================= */
(function () {
  "use strict";

  var CW = 6.3;          /* perkiraan lebar satu huruf pada 12.5px */
  var uid = 0;

  function tr(s) { return window.pfpT ? window.pfpT(s) : s; }
  /* Salinan definisi dengan semua teksnya diterjemahkan. */
  function localized(v) {
    if (typeof v === "string") return tr(v);
    if (Array.isArray(v)) return v.map(localized);
    if (v && typeof v === "object") { var o = {}; Object.keys(v).forEach(function (k) { o[k] = localized(v[k]); }); return o; }
    return v;
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function wrap(text, max) {
    var words = String(text).split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) {
      if (!cur) { cur = w; return; }
      if ((cur + " " + w).length <= max) cur += " " + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function textBlock(cx, cy, lines, cls, lh) {
    lh = lh || 15;
    var y0 = cy - ((lines.length - 1) * lh) / 2;
    return '<text class="' + cls + '" x="' + cx + '" y="' + y0 + '" text-anchor="middle" dominant-baseline="central">' +
      lines.map(function (ln, i) { return '<tspan x="' + cx + '" dy="' + (i ? lh : 0) + '">' + esc(ln) + "</tspan>"; }).join("") +
      "</text>";
  }

  /* ---------- Activity diagram ---------- */
  function activity(def, title) {
    var lanes = def.lanes, steps = def.steps;
    var LW = lanes.length <= 2 ? 270 : lanes.length === 3 ? 235 : 185;
    var NW = LW - 34;
    var maxA = Math.floor((NW - 20) / CW);
    var maxD = 15;
    var HEAD = 42, GAP = 34, PAD = 18;

    var jumps = 0;
    steps.forEach(function (s) { if (s.q != null || s.go != null) jumps += 1; });
    var gutter = jumps ? 26 + jumps * 14 : 12;
    var W = LW * lanes.length + gutter;

    var nodes = [];
    var y = HEAD + PAD;
    var first = { type: "start", cx: steps[0].l * LW + LW / 2, r: 9 };
    first.top = y; first.bottom = y + 18; first.cy = y + 9;
    nodes.push(first);
    y = first.bottom + GAP;

    steps.forEach(function (s) {
      var n = { l: s.l, cx: s.l * LW + LW / 2, s: s };
      if (s.q != null) {
        n.type = "dec"; n.lines = wrap(s.q, maxD);
        n.w = NW + 14; n.h = Math.max(62, 26 + n.lines.length * 15);
      } else {
        n.type = "act"; n.lines = wrap(s.t, maxA);
        n.w = NW; n.h = Math.max(40, 18 + n.lines.length * 15);
      }
      n.top = y; n.bottom = y + n.h; n.cy = y + n.h / 2;
      nodes.push(n);
      y = n.bottom + GAP;
    });

    var last = steps[steps.length - 1];
    var end = { type: "end", cx: last.l * LW + LW / 2, r: 11 };
    end.top = y; end.bottom = y + 22; end.cy = y + 11;
    nodes.push(end);
    var H = end.bottom + PAD;

    var id = "dg" + (++uid);
    var out = [];
    out.push('<svg class="dg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-labelledby="' + id + 't" focusable="false" style="min-width:' + Math.round(W * 0.92) + 'px;max-width:' + Math.round(W * 1.12) + 'px">');
    out.push('<title id="' + id + 't">' + esc(title) + "</title>");
    out.push('<defs><marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z"/></marker></defs>');

    /* jalur */
    lanes.forEach(function (name, i) {
      out.push('<rect class="dg-lane' + (i % 2 ? " alt" : "") + '" x="' + i * LW + '" y="0" width="' + LW + '" height="' + H + '"/>');
      out.push('<rect class="dg-lh" x="' + i * LW + '" y="0" width="' + LW + '" height="' + HEAD + '"/>');
      out.push(textBlock(i * LW + LW / 2, HEAD / 2, wrap(name, Math.floor((LW - 16) / 7)), "dg-lt", 14));
    });
    out.push('<rect class="dg-frame" x="0.5" y="0.5" width="' + (LW * lanes.length - 1) + '" height="' + (H - 1) + '"/>');

    /* garis penghubung */
    var g = 0;
    function arrow(d, cls) { return '<path class="dg-e' + (cls ? " " + cls : "") + '" d="' + d + '" marker-end="url(#' + id + 'a)"/>'; }
    function edge(a, b) {
      if (a.cx === b.cx) return arrow("M" + a.cx + " " + a.bottom + "V" + b.top);
      var mid = Math.round(a.bottom + (b.top - a.bottom) / 2);
      return arrow("M" + a.cx + " " + a.bottom + "V" + mid + "H" + b.cx + "V" + b.top);
    }
    function rightX(n) { return n.type === "act" ? n.cx + n.w / 2 : n.type === "dec" ? n.cx + n.w / 2 : n.cx + n.r; }
    function jump(a, b, label) {
      var gx = LW * lanes.length + 18 + g * 14; g += 1;
      var d = "M" + rightX(a) + " " + a.cy + "H" + gx + "V" + b.cy + "H" + (rightX(b) + 1);
      var s = arrow(d, "dash");
      if (label) s += '<text class="dg-yn" x="' + (rightX(a) + 6) + '" y="' + (a.cy - 6) + '">' + esc(label) + "</text>";
      return s;
    }

    nodes.forEach(function (n, i) {
      if (n.type === "end") return;
      var next = nodes[i + 1];
      if (n.type === "start") { out.push(edge(n, next)); return; }
      var s = n.s;
      if (s.q != null) {
        out.push(edge(n, next));
        out.push('<text class="dg-yn" x="' + (n.cx + 8) + '" y="' + (n.bottom + 14) + '">' + esc(s.y || tr("Ya")) + "</text>");
        var tgt = s.to === "E" ? end : nodes[s.to + 1];
        out.push(jump(n, tgt, s.n || tr("Tidak")));
      } else if (s.go != null) {
        out.push(jump(n, s.go === "E" ? end : nodes[s.go + 1]));
      } else {
        out.push(edge(n, next));
      }
    });

    /* node */
    nodes.forEach(function (n) {
      if (n.type === "start") out.push('<circle class="dg-start" cx="' + n.cx + '" cy="' + n.cy + '" r="' + n.r + '"/>');
      else if (n.type === "end") {
        out.push('<circle class="dg-endo" cx="' + n.cx + '" cy="' + n.cy + '" r="' + n.r + '"/><circle class="dg-start" cx="' + n.cx + '" cy="' + n.cy + '" r="6"/>');
      } else if (n.type === "dec") {
        var hw = n.w / 2, hh = n.h / 2;
        out.push('<polygon class="dg-dec" points="' + n.cx + "," + n.top + " " + (n.cx + hw) + "," + n.cy + " " + n.cx + "," + n.bottom + " " + (n.cx - hw) + "," + n.cy + '"/>');
        out.push(textBlock(n.cx, n.cy, n.lines, "dg-tx dg-tq", 14));
      } else {
        out.push('<rect class="dg-act" x="' + (n.cx - n.w / 2) + '" y="' + n.top + '" width="' + n.w + '" height="' + n.h + '" rx="6"/>');
        out.push(textBlock(n.cx, n.cy, n.lines, "dg-tx", 15));
      }
    });
    out.push("</svg>");

    var alt = steps.map(function (s, i) {
      var who = lanes[s.l];
      if (s.q != null) return "<li>" + esc(who) + ": " + esc(s.q) + " " + esc(s.y || tr("Ya")) + ", " + esc(tr("lanjut")) + ". " + esc(s.n || tr("Tidak")) + ", " + esc(s.to === "E" ? tr("selesai") : tr("ke langkah") + " " + (s.to + 1)) + ".</li>";
      return "<li>" + esc(who) + ": " + esc(s.t) + (s.go === "E" ? " " + tr("(selesai)") : s.go != null ? (window.pfpLang && window.pfpLang() === "en" ? " (go to step " : " (lanjut ke langkah ") + (s.go + 1) + ")" : "") + "</li>";
    }).join("");
    return { svg: out.join(""), alt: "<ol>" + alt + "</ol>" };
  }

  /* ---------- Use case diagram ---------- */
  function usecase(def, title) {
    var cases = def.cases, actors = def.actors, rel = def.rel || [];
    var left = actors.filter(function (a) { return !a.r; });
    var right = actors.filter(function (a) { return a.r; });
    var EW = 250, GAPY = 22, COL = 150;
    var padL = 30, padR = rel.length ? 74 : 30;
    var bx = (left.length ? COL : 12), bw = EW + padL + padR;
    var W = bx + bw + (right.length ? COL : 12);
    var top = 14, titleH = 42;

    var y = top + titleH;
    var cs = cases.map(function (t) {
      var lines = wrap(t, Math.floor((EW - 34) / CW));
      var h = Math.max(42, 18 + lines.length * 15);
      var c = { lines: lines, h: h, cy: y + h / 2, cx: bx + padL + EW / 2 };
      y += h + GAPY;
      return c;
    });
    var bodyBottom = y - GAPY + 22;

    function place(list) {
      var ys = list.map(function (a) {
        var m = a.c.reduce(function (s, i) { return s + cs[i].cy; }, 0) / a.c.length;
        return { a: a, y: m };
      }).sort(function (p, q) { return p.y - q.y; });
      var min = 112;
      ys.forEach(function (p, i) {
        if (i && p.y < ys[i - 1].y + min) p.y = ys[i - 1].y + min;
      });
      return ys;
    }
    var L = place(left), R = place(right);
    var need = 0;
    L.concat(R).forEach(function (p) { need = Math.max(need, p.y + 78); });
    var bh = Math.max(bodyBottom, need) - top;
    var H = top + bh + 14;

    var id = "dg" + (++uid);
    var o = [];
    o.push('<svg class="dg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-labelledby="' + id + 't" focusable="false" style="min-width:' + Math.round(W * 0.92) + 'px;max-width:' + Math.round(W * 1.25) + 'px">');
    o.push('<title id="' + id + 't">' + esc(title) + "</title>");
    o.push('<defs><marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z"/></marker></defs>');
    o.push('<rect class="dg-sys" x="' + bx + '" y="' + top + '" width="' + bw + '" height="' + bh + '" rx="8"/>');
    o.push('<text class="dg-st" x="' + (bx + bw / 2) + '" y="' + (top + 24) + '" text-anchor="middle">' + esc(def.system) + "</text>");

    function link(p, side) {
      var ax = side === "l" ? COL / 2 + 0 : bx + bw + COL / 2;
      var hx = side === "l" ? ax + 16 : ax - 16;
      p.a.c.forEach(function (i) {
        var c = cs[i];
        var ex = side === "l" ? c.cx - EW / 2 : c.cx + EW / 2;
        o.push('<line class="dg-ln" x1="' + hx + '" y1="' + (p.y - 14) + '" x2="' + ex + '" y2="' + c.cy + '"/>');
      });
    }
    L.forEach(function (p) { link(p, "l"); });
    R.forEach(function (p) { link(p, "r"); });

    rel.forEach(function (r) {
      var a = cs[r[0]], b = cs[r[1]];
      var x0 = a.cx + EW / 2, bulge = x0 + 40;
      var mid = (a.cy + b.cy) / 2;
      o.push('<path class="dg-e dash" d="M' + x0 + " " + a.cy + "C" + bulge + " " + a.cy + " " + bulge + " " + b.cy + " " + (b.cx + EW / 2 + 1) + " " + b.cy + '" marker-end="url(#' + id + 'a)"/>');
      o.push('<text class="dg-rl" x="' + (x0 + 31) + '" y="' + mid + '" text-anchor="middle" transform="rotate(90 ' + (x0 + 31) + " " + mid + ')">«' + esc(r[2]) + "»</text>");
    });

    cs.forEach(function (c) {
      o.push('<ellipse class="dg-uc" cx="' + c.cx + '" cy="' + c.cy + '" rx="' + EW / 2 + '" ry="' + c.h / 2 + '"/>');
      o.push(textBlock(c.cx, c.cy, c.lines, "dg-tx", 15));
    });

    function actor(p, x) {
      var y0 = p.y;
      o.push('<g class="dg-ac"><circle cx="' + x + '" cy="' + (y0 - 32) + '" r="8"/>' +
        '<path d="M' + x + " " + (y0 - 24) + "V" + (y0 + 6) + "M" + (x - 16) + " " + (y0 - 14) + "H" + (x + 16) + "M" + x + " " + (y0 + 6) + "L" + (x - 12) + " " + (y0 + 26) + "M" + x + " " + (y0 + 6) + "L" + (x + 12) + " " + (y0 + 26) + '"/></g>');
      o.push(textBlock(x, y0 + 46 + (wrap(p.a.n, 18).length - 1) * 7, wrap(p.a.n, 18), "dg-tx dg-an", 14));
    }
    L.forEach(function (p) { actor(p, COL / 2); });
    R.forEach(function (p) { actor(p, bx + bw + COL / 2); });
    o.push("</svg>");

    var altList = actors.map(function (a) {
      return "<li><b>" + esc(a.n) + ":</b> " + a.c.map(function (i) { return esc(cases[i]); }).join("; ") + ".</li>";
    }).join("");
    return { svg: o.join(""), alt: "<ul>" + altList + "</ul>" };
  }

  /* ---------- Gambar diagram selebar ponsel: satu kolom, tanpa digeser ----------
     Aturan UML-nya sama; jalur pada activity ditulis di dalam tiap simpul. */
  function svgOpen(id, W, H, title) {
    return '<svg class="dg dg-narrow" viewBox="0 0 ' + W + " " + H + '" role="img" aria-labelledby="' + id + 't" focusable="false"><title id="' + id + 't">' + esc(title) + "</title>" +
      '<defs><marker id="' + id + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z"/></marker></defs>';
  }
  function activityNarrow(def, title) {
    var lanes = def.lanes, steps = def.steps;
    /* Ruang kiri sama lebar dengan lajur garis lompat di kanan, supaya kolom simpul tepat di tengah. */
    var NW = 252, SIDE = 46, CX = SIDE + NW / 2, GAP = 34, PAD = 12;
    var jumps = steps.filter(function (s) { return s.q != null || s.go != null; }).length;
    var step = jumps > 1 ? Math.min(14, 30 / (jumps - 1)) : 0;
    var W = NW + SIDE * 2;
    var nodes = [{ type: "start", top: PAD, bottom: PAD + 18, cy: PAD + 9, half: 9 }], y = PAD + 18 + GAP;
    steps.forEach(function (s) {
      var n = { s: s };
      if (s.q != null) { n.type = "dec"; n.lines = wrap(s.q, 22); n.h = 62 + n.lines.length * 22; }
      else { n.type = "act"; n.lines = wrap(s.t, 34); n.h = 40 + n.lines.length * 17; }
      n.half = NW / 2; n.top = y; n.bottom = y + n.h; n.cy = y + n.h / 2;
      nodes.push(n); y = n.bottom + GAP;
    });
    var end = { type: "end", top: y, bottom: y + 22, cy: y + 11, half: 11 };
    nodes.push(end);
    var H = end.bottom + PAD, id = "dg" + (++uid), o = [svgOpen(id, W, H, title)], g = 0;
    function arrow(d, cls) { return '<path class="dg-e' + (cls ? " " + cls : "") + '" d="' + d + '" marker-end="url(#' + id + 'a)"/>'; }
    function jump(a, b, label) {
      var gx = SIDE + NW + 10 + g * step; g += 1;
      var s = arrow("M" + (CX + a.half) + " " + a.cy + "H" + gx + "V" + b.cy + "H" + (CX + b.half + 1), "dash");
      if (label) s += '<text class="dg-yn" x="' + (CX + a.half - 4) + '" y="' + (a.cy - 12) + '" text-anchor="end">' + esc(label) + "</text>";
      return s;
    }
    function target(t) { return t === "E" ? end : nodes[t + 1]; }
    nodes.forEach(function (n, i) {
      var s = n.s || {};
      if (n.type === "end") return;
      if (s.go == null) o.push(arrow("M" + CX + " " + n.bottom + "V" + nodes[i + 1].top));
      if (s.q != null) {
        o.push('<text class="dg-yn" x="' + (CX + 8) + '" y="' + (n.bottom + 15) + '">' + esc(s.y || tr("Ya")) + "</text>");
        o.push(jump(n, target(s.to), s.n || tr("Tidak")));
      } else if (s.go != null) o.push(jump(n, target(s.go)));
    });
    nodes.forEach(function (n) {
      if (n.type === "start") o.push('<circle class="dg-start" cx="' + CX + '" cy="' + n.cy + '" r="9"/>');
      else if (n.type === "end") o.push('<circle class="dg-endo" cx="' + CX + '" cy="' + n.cy + '" r="11"/><circle class="dg-start" cx="' + CX + '" cy="' + n.cy + '" r="6"/>');
      else {
        var who = lanes[n.s.l], textY = n.cy + 9;
        if (n.type === "dec") o.push('<polygon class="dg-dec" points="' + CX + "," + n.top + " " + (CX + n.half) + "," + n.cy + " " + CX + "," + n.bottom + " " + (CX - n.half) + "," + n.cy + '"/>');
        else o.push('<rect class="dg-act" x="' + (CX - n.half) + '" y="' + n.top + '" width="' + NW + '" height="' + n.h + '" rx="10"/>');
        o.push('<text class="dg-who" x="' + CX + '" y="' + (n.type === "dec" ? textY - (n.lines.length * 17) / 2 - 8 : n.top + 18) + '" text-anchor="middle">' + esc(who) + "</text>");
        o.push(textBlock(CX, textY + (n.type === "dec" ? 2 : 3), n.lines, "dg-tx", 17));
      }
    });
    o.push("</svg>");
    return o.join("");
  }
  function usecaseNarrow(def, title) {
    var cases = def.cases, rel = def.rel || [];
    var W = 336, BX = 98, BW = W - BX - 2, CXU = BX + BW / 2, RX = BW / 2 - 12;
    var y = 48, parts = [], actors = [];
    def.actors.forEach(function (a, k) {
      if (k) { parts.push('<line class="dg-sep" x1="' + (BX + 14) + '" y1="' + y + '" x2="' + (BX + BW - 14) + '" y2="' + y + '"/>'); y += 14; }
      var from = y, list = a.c.map(function (i) {
        var extra = [];
        rel.filter(function (r) { return r[0] === i; }).forEach(function (r) { extra = extra.concat(wrap("«" + r[2] + "» " + cases[r[1]], 34)); });
        var lines = wrap(cases[i], 25), h = Math.max(46, 24 + lines.length * 16);
        var c = { lines: lines, h: h, cy: y + h / 2, extra: extra };
        y += h + (extra.length ? extra.length * 14 + 6 : 0) + 12;
        return c;
      });
      var name = wrap(a.n, 13);
      if (y - from < 90 + name.length * 14) y = from + 90 + name.length * 14;
      actors.push({ name: name, mid: (from + y - 12) / 2, list: list, r: a.r });
    });
    var H = y + 8, id = "dg" + (++uid), o = [svgOpen(id, W, H, title)];
    o.push('<rect class="dg-sys" x="' + BX + '" y="1" width="' + BW + '" height="' + (H - 2) + '" rx="10"/>');
    o.push(textBlock(CXU, 24, wrap(def.system, 30), "dg-st", 14));
    o = o.concat(parts);
    actors.forEach(function (a) {
      var x = 44, y0 = a.mid - 12;
      a.list.forEach(function (c) { o.push('<line class="dg-ln" x1="' + (x + 18) + '" y1="' + (y0 - 14) + '" x2="' + (CXU - RX) + '" y2="' + c.cy + '"/>'); });
      o.push('<g class="dg-ac"><circle cx="' + x + '" cy="' + (y0 - 32) + '" r="8"/><path d="M' + x + " " + (y0 - 24) + "V" + (y0 + 6) + "M" + (x - 16) + " " + (y0 - 14) + "H" + (x + 16) + "M" + x + " " + (y0 + 6) + "L" + (x - 12) + " " + (y0 + 26) + "M" + x + " " + (y0 + 6) + "L" + (x + 12) + " " + (y0 + 26) + '"/></g>');
      o.push(textBlock(x, y0 + 46 + (a.name.length - 1) * 7, a.name, "dg-tx dg-an", 14));
      a.list.forEach(function (c) {
        o.push('<ellipse class="dg-uc" cx="' + CXU + '" cy="' + c.cy + '" rx="' + RX + '" ry="' + c.h / 2 + '"/>');
        o.push(textBlock(CXU, c.cy, c.lines, "dg-tx", 16));
        if (c.extra.length) o.push(textBlock(CXU, c.cy + c.h / 2 + 4 + c.extra.length * 7, c.extra, "dg-rl", 14));
      });
    });
    o.push("</svg>");
    return o.join("");
  }

  /* ---------- Bentuk ponsel: urutan ke bawah, bukan gambar lebar yang harus digeser ---------- */
  function activityPhone(def) {
    var lanes = def.lanes;
    function goTo(t) { return t === "E" ? tr("selesai") : tr("ke langkah") + " " + (t + 1); }
    return '<ol class="dgm">' + def.steps.map(function (s) {
      var ask = s.q != null, extra = "";
      if (ask) extra = '<ul class="dgm-br"><li><b>' + esc(s.y || tr("Ya")) + "</b> " + esc(tr("lanjut")) + "</li><li><b>" + esc(s.n || tr("Tidak")) + "</b> " + esc(goTo(s.to)) + "</li></ul>";
      else if (s.go != null) extra = '<p class="dgm-go">' + esc(goTo(s.go)) + "</p>";
      return '<li class="dgm-s' + (ask ? " ask" : "") + '" style="--l:' + s.l + '"><span class="dgm-who">' + esc(lanes[s.l]) + '</span><p class="dgm-t">' + esc(ask ? s.q : s.t) + "</p>" + extra + "</li>";
    }).join("") + "</ol>";
  }
  function usecasePhone(def) {
    var cases = def.cases, rel = def.rel || [];
    return '<div class="dgm-uc"><p class="dgm-sys">' + esc(def.system) + "</p>" + def.actors.map(function (a) {
      return '<section class="dgm-ac' + (a.r ? " ext" : "") + '"><h4>' + esc(a.n) + "</h4><ul>" + a.c.map(function (i) {
        var more = rel.filter(function (r) { return r[0] === i; }).map(function (r) { return "<small>«" + esc(r[2]) + "» " + esc(cases[r[1]]) + "</small>"; }).join("");
        return "<li>" + esc(cases[i]) + more + "</li>";
      }).join("") + "</ul></section>";
    }).join("") + "</div>";
  }
  function phoneToggle() { return '<button type="button" class="dgm-toggle" aria-expanded="false">' + esc(tr("Lihat bentuk diagram")) + "</button>"; }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".dgm-toggle");
    if (!b) return;
    var on = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", String(on));
    b.textContent = tr(on ? "Sembunyikan bentuk diagram" : "Lihat bentuk diagram");
    b.parentNode.classList.toggle("show-svg", on);
  });

  /* ---------- Bagian diagram di halaman detail ---------- */
  function section(item) {
    var f = (window.FLOWS || {})[item.id];
    if (!f) return "";
    var html = "";
    if (f.activity) {
      var ad = localized(f.activity), a = activity(ad, "Activity diagram " + item.title);
      html +=
        '<section class="dgs" id="dg-activity" aria-labelledby="dg-activity-h">' +
          '<h3 id="dg-activity-h">Activity diagram</h3>' +
          '<p class="dgs-p">' + esc(tr("Urutan langkah dari awal sampai selesai. Tiap jalur menunjukkan siapa atau komponen apa yang mengerjakan langkah itu. Belah ketupat adalah percabangan, garis putus-putus menuju jawaban selain lanjut.")) + '</p>' +
          activityPhone(ad) + phoneToggle() +
          '<div class="dg-wrap" tabindex="0" role="group" aria-label="' + "Activity diagram" + '">' + a.svg + activityNarrow(ad, "Activity diagram " + item.title) + "</div>" +
          '<details class="dg-alt"><summary>' + esc(tr("Baca sebagai daftar langkah")) + '</summary>' + a.alt + "</details>" +
        "</section>";
    }
    if (f.usecase) {
      var ud = localized(f.usecase), u = usecase(ud, "Use case diagram " + item.title);
      html +=
        '<section class="dgs" id="dg-usecase" aria-labelledby="dg-usecase-h">' +
          '<h3 id="dg-usecase-h">Use case diagram</h3>' +
          '<p class="dgs-p">' + esc(tr("Siapa saja yang memakai sistem dan apa yang bisa mereka lakukan. Tokoh di kiri adalah pengguna, tokoh di kanan adalah sistem atau perangkat luar yang ikut terlibat.")) + '</p>' +
          usecasePhone(ud) + phoneToggle() +
          '<div class="dg-wrap" tabindex="0" role="group" aria-label="' + "Use case diagram" + '">' + u.svg + usecaseNarrow(ud, "Use case diagram " + item.title) + "</div>" +
          '<details class="dg-alt"><summary>' + esc(tr("Baca sebagai daftar")) + '</summary>' + u.alt + "</details>" +
        "</section>";
    }
    return html;
  }

  window.Diagram = { section: section, has: function (id) { return !!(window.FLOWS || {})[id]; } };
})();
