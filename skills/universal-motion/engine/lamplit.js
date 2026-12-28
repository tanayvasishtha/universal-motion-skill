/** A real room in the evening: your things on a table, one lamp, a wall behind it and the moon through a window. Light falls off, shadows are soft and longer further away, the table is wood and mirrors the lamp.
 *
 *  const desk = lamplit({ shape: 'length(p - vec3(-.3, .3, .3)) - .3', skin: 'c = vec3(.6, .1, .05); shine = .5;' });
 *  shot('desk', 90, q => desk({ on: go(q, .5, .5), eye: [-.1, 1, 4.3], aim: [0, .65, 0] }))
 *
 *  shape   GLSL, how far p is from your things. The table is y = 0 and the wall stands at z = -1.5. slab(p, half, round) is a box, rod(p, radius, half height, round) a disc or a pole, and min() joins two.
 *  skin    GLSL that sets c, the colour at q, and shine: 0 paper, .3 lacquer, 1 brass. n is the way the surface faces. Ask your own functions which thing it is: 'if (cup(q) < .002) c = ...; else c = ...;'
 *  more    GLSL with those functions. examples/lull has a book with printed lines.
 *  lamp, globe, warm   where the light is, how big its glass is, and its colour. It stands on a brass foot. foot: false and globe: .01 make it a light that nobody sees.
 *  floor, polish, wall, moon   GLSL for the table's colour, how much it mirrors, the wall's colour as [r, g, b], and how bright the moon is.
 *  Then, for each frame: on 0 to 1.2 is the lamp, and under .5 it turns amber. eye, aim and near are the camera. Move it slowly, and let the light do the acting. */
const lamplit = ({ shape = '9.', skin = 'c = vec3(.5);', more = '', lamp = [.78, .93, 0], globe = .32, foot = true, warm = [1, .56, .24], floor = 'wood(q)', polish = .35, wall = [.30, .235, .205], moon = .62 } = {}) => {
  const num = v => Number(v).toFixed(4), v3 = v => `vec3(${v.map(num).join(', ')})`, code = `uniform vec3 eye, aim; uniform vec2 lit;
  const vec3 LAMP = ${v3(lamp)}; const vec3 WARM = ${v3(warm)};
  float rod(vec3 p, float r, float h, float k) { vec2 d = vec2(length(p.xz) - r, abs(p.y) - h) + k; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - k; }
  ${more}
  float foot(vec3 p) { vec3 q = p - vec3(LAMP.x, 0., LAMP.z); float top = LAMP.y - ${num(globe)}; return ${foot ? 'min(rod(q - vec3(0., .022, 0.), .235, .022, .012), min(rod(q - vec3(0., top * .557, 0.), .017, top * .541, .006), rod(q - vec3(0., top * 1.0246, 0.), .085, .022, .01)))' : '9.'}; }
  float things(vec3 p) { return min(${shape}, foot(p)); }
  float globe(vec3 p) { return length(p - LAMP) - ${num(globe)}; }
  float map(vec3 p) { return min(min(min(p.y, p.z + 1.5), things(p)), globe(p)); }
  vec3 bend(vec3 p) { vec2 e = vec2(.0012, 0.); return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
  float soft(vec3 o, vec3 l, float far, float k) { float s = .02, v = 1.; for (int i = 0; i < 34; i++) { float d = things(o + l * s); v = min(v, .5 + .5 * d * k / s); if (v < 0. || s > far) break; s += clamp(d, .012, .12); } v = clamp(v, 0., 1.); return v * v * (3. - 2. * v); }
  float near(vec3 p, vec3 n) { float a = 0., w = 1.; for (int i = 1; i < 6; i++) { float h = .035 * float(i); a += (h - map(p + n * h)) * w; w *= .7; } return clamp(1. - 2.6 * a, 0., 1.); }
  // The moon: two tall panes on the wall, bent over the table.
  float panes(vec3 p) { vec3 m = normalize(vec3(-.62, .42, .66)); vec3 q = p + m * ((3. - p.z) / m.z); vec2 g = q.xy - vec2(-3.18, 2.95); float s = .05; float w = smoothstep(.62 + s, .62 - s, abs(g.x)) * smoothstep(.78 + s, .78 - s, abs(g.y)); return w * smoothstep(.03, .03 + s, abs(g.x)) * smoothstep(.02, .02 + s, abs(g.y + .1)); }
  vec3 wood(vec3 p) { vec2 q = p.xz * vec2(1., 5.5); float board = floor(p.z * 1.55 + .3); q.x += board * 3.7; float ring = fbm(vec2(q.x * .8, q.y * 1.4) + 2. * fbm(q * vec2(.7, .5))), line = noise(vec2(p.x * 7. + board * 9., p.z * 190.)); vec3 k = mix(vec3(.21, .098, .045), vec3(.40, .21, .105), ring); k *= .82 + .24 * line; float gap = abs(fract(p.z * 1.55 + .3) - .5); return k * (.9 + .2 * h2(vec2(board, 4.))) * mix(1., .25, smoothstep(.4965, .4995, gap)); }
  vec3 scene(vec2 p, float time) {
    vec3 f = normalize(aim - eye), u = normalize(cross(f, vec3(0., 1., 0.))), w = cross(u, f), v = normalize(f * lit.y + u * p.x + w * p.y), k = vec3(0.); float s = 0., d; for (int i = 0; i < 120; i++) { d = map(eye + v * s); s += d; if (d < .0006 * s || s > 12.) break; }
    vec3 q = eye + v * s, n = bend(q), l = LAMP - q; float far = length(l), on = lit.x; l /= far;
    if (globe(q) < .004) { float face = max(dot(n, -v), 0.); vec3 r = reflect(v, n); vec3 glass = vec3(.055, .062, .085) * (.35 + .65 * max(0., dot(n, normalize(vec3(-.62, .5, .6))))) + vec3(.5, .62, .9) * .5 * (1. - .85 * min(1., on * 3.)) * smoothstep(.93, .985, dot(r, normalize(vec3(-.62, .42, .66)))) + vec3(.10, .12, .18) * pow(1. - face, 3.); float low = smoothstep(1.1, -.95, (q.y - LAMP.y) / ${num(globe)}); k = glass + pow(on, .62) * mix(mix(vec3(.95, .30, .07), vec3(1.35, .56, .17), pow(face, .75)), mix(vec3(1.05, .50, .19), vec3(1.75, 1.18, .66), pow(face, .75)), smoothstep(.25, 1., on)) * mix(.78, 1.1, low); }
    else {
      vec3 c; float shine = 0., dull = .3; bool wall = q.z < -1.494;
      if (foot(q) < .002) { c = vec3(.46, .27, .12); shine = 1.; }
      else if (things(q) < .002) { ${skin} }
      else if (wall) { c = ${v3(wall)} * (.94 + .10 * fbm(q.xy * 7.)); n = normalize(n + .05 * vec3(noise(q.xy * 60.) - .5, noise(q.xy * 60. + 7.) - .5, 0.)); }
      else { c = ${floor}; shine = ${num(polish)}; }
      float ao = near(q, n), lamp = max(dot(n, l), 0.) * soft(q + n * .004, l, far - ${num(globe + .02)}, 7.) / (.22 + far * far * 1.15); vec3 m = normalize(vec3(-.62, .42, .66)); float moon = panes(q) * max(dot(n, m), 0.) * soft(q + n * .004, m, 3., 14.);
      k = c * (vec3(.010, .013, .024) * ao + vec3(.16, .23, .42) * moon * ${num(moon)} + WARM * on * (lamp * 1.75 + .035 * ao));
      if (shine > 0.) { vec3 r = reflect(v, n); vec3 g = LAMP - q; float along = dot(g, r), miss = length(g - r * along), fres = mix(.05, 1., pow(1. - max(dot(n, -v), 0.), 5.)); if (shine > .9) k += vec3(.9, .55, .25) * (on * 1.5 * smoothstep(.42, .10, miss) * step(0., along) + .06 * smoothstep(.8, 1., dot(r, m))) + vec3(.03, .02, .012); else if (along > 0.) k += on * vec3(1., .66, .36) * shine * (1.7 * fres + .12) * smoothstep(.60, .12, miss) * (.75 + .5 * noise(vec2(q.x * 9., q.z * 150.))); } }
    // The air round the glass, and a lens that is a little darker at its edges.
    vec3 g = LAMP - eye; float a = dot(g, v), miss = length(g - v * a); k += on * WARM * (.085 / (.12 + miss * miss * 3.2) * .55); k *= 1. - .16 * dot(p, p); k += (grit(gl_FragCoord.xy + floor(fract(time * 3.7) * 400.)) - .5) * .010;
    k *= 1.15; k = clamp((k * (2.51 * k + .03)) / (k * (2.43 * k + .59) + .14), 0., 1.); return pow(k, vec3(1. / 2.2)); }`;
  return ({ on = 1, eye = [-.1, .98, 4.3], aim = [.02, .66, 0], near = 2.75, passes = 4 } = {}) => glsl(code, NOW, ['#000000', '#000000', '#000000', '#000000'], passes, { eye, aim, lit: [on, near] });
};
