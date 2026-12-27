'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

import { fallback } from '@/components/fx/storm-fallback';
import { useDark } from '@/lib/use-dark';

/**
 * The hero's night scene, drawn by a small WebGL shader: dark clouds over a calm sea, split by
 * one beam of light that meets the horizon and breaks into its reflection on the waves.
 * Black and white only. It renders at reduced resolution and about 30 frames a second, runs only
 * while on screen, draws one still frame when the visitor asked for less motion, and fades in
 * once the first frame is drawn. Without WebGL the CSS glow behind it stays.
 */

const VERT = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform float uHorizon;
uniform float uRise;
uniform float uBeam;
uniform float uLight;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  float t = uTime;
  // uRise (0 to 1, from the page scroll) lifts the camera up the beam: the sea drops out of sight,
  // the clouds rush past, and a moon rises from below.
  float rise = uRise;
  float h = uHorizon - rise * (uHorizon + 0.25);
  float through = exp(-pow((rise - 0.42) / 0.2, 2.0));
  // Distance from the beam, measured in screen heights so it keeps its shape on any width.
  float dx = (uv.x - 0.5) * aspect;
  float near = exp(-abs(dx) * 2.6);
  float beamLeft = (1.0 - 0.9 * smoothstep(0.45, 0.95, rise)) * uBeam;
  vec3 col;

  if (uv.y > h) {
    // Sky: two layers of drifting cloud, lit where the beam passes through them.
    float y = uv.y - h;
    vec2 p = vec2(dx * 1.5, y * 2.4 + rise * 3.0);
    vec2 q = vec2(fbm(p * 1.2 + vec2(t * 0.018, 0.0)), fbm(p * 1.2 + vec2(5.2, 1.3) - vec2(t * 0.012, 0.0)));
    float d = fbm(p * 1.7 + q * 1.7 + vec2(t * 0.025, t * 0.004));
    // Thicker while the camera passes through the layer, thinner once it's above.
    float cloud = smoothstep(0.32 - through * 0.2, 0.86 - through * 0.15, d) * (1.0 - 0.9 * smoothstep(0.55, 0.95, rise));
    float rim = smoothstep(0.5, 0.75, d) - smoothstep(0.75, 0.95, d);
    col = vec3(0.018 + 0.035 * min(y, 1.0));
    col += cloud * (0.05 + 0.6 * near * near + through * 0.25);
    col += rim * 0.25 * near;
    // The beam: a thin core with a soft halo, fading a little towards the top.
    float core = exp(-pow(dx / (0.0045 + min(y, 1.0) * 0.006), 2.0));
    float halo = exp(-abs(dx) * 16.0) * 0.28 + exp(-abs(dx) * 5.0) * 0.06;
    col += (core * 1.1 + halo) * (1.0 - 0.45 * smoothstep(0.0, 1.0, uv.y)) * (0.85 + 0.3 * cloud) * beamLeft;
  } else {
    // Sea: waves in perspective, the beam's reflection broken up by their crests.
    float y = h - uv.y;
    float z = 0.07 / (y + 0.01);
    vec2 w = vec2(dx * z * 2.2, z * 2.6 + t * 0.22);
    float wave = fbm(w * vec2(1.0, 0.55) + vec2(0.0, t * 0.05));
    float crest = pow(smoothstep(0.45, 0.78, wave), 2.0);
    float spread = 0.015 + y * 0.6;
    float refl = exp(-pow((dx + (wave - 0.5) * y * 0.5) / spread, 2.0));
    float fade = 1.0 - 0.5 * clamp(y / max(uHorizon, 0.01), 0.0, 1.0);
    col = vec3(0.02 + 0.06 * wave * fade);
    col += refl * (0.3 + 2.4 * crest) * fade;
    col += crest * (0.04 + 0.22 * near) * fade;
  }

  // Where the beam meets the horizon: a wide, low glow and a bright line.
  vec2 g = vec2(dx * 0.8, (uv.y - h) * 4.5);
  col += (exp(-length(g) * 7.0) * 0.9 + exp(-length(g) * 2.2) * 0.12) * (0.15 + 0.85 * uBeam);
  col += exp(-abs(uv.y - h) * 420.0) * exp(-abs(dx) * 1.6) * (0.2 + 0.25 * uBeam);

  // The moon: a huge pale disc whose top rises into view, lit at its edge, with a haze around it.
  float shown = smoothstep(0.3, 0.85, rise);
  // Above the clouds the sky is darker, so the words over it stay clear.
  col *= 1.0 - 0.4 * shown;
  if (shown > 0.0) {
    float r = 1.25;
    vec2 c = vec2(0.0, -r - 0.15 + rise * 0.72);
    float dist = length(vec2(dx, uv.y) - c);
    float inside = smoothstep(r + 0.004, r - 0.004, dist);
    float limb = exp(-max(r - dist, 0.0) * 9.0);
    float surface = fbm(vec2(dx, uv.y) * 3.0 + 7.0) * 0.12;
    float disc = inside * (0.05 + 0.34 * limb + surface * 0.5) * smoothstep(-0.2, 0.5, uv.y - c.y - r * 0.4);
    float haze = (1.0 - inside) * exp(-(dist - r) * 6.0) * 0.28;
    col += (disc + haze) * shown;
  }

  // Vignette and film grain, then a soft roll-off so the brightest parts don't clip.
  vec2 v = (uv - 0.5) * vec2(1.0, 1.15);
  col *= 1.0 - 0.7 * dot(v, v);
  col += (hash(gl_FragCoord.xy + fract(t) * 91.0) - 0.5) * 0.035;
  col = 1.0 - exp(-max(col, 0.0) * 1.5);
  // On the light theme the same scene is drawn as its negative: pale mist on paper, the beam an ink line.
  col = mix(col, 1.0 - col * 0.8, uLight);
  fragColor = vec4(col, 1.0);
}`;

function shader(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

/** What shows before the first frame, and where WebGL isn't available: the glow and the beam in CSS. */

/** Below this width the words sit under the scene rather than beside the beam. */
const NARROW = 1024;

/**
 * `horizon` is where the sea meets the sky, as a share of the height from the bottom;
 * `narrowHorizon` is the same below 1024px wide. `rise` (0 to 1) lifts the camera up the beam to
 * the moon: a number for a fixed view, or a ref read every frame (the hero sets it from the
 * scroll). `beam` (0 to 1) is how strong the beam of light is.
 */
export function Storm({
  horizon = 0.34,
  narrowHorizon = 0.5,
  rise = 0,
  beam = 1,
  className = 'absolute inset-0',
}: {
  horizon?: number;
  narrowHorizon?: number;
  rise?: RefObject<number> | number;
  beam?: RefObject<number> | number;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const dark = useDark();
  const light = useRef(dark ? 0 : 1);
  useEffect(() => {
    light.current = dark ? 0 : 1;
  }, [dark]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || !visible) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 size-full opacity-0 transition-opacity duration-1000';
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const vs = shader(gl, gl.VERTEX_SHADER, VERT);
    const fs = shader(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // One triangle that covers the whole canvas.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, 'uTime');
    const uRes = gl.getUniformLocation(program, 'uResolution');
    const uHorizon = gl.getUniformLocation(program, 'uHorizon');
    const uRise = gl.getUniformLocation(program, 'uRise');
    const uBeam = gl.getUniformLocation(program, 'uBeam');
    const uLight = gl.getUniformLocation(program, 'uLight');
    const state = () => [typeof rise === 'number' ? rise : rise.current, typeof beam === 'number' ? beam : beam.current, light.current].join();

    // Clouds and haze are soft anyway, so half resolution looks the same at a quarter of the work.
    const scale = Math.min(window.devicePixelRatio, 2) * 0.5;
    const size = () => {
      canvas.width = Math.max(1, Math.round(el.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(el.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uHorizon, window.innerWidth < NARROW ? narrowHorizon : horizon);
    };
    let drawn = '';
    const draw = (ms: number) => {
      drawn = state();
      gl.uniform1f(uTime, ms * 0.001);
      gl.uniform1f(uRise, typeof rise === 'number' ? rise : rise.current);
      gl.uniform1f(uBeam, typeof beam === 'number' ? beam : beam.current);
      gl.uniform1f(uLight, light.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    size();
    el.appendChild(canvas);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const STILL_AT = 20000;
    const now = () => STILL_AT + (still ? 0 : performance.now());
    let raf = 0;
    let last = -Infinity;
    // About 30 frames a second. For less motion the clouds stand still, and a frame is only drawn
    // when the scroll has moved the camera.
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const moved = state() !== drawn;
      if (still ? !moved : ms - last < 32) return;
      last = ms;
      draw(now());
    };
    draw(now());
    raf = requestAnimationFrame(loop);
    requestAnimationFrame(() => canvas.classList.replace('opacity-0', 'opacity-100'));

    const resize = new ResizeObserver(() => {
      size();
      draw(now());
    });
    resize.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [visible, horizon, narrowHorizon, rise, beam]);

  return (
    <div
      ref={box}
      aria-hidden
      className={className}
      style={{
        // Shown until the shader's first frame fades in, and kept where WebGL isn't available.
        // --sky is how far down the horizon sits; set it to match the horizon props.
        background: fallback(typeof beam === 'number' ? beam : 1, dark),
      }}
    />
  );
}
