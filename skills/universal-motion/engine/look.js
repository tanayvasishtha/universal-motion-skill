// Looks for real footage, and for scenes painted in code: ink black and white, heat colours, echo trails, smears.
//
//   film({ clips: { dive: { file: 'dive.mp4', from: 2, time: 3 } }, ... })
//   shot('dive', 15, footage('dive', { look: 'ink', echo: 5 }))
//   shot('sun', 15, painted(`vec3 scene(vec2 p, float t) { return vec3(smoothstep(.5, .49, length(p))); }`, { look: 'heat' }))
//
// Painted and drawn scenes can also be printed: { print: 'dither' } in small squares, like an old screen, or { print: 'dots' } like a newspaper. `size` is the size of one.
// { print: 'lines' } engraves them like a banknote: lines that swell where it is dark and bend round every form. The ink is the first colour of `ramp`. With look: 'none' the scene's own colours are the paper, so paint it in two or three flat, bright ones. `bend` is how far light pushes a line, `lean` the angle in degrees.
//
// Any option can be a function of q, the seconds into the shot: { zoom: q => 1 + q * .2 }.
const LOOKS = {
  ink: { ramp: ['#0b0a0d', '#0b0a0d', '#77737d', '#e6e2e8', '#efebf0'], cut: .5, hard: .34 },
  heat: { ramp: ['#22030f', '#7d1230', '#f0471c', '#ffc53d', '#fff8c9'], cut: .5, hard: .75 },
  night: { ramp: ['#04060f', '#0c1c46', '#2b59ff', '#8fc7ff', '#f4fbff'], cut: .5, hard: .75 },
  none: null,
};
const PRINTS = ['none', 'dither', 'dots', 'lines'], CLIPS = new Map(); let GRADE;
const now = (v, q) => typeof v === 'function' ? v(q) : v;

function grade(draw, q, o) {
  if (!GRADE) {
    const canvas = document.createElement('canvas'), g = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); if (!g) throw new Error('This Chrome has no WebGL.');
    const make = (type, text) => { const s = g.createShader(type); g.shaderSource(s, text); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; }, p = g.createProgram();
    g.attachShader(p, make(g.VERTEX_SHADER, '#version 300 es\nin vec2 v; void main() { gl_Position = vec4(v, 0., 1.); }'));
    g.attachShader(p, make(g.FRAGMENT_SHADER, `#version 300 es
      precision highp float; uniform vec2 size, smear, shift; uniform float ratio, zoom, turn, cut, hard, grain, flip, seed, keep, fade, plain, cell, bend, slope; uniform int echoes, print; uniform vec3 ramp[5], trail[2]; uniform sampler2D pic[7]; out vec4 colour;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed * 7.13) * 43758.5453); }
      vec2 uv; vec3 tap(int n, vec2 p) { return n == 0 ? texture(pic[0], p).rgb : n == 1 ? texture(pic[1], p).rgb : n == 2 ? texture(pic[2], p).rgb : n == 3 ? texture(pic[3], p).rgb : n == 4 ? texture(pic[4], p).rgb : n == 5 ? texture(pic[5], p).rgb : texture(pic[6], p).rgb; }
      vec3 see(int n) { if (dot(smear, smear) == 0.) return tap(n, uv); vec3 s = vec3(0.); for (int i = 0; i < 12; i++) s += tap(n, uv + smear * (float(i) / 11. - .5)); return s / 12.; }
      float light(vec3 c, float noise) { float l = dot(c, vec3(.3, .59, .11)); l = mix(l, 1. - l, flip); return clamp((l + noise - cut) / hard + .5, 0., 1.); }
      vec3 paint(float v) { v *= 4.; return v < 1. ? mix(ramp[0], ramp[1], v) : v < 2. ? mix(ramp[1], ramp[2], v - 1.) : v < 3. ? mix(ramp[2], ramp[3], v - 2.) : mix(ramp[3], ramp[4], v - 3.); }
      // The order in which the squares of a 4 by 4 block fill up, which is what makes a dither look woven and not noisy.
      float order(vec2 c) { vec2 a = mod(c, 2.), b = mod(floor(c / 2.), 2.); return (4. * mod(a.x * 2. + a.y * 3., 4.) + mod(b.x * 2. + b.y * 3., 4.) + .5) / 16.; }
      const mat2 lean = mat2(.866, .5, -.5, .866);
      void main() { vec2 here_ = gl_FragCoord.xy; if (print == 1) here_ = (floor(here_ / cell) + .5) * cell; if (print == 2) here_ = ((floor(here_ * lean / cell) + .5) * cell) * transpose(lean); vec2 p = (here_ - size / 2.) / size.y; float s = sin(turn), c = cos(turn); p = mat2(c, s, -s, c) * p / zoom + shift; float a = size.x / size.y; uv = (ratio > a ? vec2(p.x / ratio, p.y) : vec2(p.x, p.y * ratio) / a) + .5; uv.y = 1. - uv.y;
        // Two sizes of grain: fine, and a soft clump, so edges look printed.
        float n = (hash(floor(gl_FragCoord.xy / 1.5)) - .5) * .6 + (hash(floor(gl_FragCoord.xy / 3.) + 9.) - .5) * .4; n *= grain;
        if (print > 0) n = 0.; vec3 raw = see(0); float v = light(raw, n); if (print == 1) v = floor(v * 4. + order(floor(gl_FragCoord.xy / cell))) / 4.; vec3 k = mix(paint(v), raw + n * .5, plain);
        // Where the picture was a moment ago, in warm colours, behind where it is now. Dark things leave the trail.
        for (int i = echoes; i > 0; i--) { float was = 1. - light(see(i), n), here = 1. - v; k = mix(k, mix(trail[0], trail[1], float(i - 1) / max(1., float(echoes - 1))), clamp(was * 1.3 - here * 2., 0., 1.)); }
        float strong = smoothstep(.25, .6, max(raw.r, max(raw.g, raw.b)) - min(raw.r, min(raw.g, raw.b))); k = mix(k, raw + n * .4, strong * keep);
        if (print == 2) { vec2 in_ = fract(gl_FragCoord.xy * lean / cell) - .5; float dark = 1. - v, edge = .72 * sqrt(dark); k = mix(ramp[4], paint(v * .5), smoothstep(1.2 / cell, -1.2 / cell, length(in_) - edge) * step(.02, dark)); }
        // The light is read from a few places round here, so that a line bends in a curve and not in steps. A line is as thick as the picture is dark.
        if (print == 3) { vec2 px = vec2(cell * 1.4) / size, was = uv; float soft = v * 2.; for (int i = 0; i < 8; i++) { float w = float(i) * .7854; uv = was + vec2(cos(w), sin(w)) * px * (i % 2 == 0 ? 1. : 2.); soft += light(tap(0, uv), 0.); } uv = was; soft /= 10.;
          float row = (gl_FragCoord.y * cos(slope) + gl_FragCoord.x * sin(slope)) / cell + soft * bend, edge = clamp(fwidth(row) * 1.3, .02, .6), dark = 1. - v, much = dark < .04 ? -.7 : dark > .93 ? 1.7 : .1 + dark * .84; float most = max(raw.r, max(raw.g, raw.b)); vec3 paper = mix(ramp[4], raw / max(most, .001), plain);
          k = mix(paper, ramp[0], smoothstep(edge, -edge, abs(fract(row) - .5) * 2. - much)); }
        colour = vec4(k * (1. - fade), 1.); }`));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const v = g.getAttribLocation(p, 'v'); g.enableVertexAttribArray(v); g.vertexAttribPointer(v, 2, g.FLOAT, false, 0, 0);
    const tex = Array.from({ length: 7 }, (_, i) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); for (const [k, x] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT], [g.TEXTURE_WRAP_T, g.MIRRORED_REPEAT]]) g.texParameteri(g.TEXTURE_2D, k, x); return t; });
    GRADE = { g, canvas, tex, u: n => g.getUniformLocation(p, n) }; g.uniform1iv(GRADE.u('pic'), [0, 1, 2, 3, 4, 5, 6]);
  }
  const { g, canvas, u } = GRADE, name = now(o.look, q) ?? 'ink', look = LOOKS[name], rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16) / 255); if (look === undefined) throw new Error(`No look called '${name}'. Use one of: ${Object.keys(LOOKS).join(', ')}`);
  if (o.print && !PRINTS.includes(o.print)) throw new Error(`No print called '${o.print}'. Use dither, dots or lines.`);
  const base = look ?? LOOKS.ink, echo = Math.min(6, now(o.echo, q) ?? 0), gap = now(o.gap, q) ?? .05; let ratio;
  for (let i = 0; i <= echo; i++) { const from = draw(q - i * gap); ratio = from.width / from.height; g.activeTexture(g.TEXTURE0 + i); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, from); }
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } g.viewport(0, 0, W, H);
  const one = (n, v) => g.uniform1f(u(n), v), two = (n, v) => g.uniform2f(u(n), ...v);
  two('size', [W, H]); one('ratio', ratio); one('zoom', now(o.zoom, q) ?? 1); one('turn', (now(o.turn, q) ?? 0) * Math.PI / 180); two('smear', now(o.smear, q) ?? [0, 0]); two('shift', now(o.shift, q) ?? [0, 0]); one('cut', now(o.cut, q) ?? base.cut); one('hard', now(o.hard, q) ?? (o.print === 'lines' ? 1 : base.hard));
  one('grain', now(o.grain, q) ?? .22); one('flip', now(o.flip, q) ? 1 : 0); one('seed', Math.floor(q * 15) % 97); one('keep', o.keep ? 1 : 0); one('fade', now(o.fade, q) ?? 0); one('plain', look ? 0 : 1); one('cell', now(o.size, q) ?? (o.print === 'dots' ? 22 : o.print === 'lines' ? 13 : 12)); one('bend', now(o.bend, q) ?? 5); one('slope', (now(o.lean, q) ?? 8) * Math.PI / 180); g.uniform1i(u('print'), PRINTS.indexOf(o.print ?? 'none')); g.uniform1i(u('echoes'), echo);
  g.uniform3fv(u('ramp'), (o.ramp ?? base.ramp).flatMap(rgb)); g.uniform3fv(u('trail'), (o.trail ?? ['#ff4a1c', '#ffd9a0']).flatMap(rgb)); g.drawArrays(g.TRIANGLES, 0, 3);
  return `<image width="${W}" height="${H}" href="${canvas.toDataURL('image/jpeg', .93)}"/>`;
}
/** A piece of real footage. `from` skips seconds into the clip, `speed` 0.5 is slow motion, `back: true` runs it backwards. */
const footage = (name, o = {}) => q => { const frames = CLIPS.get(name); if (!frames) throw new Error(`Add '${name}' to clips in film({ ... })`);
  return grade(s => { const n = Math.round(((o.from ?? 0) + s * (o.speed ?? 1)) * 30); return frames[clamp(o.back ? frames.length - 1 - n : n, 0, frames.length - 1)]; }, q, { ...o, print: undefined }); };
/** A scene written in GLSL, put through the same looks. Return light and dark; colour only matters with keep: true. */
const painted = (code, o = {}) => q => grade(s => { paintGL(code, s, o.colours ?? ['#ffffff', '#ffffff', '#ffffff', '#ffffff'], 1); return GL.canvas; }, q, o);
let SKETCH;
/** Something drawn with canvas commands, put through the same looks. 0,0 is the middle of the page, W by H across, and black is the pen. `ground` is the paper, white unless you say. `under` is a GLSL scene behind it. */
const drawn = (draw, o = {}) => q => grade(s => {
  SKETCH ??= document.createElement('canvas'); if (SKETCH.width !== W || SKETCH.height !== H) { SKETCH.width = W; SKETCH.height = H; }
  const c = SKETCH.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = o.ground ?? '#fff'; c.fillRect(0, 0, W, H); if (o.under) { paintGL(o.under, s, ['#ffffff', '#ffffff', '#ffffff', '#ffffff'], 1); c.drawImage(GL.canvas, 0, 0); }
  c.translate(W / 2, H / 2); c.fillStyle = c.strokeStyle = '#000'; draw(c, s); return SKETCH;
}, q, o);
