/* Meta4 — "data terrain" WebGL background. Raw WebGL1, no dependencies. */
(function () {
  'use strict';

  var root = document.documentElement;
  var canvas = document.getElementById('gl');
  var gl = canvas && canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { root.classList.add('no-gl'); return; }
  root.classList.add('has-gl');

  var VERT = [
    'attribute vec2 aPos;',
    'uniform mat4 uVP;',
    'uniform float uTime, uAmp, uShift, uSpZ, uSize, uDpr, uAspect, uHalfW;',
    'uniform vec2 uPtr;',
    'varying float vT, vA;',
    'float wave(vec2 p, float t) {',
    '  return 0.55 * sin(p.x * 0.28 + p.y * 0.10 + t * 0.45)',
    '       + 0.35 * cos(p.y * 0.36 - p.x * 0.14 - t * 0.35)',
    '       + 0.10 * sin((p.x - p.y) * 0.6 + t * 0.7);',
    '}',
    'void main() {',
    // Points slide toward the camera by the sub-cell part of uShift; the wave samples world
    // coordinates so each dot keeps a lattice position and the terrain appears to travel.
    '  float off = mod(uShift, uSpZ);',
    '  float n = wave(vec2(aPos.x, aPos.y + off - uShift), uTime);',
    '  float h = n * 0.7 * uAmp;',
    '  vec4 pos = vec4(aPos.x, h, aPos.y + off, 1.0);',
    '  vec4 c = uVP * pos;',
    '  vec2 d = (c.xy / max(c.w, 0.001) - uPtr) * vec2(uAspect, 1.0);',
    '  float lift = exp(-dot(d, d) / 0.0648);', // gaussian, sigma 0.18 NDC
    '  pos.y += lift * 0.45;',
    '  c = uVP * pos;',
    '  gl_Position = c;',
    '  float w = max(c.w, 0.001);',
    '  float ps = min(uSize * uDpr / w * (1.0 + 0.5 * lift), 4.0 * uDpr);',
    '  gl_PointSize = ps;',
    // sub-2px points alias into moire near the horizon, so fade them with their size
    '  float fog = (1.0 - smoothstep(10.0, 38.0, w)) * smoothstep(0.8, 3.0, w) * smoothstep(0.6, 2.2, ps)',
    '            * (1.0 - smoothstep(0.65, 1.0, abs(aPos.x) / uHalfW));',
    '  float crest = clamp(n * 0.5 + 0.5, 0.0, 1.0);',
    '  float near = 1.0 - smoothstep(4.0, 40.0, w);',
    '  vT = clamp(crest * 0.6 + near * 0.4 + lift * 0.6, 0.0, 1.0);',
    '  vA = fog;',
    '}'
  ].join('\n');

  var FRAG = [
    'precision mediump float;',
    'uniform float uDim;',
    'varying float vT, vA;',
    'void main() {',
    '  float d = length(gl_PointCoord - 0.5);',
    '  if (d > 0.5) discard;',
    '  vec3 col = mix(vec3(0.200, 0.255, 0.333), vec3(0.220, 0.741, 0.973), vT);', // #334155 -> #38BDF8
    '  float a = (0.18 + 0.37 * vT) * vA * uDim * (1.0 - smoothstep(0.25, 0.5, d));',
    '  gl_FragColor = vec4(col, a);',
    '}'
  ].join('\n');

  var prog, buf, loc = {}, count = 0, small = null, halfW = 26, spZ = 0.4, size = 22;
  var raf = 0, staticRaf = 0, last = 0, dead = false, lost = false;
  var time = 0, sp = 0, dim = 1, vel = 0, prevY = window.scrollY;
  var px = 9, py = 9, tx = 9, ty = 9; // pointer NDC; 9 = off-screen
  var proj = new Float32Array(16), view = new Float32Array(16), vp = new Float32Array(16);
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = mq.matches;

  function fail() {
    dead = true;
    stop();
    root.classList.remove('has-gl');
    root.classList.add('no-gl');
  }

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }

  function init() {
    var vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
    prog = gl.createProgram();
    if (vs && fs) { gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog); }
    if (!vs || !fs || !gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) fail(); // a lost context also reports failure; wait for restore instead
      return false;
    }
    gl.useProgram(prog);
    ['uVP', 'uTime', 'uAmp', 'uShift', 'uSpZ', 'uSize', 'uDpr', 'uAspect', 'uHalfW', 'uPtr', 'uDim'].forEach(function (n) {
      loc[n] = gl.getUniformLocation(prog, n);
    });
    loc.aPos = gl.getAttribLocation(prog, 'aPos');
    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.clearColor(2 / 255, 6 / 255, 23 / 255, 1); // #020617
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    small = null;
    buildGrid();
    return true;
  }

  function buildGrid() {
    small = window.innerWidth < 768;
    var cols = small ? 90 : 180, rows = small ? 60 : 110, zNear = 4, zFar = -36;
    halfW = small ? 16 : 26;
    size = small ? 28 : 26;
    spZ = (zNear - zFar) / (rows - 1);
    var data = new Float32Array(cols * rows * 2), i = 0;
    // Far rows first so nearer (brighter) points blend over them without a depth buffer.
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        data[i++] = -halfW + (2 * halfW * c) / (cols - 1);
        data[i++] = zFar + spZ * r;
      }
    }
    count = cols * rows;
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (!lost && !dead && (window.innerWidth < 768) !== small) buildGrid();
  }

  // --- tiny column-major mat4 helpers (write into preallocated arrays) ---
  function perspective(o, fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    o.fill(0);
    o[0] = f / aspect; o[5] = f; o[10] = (far + near) * nf; o[11] = -1; o[14] = 2 * far * near * nf;
  }
  function lookAt(o, ex, ey, ez, cx, cy, cz) {
    var zx = ex - cx, zy = ey - cy, zz = ez - cz, l = 1 / Math.hypot(zx, zy, zz);
    zx *= l; zy *= l; zz *= l;
    var xx = zz, xz = -zx; // cross((0,1,0), z), x.y is 0
    l = 1 / Math.hypot(xx, xz); xx *= l; xz *= l;
    var yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx; // cross(z, x)
    o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0;
    o[4] = 0; o[5] = yy; o[6] = zy; o[7] = 0;
    o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0;
    o[12] = -(xx * ex + xz * ez); o[13] = -(yx * ex + yy * ey + yz * ez); o[14] = -(zx * ex + zy * ey + zz * ez); o[15] = 1;
  }
  function multiply(o, a, b) {
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
  }

  function targets() {
    var y = window.scrollY, ih = window.innerHeight;
    return {
      p: Math.min(1, y / Math.max(1, root.scrollHeight - ih)),
      dim: y >= ih ? 0.6 : 1 - 0.4 * (y / ih),
      y: y
    };
  }

  function update(dt) {
    var y = window.scrollY, ih = window.innerHeight;
    var a = 1 - Math.exp(-3.7 * dt); // ~0.06 per frame at 60fps
    sp += (Math.min(1, y / Math.max(1, root.scrollHeight - ih)) - sp) * a;
    dim += ((y >= ih ? 0.6 : 1 - 0.4 * (y / ih)) - dim) * a;
    vel += ((y - prevY) / dt - vel) * (1 - Math.exp(-6 * dt));
    prevY = y;
    var b = 1 - Math.exp(-8 * dt);
    px += (tx - px) * b; py += (ty - py) * b;
    time += dt;
  }

  function draw(ptrX, ptrY) {
    var w = canvas.width, h = canvas.height, aspect = w / Math.max(1, h);
    var e = sp * sp * (3 - 2 * sp); // smoothstep: camera eases out of the hero and into the overhead view
    perspective(proj, (aspect < 1 ? 65 : 50) * Math.PI / 180, aspect, 0.1, 100);
    lookAt(view, 0, 2.2 + 3.3 * e, 4 + 2 * e, 0, 1.9 * (1 - e), -30 + 10 * e);
    multiply(vp, proj, view);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(loc.uVP, false, vp);
    gl.uniform1f(loc.uTime, time);
    gl.uniform1f(loc.uAmp, 1 + 0.6 * Math.min(Math.abs(vel) / 3000, 1));
    gl.uniform1f(loc.uShift, sp * 30);
    gl.uniform1f(loc.uSpZ, spZ);
    gl.uniform1f(loc.uSize, size);
    gl.uniform1f(loc.uDpr, Math.min(window.devicePixelRatio || 1, 1.75));
    gl.uniform1f(loc.uAspect, aspect);
    gl.uniform1f(loc.uHalfW, halfW);
    gl.uniform2f(loc.uPtr, ptrX, ptrY);
    gl.uniform1f(loc.uDim, dim);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
    last = now;
    update(Math.max(dt, 1e-3));
    draw(px, py);
  }

  function start() {
    if (raf || dead || lost || reduced || document.hidden) return;
    last = 0;
    prevY = window.scrollY;
    raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  // Reduced motion: one frame, time frozen, camera snapped to the current scroll, no pointer ripple.
  function renderStatic() {
    if (staticRaf || dead || lost) return;
    staticRaf = requestAnimationFrame(function () {
      staticRaf = 0;
      var t = targets();
      sp = t.p; dim = t.dim; vel = 0; prevY = t.y;
      draw(9, 9);
    });
  }

  function onMotionPref(e) {
    reduced = e.matches;
    if (reduced) { stop(); renderStatic(); } else start();
  }

  if (!init()) return;
  resize();

  window.addEventListener('resize', function () { resize(); if (reduced) renderStatic(); });
  window.addEventListener('scroll', function () { if (reduced) renderStatic(); }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = 1 - (e.clientY / window.innerHeight) * 2;
    if (px > 8) { px = tx; py = ty; } // first move: appear in place instead of sweeping in from off-screen
  }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  if (mq.addEventListener) mq.addEventListener('change', onMotionPref); else mq.addListener(onMotionPref);

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    lost = true;
    stop();
  });
  canvas.addEventListener('webglcontextrestored', function () {
    lost = false;
    if (!init()) return;
    resize();
    if (reduced) renderStatic(); else start();
  });

  if (reduced) renderStatic(); else start();
})();
