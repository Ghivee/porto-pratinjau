/* =========================================================
   Galeri dokumentasi kegiatan (lomba dan lainnya): slide foto yang
   melebur lewat noise (WebGL), dari komponen Morph Gallery di
   prompt3.md, ditulis ulang dalam JavaScript biasa. Panah, thumbnail,
   geser jari, keyboard, dan putar otomatis sama dengan komponennya.

   Data dari window.PORTFOLIO.site.moments (lihat data.js). Detail
   kegiatan (judul, tanggal, tempat, hasil, cerita, label) tampil di
   bilah di bawah galeri, bukan di atas foto.

   Tekstur WebGL butuh gambar satu asal (atau header CORS): online tidak
   masalah. Dibuka langsung dari folder (file://), foto dimuat dari
   assets/js/slides-local.js (dibuat tools/build-local-gallery.py). Bila
   WebGL tetap gagal, galeri memakai pudar kabur bertahap sebagai cadangan.
   ========================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO || {};
  var section = document.getElementById("galeri");
  var mount = document.getElementById("mg");
  if (!section || !mount) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var esc = function (v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };

  /* ---------- Slide: dokumentasi kegiatan ---------- */
  var slides = ((P.site || {}).moments || []).filter(function (m) { return m && m.src; }).map(function (m) {
    return {
      src: window.pfpShot(m.src), thumb: window.pfpThumb(m),
      title: m.title || "Kegiatan", date: m.date || "", place: m.place || "", badge: m.badge || "",
      desc: m.desc || "", tags: Array.isArray(m.tags) ? m.tags : [],
      alt: m.alt || m.title || "Dokumentasi kegiatan"
    };
  });
  var n = slides.length;


  /* ---------- Keadaan kosong: belum ada foto ---------- */
  if (!n) {
    mount.innerHTML = '<div class="mg-empty"><p>Dokumentasi lomba dan kegiatan sedang disiapkan.</p></div>';
    return;
  }

  /* ---------- DOM: galeri seperti komponen, detail kegiatan di bilah bawah ---------- */
  mount.innerHTML =
    '<section class="mg" id="mg-root" role="region" aria-roledescription="carousel" aria-label="Dokumentasi kegiatan" tabindex="0">' +
      '<div class="mg-stage" id="mg-stage">' +
        '<img class="mg-ph" id="mg-ph" alt="" width="1600" height="1000" decoding="async" draggable="false">' +
        '<canvas class="mg-canvas" id="mg-canvas" aria-hidden="true"></canvas>' +
        '<div class="mg-fb" id="mg-fb" hidden></div>' +
        '<div class="mg-spin" id="mg-spin" role="status"><i aria-hidden="true"></i><span id="mg-spin-t">Memuat foto</span></div>' +
        '<div class="mg-grad" aria-hidden="true"></div>' +
        (n > 1 ?
          '<button type="button" class="mg-arrow mg-prev" id="mg-prev" aria-label="Foto sebelumnya"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg></button>' +
          '<button type="button" class="mg-arrow mg-next" id="mg-next" aria-label="Foto berikutnya"><svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></button>' +
          '<ul class="mg-thumbs" id="mg-thumbs">' + slides.map(function (s, i) {
            return '<li><button type="button" class="mg-th" data-i="' + i + '" aria-label="Tampilkan ' + esc(s.title) + '" aria-current="false">' +
              '<img src="' + esc(s.thumb) + '" alt="" width="80" height="50" loading="lazy" decoding="async"></button></li>';
          }).join("") + "</ul>" : "") +
      '<article class="mg-detail" id="mg-detail">' +
        '<div class="mg-d-head">' +
          '<p class="mg-meta"><span id="mg-date"></span><span id="mg-place"></span></p>' +
          '<h3 id="mg-title">' + esc(slides[0].title) + '</h3>' +
          '<p class="mg-badge" id="mg-badge"></p>' +
        "</div>" +
        '<div class="mg-d-body"><p class="mg-desc" id="mg-desc"></p><ul class="mg-tags" id="mg-tags"></ul></div>' +
      "</article>" +
      "</div>" +
      '<span class="sr-only" id="mg-sr" aria-live="polite"></span>' +
    "</section>";

  var $ = function (id) { return document.getElementById(id); };
  var root = $("mg-root"), stage = $("mg-stage"), canvas = $("mg-canvas"), fb = $("mg-fb");
  var ph = $("mg-ph"), spin = $("mg-spin"), spinT = $("mg-spin-t"), detail = $("mg-detail");
  var thumbs = Array.prototype.slice.call(mount.querySelectorAll(".mg-th"));
  root.classList.add("mg-loading");

  /* ---------- Keadaan ---------- */
  var active = 0;        /* slide yang dipilih pengguna */
  var tuning = { duration: 1500, noiseScale: 3.5, edge: 0.15, drift: 0.5 };
  var failed = false;

  /* Indikator memuat: tampil bila menunggu lebih dari 200 ms, sehingga tidak berkedip */
  var spinTimer = 0;
  function spinOn(text, now) {
    root.classList.add("mg-loading");
    spinT.textContent = text || "Memuat foto";
    clearTimeout(spinTimer);
    if (now) { spin.classList.add("on"); return; }
    spinTimer = setTimeout(function () { spin.classList.add("on"); }, 200);
  }
  function spinOff() { clearTimeout(spinTimer); spin.classList.remove("on"); root.classList.remove("mg-loading"); }

  function setUI(i) {
    var sl = slides[i];
    $("mg-date").textContent = sl.date;
    $("mg-place").textContent = sl.place;
    $("mg-title").textContent = sl.title;
    $("mg-badge").textContent = sl.badge;
    $("mg-badge").hidden = !sl.badge;
    $("mg-desc").textContent = sl.desc;
    $("mg-desc").hidden = !sl.desc;
    $("mg-tags").innerHTML = sl.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    detail.classList.remove("swap"); void detail.offsetWidth; detail.classList.add("swap");
    ph.src = sl.thumb;
    $("mg-sr").textContent = sl.title + (sl.date ? ", " + sl.date : "") + (sl.place ? ", " + sl.place : "") + ". " + (i + 1) + " dari " + n;
    thumbs.forEach(function (b, k) { b.setAttribute("aria-current", k === i ? "true" : "false"); });
    var b = thumbs[i], strip = $("mg-thumbs");
    if (b && strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
    }
    if (failed) showFallback(i);
  }

  /* ---------- Cadangan tanpa shader ---------- */
  function showFallback(i) {
    if (!fb.children.length) {
      fb.innerHTML = slides.map(function (s, k) {
        return '<img src="' + esc(s.src) + '" alt="' + esc(s.alt) + '" width="1600" height="1000" decoding="async"' + (k ? ' loading="lazy"' : "") + ">";
      }).join("");
    }
    fb.hidden = false;
    canvas.hidden = true;
    ph.hidden = true;
    spinOff();
    Array.prototype.forEach.call(fb.children, function (im, k) {
      im.classList.toggle("on", k === i);
      im.setAttribute("aria-hidden", k === i ? "false" : "true");
    });
  }
  function fail() { failed = true; showFallback(active); }

  /* ---------- WebGL ---------- */
  var VERT = "attribute vec2 a_position;varying vec2 v_uv;void main(){v_uv=a_position*0.5+0.5;gl_Position=vec4(a_position,0.0,1.0);}";
  var FRAG = [
    "precision highp float;",
    "uniform sampler2D u_from;uniform sampler2D u_to;uniform float u_progress;uniform vec2 u_resolution;",
    "uniform float u_fromAspect;uniform float u_toAspect;uniform float u_scale;uniform float u_direction;uniform float u_edge;uniform float u_drift;",
    "varying vec2 v_uv;",
    "vec3 permute(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}",
    "float snoise(vec2 v){",
    "  const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);",
    "  vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);",
    "  vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);",
    "  vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.0);",
    "  vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));",
    "  vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);",
    "  m=m*m;m=m*m;",
    "  vec3 x=2.0*fract(p*C.www)-1.0;vec3 h=abs(x)-0.5;vec3 ox=floor(x+0.5);vec3 a0=x-ox;",
    "  m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);",
    "  vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;",
    "  return 130.0*dot(m,g);",
    "}",
    "float fbm(vec2 v){float value=0.0;float amplitude=0.5;for(int i=0;i<5;i++){value+=amplitude*snoise(v);v*=2.0;amplitude*=0.5;}return value;}",
    "vec2 mirror(vec2 uv){return 1.0-abs(1.0-mod(uv,2.0));}",
    "vec2 coverUV(vec2 uv,float imgAspect){",
    "  float canvasAspect=u_resolution.x/u_resolution.y;",
    "  vec2 scale=(canvasAspect>imgAspect)?vec2(1.0,imgAspect/canvasAspect):vec2(canvasAspect/imgAspect,1.0);",
    "  return mirror((uv-0.5)*scale+0.5);",
    "}",
    "void main(){",
    "  float adjusted=u_progress*(1.0+2.0*u_edge)-u_edge;",
    "  float noise=fbm(v_uv*u_scale+vec2(0.0,u_progress*u_direction))*0.5+0.5;",
    "  noise=smoothstep(0.0,2.0,length(texture2D(u_to,coverUV(v_uv,u_toAspect)).rgb)+noise);",
    "  float mixFactor=1.0-smoothstep(adjusted-u_edge,adjusted+u_edge,noise);",
    "  vec2 fromUV=coverUV(v_uv+vec2(0.0,noise*u_progress*u_drift*u_direction),u_fromAspect);",
    "  vec2 toUV=coverUV(v_uv+vec2(0.0,noise*(1.0-u_progress)*-0.5*u_drift*u_direction),u_toAspect);",
    "  gl_FragColor=mix(texture2D(u_from,fromUV),texture2D(u_to,toUV),mixFactor);",
    "}"
  ].join("\n");

  var easeInOutQuint = function (t) {
    var x = clamp(t, 0, 1);
    return x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2;
  };

  var gl = null, program = null, buffer = null, U = {};
  var textures = [], aspects = [], loading = [];
  var from = 0, to = 0, progress = 1, startedAt = 0, direction = 1;
  var raf = 0, dirty = true, disposed = false, firstDrawn = false;

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  function initGL() {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false }) || canvas.getContext("experimental-webgl");
    if (!gl) throw new Error("tanpa WebGL");
    var v = compile(gl.VERTEX_SHADER, VERT), f = compile(gl.FRAGMENT_SHADER, FRAG);
    program = gl.createProgram();
    gl.attachShader(program, v); gl.attachShader(program, f);
    gl.linkProgram(program);
    gl.deleteShader(v); gl.deleteShader(f);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["from", "to", "progress", "resolution", "fromAspect", "toAspect", "scale", "direction", "edge", "drift"].forEach(function (k) {
      U[k] = gl.getUniformLocation(program, "u_" + k);
    });
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.crossOrigin = "anonymous";
      im.decoding = "async";
      im.onload = function () { resolve(im); };
      im.onerror = function () { reject(new Error("gagal memuat " + src)); };
      im.src = (window.SLIDE_DATA && window.SLIDE_DATA[src]) || src;
    });
  }

  /* Tekstur dimuat sesuai kebutuhan dan dibuang bila terlalu jauh dari slide aktif */
  var MAX_TEX = window.matchMedia("(max-width: 760px)").matches ? 6 : 10;
  function evict() {
    var held = [];
    textures.forEach(function (t, i) { if (t) held.push(i); });
    if (held.length <= MAX_TEX) return;
    var dist = function (i) { var d = Math.abs(i - active); return Math.min(d, n - d); };
    held.filter(function (i) { return i !== from && i !== to && i !== active; })
      .sort(function (a, b) { return dist(b) - dist(a); })
      .slice(0, held.length - MAX_TEX)
      .forEach(function (i) { gl.deleteTexture(textures[i]); textures[i] = null; loading[i] = null; });
  }
  function ensure(i) {
    if (textures[i]) return Promise.resolve(true);
    if (loading[i]) return loading[i];
    loading[i] = loadImage(slides[i].src).then(function (im) {
      if (disposed || failed) return false;
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); /* gagal bila lintas asal */
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      textures[i] = tex;
      aspects[i] = im.naturalWidth / Math.max(im.naturalHeight, 1);
      evict();
      return true;
    }).catch(function () { loading[i] = null; return false; });
    return loading[i];
  }

  function resize() {
    if (!gl) return;
    var dpr = Math.min(window.devicePixelRatio || 1, window.pfpLite ? 1.25 : 2);
    var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h || (canvas.width === w && canvas.height === h)) return;
    canvas.width = w; canvas.height = h;
    gl.viewport(0, 0, w, h);
    dirty = true; kick();
  }

  function draw() {
    var ft = textures[from] || textures[to], tt = textures[to] || textures[from];
    if (!ft || !tt) return;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ft); gl.uniform1i(U.from, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tt); gl.uniform1i(U.to, 1);
    gl.uniform1f(U.progress, progress);
    gl.uniform2f(U.resolution, canvas.width, canvas.height);
    gl.uniform1f(U.fromAspect, aspects[from] || aspects[to] || 1);
    gl.uniform1f(U.toAspect, aspects[to] || aspects[from] || 1);
    gl.uniform1f(U.scale, tuning.noiseScale);
    gl.uniform1f(U.direction, direction);
    gl.uniform1f(U.edge, Math.max(tuning.edge, 0.001));
    gl.uniform1f(U.drift, tuning.drift);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!firstDrawn) { firstDrawn = true; canvas.classList.add("ready"); spinOff(); }
  }

  function frame() {
    raf = 0;
    if (disposed || failed) return;
    if (progress < 1) {
      var span = reduced ? 0 : Math.max(tuning.duration, 1);
      progress = span === 0 ? 1 : easeInOutQuint((performance.now() - startedAt) / span);
      dirty = true;
    }
    if (dirty) { dirty = false; try { draw(); } catch (e) { fail(); return; } }
    if (progress < 1) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && !failed) raf = requestAnimationFrame(frame); }

  /* Memuat tekstur dengan percobaan ulang; gagal total baru pindah ke cadangan */
  function ensureRetry(i, tries) {
    return ensure(i).then(function (ok) {
      if (ok || failed || tries <= 0) return ok;
      return new Promise(function (r) { setTimeout(r, 900); }).then(function () { return ensureRetry(i, tries - 1); });
    });
  }
  /* Pramuat slide di sekitar yang aktif saat browser lengang, supaya perpindahan tidak menunggu */
  var warmTimer = 0;
  function warm() {
    clearTimeout(warmTimer);
    warmTimer = setTimeout(function () {
      if (failed || disposed) return;
      var order = [1, -1, 2, -2];
      (function next(k) {
        if (k >= order.length || failed || disposed) return;
        ensure(((active + order[k]) % n + n) % n).then(function () { next(k + 1); });
      })(0);
    }, 250);
  }

  /* Pindah ke slide i: tekstur dimuat dulu, baru dilebur */
  var seq = 0;
  function go(next) {
    next = ((next % n) + n) % n;
    if (next === active) return;
    var prevShown = progress < 1 ? to : active;
    active = next;
    setUI(active);
    if (failed) return;
    var mine = ++seq;
    if (!textures[next]) spinOn("Memuat foto");
    ensureRetry(next, 2).then(function (ok) {
      if (mine !== seq || disposed) return;
      spinOff();
      if (!ok) { if (!failed) fail(); return; }
      from = prevShown; to = next;
      var fwd = ((to - from + n) % n) * 2 <= n;
      direction = fwd ? 1 : -1;
      progress = 0; startedAt = performance.now();
      dirty = true; kick();
      warm();
    });
  }

  function start() {
    try { initGL(); } catch (e) { fail(); return; }
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
    canvas.addEventListener("webglcontextrestored", function () {
      textures = []; loading = []; firstDrawn = false;
      canvas.classList.remove("ready");
      spinOn("Memuat foto", true);
      try { initGL(); } catch (e) { fail(); return; }
      resize();
      ensureRetry(active, 2).then(function (ok) { if (!ok) { fail(); return; } from = to = active; progress = 1; dirty = true; kick(); warm(); });
    });
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas); else window.addEventListener("resize", resize);
    resize();
    spinOn("Memuat foto", true);
    ensureRetry(0, 2).then(function (ok) {
      if (!ok) { fail(); return; }
      from = to = 0; progress = 1; dirty = true; resize(); kick(); warm();
    });
  }

  /* ---------- Kontrol ---------- */
  if (n > 1) {
    $("mg-prev").addEventListener("click", function () { go(active - 1); });
    $("mg-next").addEventListener("click", function () { go(active + 1); });
    thumbs.forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.i); }); });
  }

  root.addEventListener("keydown", function (e) {
    if (e.target !== root) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
  });

  /* Geser lebih dari 48px untuk berpindah */
  var sx = null;
  stage.addEventListener("pointerdown", function (e) { sx = e.clientX; });
  stage.addEventListener("pointerup", function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 48) go(active + (dx < 0 ? 1 : -1));
  });
  stage.style.touchAction = "pan-y";

  /* Putar otomatis tiap 4,5 detik, seperti komponen: berhenti saat kursor atau fokus di galeri,
     saat tab tersembunyi, saat galeri di luar layar, dan selama foto dimuat. Mati bila pengguna
     meminta gerak dikurangi. */
  var paused = false, hidden = document.hidden, inView = false;
  root.addEventListener("mouseenter", function () { paused = true; });
  root.addEventListener("mouseleave", function () { paused = false; });
  root.addEventListener("focusin", function () { paused = true; });
  root.addEventListener("focusout", function () { paused = false; });
  document.addEventListener("visibilitychange", function () { hidden = document.hidden; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: 0.35 }).observe(root);
  } else inView = true;
  if (!reduced && n > 1) {
    window.setInterval(function () {
      if (!paused && !hidden && inView && progress >= 1 && !root.classList.contains("mg-loading")) go(active + 1);
    }, 4500);
  }

  /* Foto dan shader baru disiapkan saat galeri mendekati layar. */
  function boot() {
  setUI(0);
  if (location.protocol === "file:") {
    /* Dibuka dari folder: muat foto sebagai data: (tools/build-local-gallery.py) agar shader bisa membacanya */
    var sc = document.createElement("script");
    sc.src = "assets/js/slides-local.js";
    sc.onload = start;
    sc.onerror = start;
    document.head.appendChild(sc);
  } else start();
  }
  /* Diamati setelah semua bagian tergambar; sebelum itu galeri masih tampak dekat dengan atas halaman. */
  function watch() {
    if (!("IntersectionObserver" in window)) { boot(); return; }
    var near = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { near.disconnect(); boot(); } }, { rootMargin: "700px 0px" });
    near.observe(root);
  }
  if (document.readyState === "complete") watch(); else window.addEventListener("load", watch);
})();
