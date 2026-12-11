// Smooth (inertial) scrolling on every page, and the interactive WebGL dot field behind the home hero.
// Motion is skipped for visitors who ask their system for reduced motion.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion && window.Lenis) new Lenis({ autoRaf: true, lerp: 0.1 });

const canvas = document.querySelector('.hero-gl');
const gl = canvas && canvas.getContext('webgl', { antialias: false });

if (gl) {
  // Teal dots on a 24px grid. Their size moves in slow waves; near the pointer they swell, darken and
  // step aside (a lens that trails the cursor). Each click sends out a ripple ring.
  // Faded out on the left and bottom so the dots stay clear of the hero text, except briefly under a ripple.
  const RIPPLES = 4;
  const frag = `
    precision mediump float;
    uniform vec2 res; uniform vec2 mouse; uniform float hover; uniform float time; uniform float dpr;
    uniform vec3 rip[${RIPPLES}]; // x, y, start time
    void main() {
      vec2 p = gl_FragCoord.xy / dpr;
      float gap = 24.0;
      vec2 c = (floor(p / gap) + 0.5) * gap;
      float wave = (sin(c.x * 0.018 + time * 0.8) + sin(c.y * 0.022 - time * 0.6) + sin((c.x + c.y) * 0.01 + time * 0.5)) / 6.0 + 0.5;
      vec2 away = c - mouse;
      float dm = length(away);
      float near = hover * exp(-pow(dm / 190.0, 2.0));
      vec2 centre = c + away / max(dm, 0.001) * 6.0 * near;
      float ring = 0.0;
      for (int i = 0; i < ${RIPPLES}; i++) {
        float age = time - rip[i].z;
        float d = distance(c, rip[i].xy);
        ring += step(0.0, age) * exp(-pow((d - age * 380.0) / 34.0, 2.0)) * exp(-age * 1.4);
      }
      ring = min(ring, 1.0);
      float radius = 0.6 + 1.2 * wave + 2.6 * near + 2.2 * ring;
      float dot = 1.0 - smoothstep(radius - 0.6, radius + 0.6, distance(p, centre));
      float mask = smoothstep(0.45, 0.95, gl_FragCoord.x / res.x) * smoothstep(0.25, 0.55, gl_FragCoord.y / res.y);
      mask = max(mask, max(0.6 * ring, 0.3 * near));
      float a = dot * mask * (0.6 + 0.4 * ring + 0.35 * near);
      vec3 col = mix(vec3(0.478, 0.804, 0.780), vec3(0.0), 0.55 * near); // #7acdc7, darkening toward black
      gl_FragColor = vec4(col * a, a); // premultiplied
    }`;
  const vert = 'attribute vec2 pos; void main() { gl_Position = vec4(pos, 0.0, 1.0); }';

  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(prog, 0, 'pos');
  gl.linkProgram(prog);
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const u = (name) => gl.getUniformLocation(prog, name);
  const target = [0, 0], mouse = [0, 0];
  let inside = 0, hover = 0, visible = true;
  const ripples = new Float32Array(RIPPLES * 3).fill(-100); // start long ago = invisible
  let nextRipple = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u('res'), canvas.width, canvas.height);
    gl.uniform1f(u('dpr'), dpr);
  };
  const draw = (t) => {
    gl.uniform2f(u('mouse'), mouse[0], mouse[1]);
    gl.uniform1f(u('hover'), hover);
    gl.uniform1f(u('time'), t / 1000);
    gl.uniform3fv(u('rip[0]'), ripples);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (t) => {
    if (visible) {
      // Ease the lens toward the pointer so it trails rather than jumps.
      mouse[0] += (target[0] - mouse[0]) * 0.12;
      mouse[1] += (target[1] - mouse[1]) * 0.12;
      hover += (inside - hover) * 0.08;
      draw(t);
    }
    requestAnimationFrame(loop);
  };

  // Canvas-local CSS px, origin bottom-left like gl_FragCoord.
  const local = (x, y) => { const r = canvas.getBoundingClientRect(); return [x - r.left, r.bottom - y]; };
  const ripple = (x, y) => {
    ripples.set([...local(x, y), performance.now() / 1000], nextRipple * 3);
    nextRipple = (nextRipple + 1) % RIPPLES;
  };

  const hero = canvas.parentElement;
  hero.addEventListener('pointermove', (e) => {
    [target[0], target[1]] = local(e.clientX, e.clientY);
    if (hover < 0.05) [mouse[0], mouse[1]] = target; // don't sweep in from the last exit point
    inside = 1;
    if (reduceMotion) { [mouse[0], mouse[1]] = target; hover = 1; draw(0); }
  });
  hero.addEventListener('pointerleave', () => { inside = 0; if (reduceMotion) { hover = 0; draw(0); } });

  new ResizeObserver(() => { resize(); if (reduceMotion) draw(0); }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  resize();

  if (reduceMotion) draw(0);
  else {
    hero.addEventListener('pointerdown', (e) => ripple(e.clientX, e.clientY));
    // One ripple from the portrait on load hints that the field responds.
    const portrait = document.querySelector('.portrait');
    if (portrait) setTimeout(() => {
      const r = portrait.getBoundingClientRect();
      ripple(r.left + r.width / 2, r.top + r.height / 2);
    }, 600);
    requestAnimationFrame(loop);
  }
}
