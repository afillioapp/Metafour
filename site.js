// Smooth (inertial) scrolling on every page, and the WebGL dot field behind the home hero.
// Both are skipped for visitors who ask their system for reduced motion.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion && window.Lenis) new Lenis({ autoRaf: true, lerp: 0.1 });

const canvas = document.querySelector('.hero-gl');
const gl = canvas && canvas.getContext('webgl', { antialias: false });

if (gl) {
  // Monochrome dots on a 24px grid; their size moves in slow waves and swells near the pointer.
  // Faded out on the left and bottom so the dots never sit behind the hero text or facts row.
  const frag = `
    precision mediump float;
    uniform vec2 res; uniform vec2 mouse; uniform float time; uniform float dpr;
    void main() {
      vec2 p = gl_FragCoord.xy / dpr;
      float gap = 24.0;
      vec2 c = (floor(p / gap) + 0.5) * gap;
      float wave = (sin(c.x * 0.018 + time * 0.8) + sin(c.y * 0.022 - time * 0.6) + sin((c.x + c.y) * 0.01 + time * 0.5)) / 6.0 + 0.5;
      float near = exp(-pow(distance(c, mouse) / 140.0, 2.0));
      float radius = 0.6 + 1.2 * wave + 1.8 * near;
      float dot = 1.0 - smoothstep(radius - 0.6, radius + 0.6, distance(p, c));
      float a = dot * smoothstep(0.45, 0.95, gl_FragCoord.x / res.x) * smoothstep(0.25, 0.55, gl_FragCoord.y / res.y) * 0.55;
      gl_FragColor = vec4(vec3(0.478, 0.804, 0.780) * a, a); // #7acdc7, premultiplied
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
  const mouse = [-999, -999];
  let visible = true;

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
    gl.uniform1f(u('time'), t / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (t) => { if (visible) draw(t); requestAnimationFrame(loop); };

  new ResizeObserver(() => { resize(); if (reduceMotion) draw(0); }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  canvas.parentElement.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse[0] = e.clientX - r.left;
    mouse[1] = r.bottom - e.clientY; // GL origin is bottom-left
  });

  resize();
  if (reduceMotion) draw(0); else requestAnimationFrame(loop);
}
