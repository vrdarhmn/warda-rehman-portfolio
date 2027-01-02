/* =========================================================
   PLANETS
   Every planet on the page is drawn on the GPU: a lit sphere
   whose surface is generated from 3D noise, with an
   atmosphere, a soft terminator and, for some, rings that
   cast and catch shadows. Each world is invented (gas giant,
   ocean, ice, lava, desert, crystal), not a copy of a real one.

   One shared WebGL2 context renders each visible planet and
   copies it into that planet's own <canvas data-planet>, so
   the page stays far below the browser's limit on contexts.
   Without WebGL2 the CSS planets stay as they were.
========================================================= */

(function (root) {
  "use strict";

  // World types, matched in the shader
  const GAS = 0, OCEAN = 1, ICE = 2, LAVA = 3, DESERT = 4, CRYSTAL = 5;
  const deg = Math.PI / 180;

  /* Each preset: type, seed, palette (5 colours, meaning depends on type), accent,
     atmosphere colour and [strength, thickness in radii], ring [inner, outer, opacity, gap]
     in planet radii (null for none), ring palette, axis incline and roll in degrees,
     spin in radians a second, bump strength, type parameter, and the planet radius as a
     fraction of half the canvas. */
  const PRESETS = {
    // Hero: a slate-blue and cream giant whose rings lie in the same plane as the moons' orbits
    hero: {
      type: GAS, seed: 1.7, param: 7.5,
      pal: ["#0f1c2e", "#3d5f82", "#9db7cc", "#efe6d2", "#c9a46a"], accent: "#fff4e0",
      atmo: "#a9c8e6", atmoParams: [0.8, 0.15], ring: [1.36, 2.02, 0.9, 0.6],
      ringPal: ["#efe3c8", "#c4a877", "#7c8ba0"], incline: 22, roll: 16, spin: 0.055, bump: 0.05, scale: 1 / 2.2,
    },
    // Reflekt AI: a cracked ice world
    "reflekt-ai": {
      type: ICE, seed: 4.2, param: 0,
      pal: ["#9eb6dc", "#f5f9ff", "#c9ecff", "#2f6fd0", "#ffffff"], accent: "#ffffff",
      atmo: "#cfe8ff", atmoParams: [0.5, 0.1], ring: null,
      incline: 14, roll: -12, spin: 0.05, bump: 0.08, scale: 1 / 1.25,
    },
    // pr-triage-agent: a coral giant with a pale ring
    "pr-triage-agent": {
      type: GAS, seed: 7.3, param: 6.0,
      pal: ["#3a0f14", "#a3333f", "#f08a7e", "#ffe0d4", "#8a4a2a"], accent: "#fff3ec",
      atmo: "#ff9a8a", atmoParams: [0.7, 0.14], ring: [1.4, 1.98, 0.75, 0.55],
      ringPal: ["#ffd9cc", "#e3a08f", "#b9a58c"], incline: 18, roll: -20, spin: 0.06, bump: 0.04, scale: 1 / 2.2,
    },
    // ci-doctor-mcp: an amber desert with dunes and craters
    "ci-doctor-mcp": {
      type: DESERT, seed: 2.9, param: 0,
      pal: ["#3d1806", "#93461a", "#dd9445", "#ffd9a0", "#ffffff"], accent: "#ffffff",
      atmo: "#ffb36b", atmoParams: [0.55, 0.1], ring: null,
      incline: 10, roll: 14, spin: 0.045, bump: 0.12, scale: 1 / 1.25,
    },
    // grounded-qa: an ocean world with islands and weather
    "grounded-qa": {
      type: OCEAN, seed: 5.6, param: 0.04,
      pal: ["#021a33", "#0e86a8", "#2c8d6b", "#cbbd8b", "#ffffff"], accent: "#ffffff",
      atmo: "#62e6ff", atmoParams: [0.95, 0.15], ring: null,
      incline: 20, roll: -8, spin: 0.05, bump: 0.1, scale: 1 / 1.25,
    },
    // Bilingual Support Bot: a jungle world with a faint ring
    "bilingual-support-bot": {
      type: OCEAN, seed: 9.1, param: 0.0,
      pal: ["#03251f", "#19a892", "#1d7a35", "#7fbf4a", "#ffffff"], accent: "#ffffff",
      atmo: "#8dffc1", atmoParams: [0.8, 0.14], ring: [1.5, 1.86, 0.45, 0.5],
      ringPal: ["#d8ffe9", "#8dffc1", "#62e6ff"], incline: 24, roll: 18, spin: 0.05, bump: 0.1, scale: 1 / 2.2,
    },
    // eval-toolkit: a teal crystal world with gold veins
    "eval-toolkit": {
      type: CRYSTAL, seed: 3.3, param: 0,
      pal: ["#06171c", "#0f4650", "#2e9c95", "#cdeee6", "#ffffff"], accent: "#f2b84f",
      atmo: "#6fd2c4", atmoParams: [0.6, 0.12], ring: null,
      incline: 16, roll: -14, spin: 0.04, bump: 0.1, scale: 1 / 1.25,
    },
    // sheet-skills: a gold storm giant with a steep, thin ring
    "sheet-skills": {
      type: GAS, seed: 6.4, param: 9.0,
      pal: ["#3a2104", "#94600f", "#f0c255", "#fff1c8", "#4fb3c8"], accent: "#fffaf0",
      atmo: "#ffe27a", atmoParams: [0.6, 0.12], ring: [1.45, 1.94, 0.6, 0.42],
      ringPal: ["#fff3d0", "#e5d3a4", "#a9d8ff"], incline: 34, roll: -28, spin: 0.065, bump: 0.04, scale: 1 / 2.2,
    },
    // ShipTrack: a lava world with glowing seams
    shiptrack: {
      type: LAVA, seed: 8.8, param: 0,
      pal: ["#0c0504", "#2b1511", "#ff4a1c", "#ffd45c", "#ffffff"], accent: "#ffffff",
      atmo: "#ff6b4a", atmoParams: [0.55, 0.11], ring: null,
      incline: 12, roll: 10, spin: 0.035, bump: 0.08, scale: 1 / 1.25,
    },
    // FlyCompare, seen only in the mission film: a pale sky world, mostly cloud over blue
    flycompare: {
      type: OCEAN, seed: 7.7, param: 0.06,
      pal: ["#0b2c55", "#4f9bd0", "#7ea08a", "#e6dcb8", "#ffffff"], accent: "#ffffff",
      atmo: "#bfe4ff", atmoParams: [0.9, 0.15], ring: null,
      incline: 15, roll: 16, spin: 0.06, bump: 0.08, scale: 1 / 1.25,
    },
    // DoubleSpeed, seen only in the mission film: a brick-red desert and a pale ice world that circle each other
    doublespeed: {
      type: DESERT, seed: 5.1, param: 0,
      pal: ["#330c07", "#8a2c17", "#d4633a", "#ffc49a", "#ffffff"], accent: "#ffffff",
      atmo: "#ff9d70", atmoParams: [0.6, 0.11], ring: null,
      incline: 14, roll: -10, spin: 0.09, bump: 0.05, scale: 1 / 1.25,
    },
    "doublespeed-twin": {
      type: ICE, seed: 1.9, param: 0,
      pal: ["#a9bccb", "#f7fafc", "#d8ecf2", "#5a8fae", "#ffffff"], accent: "#ffffff",
      atmo: "#dcedf6", atmoParams: [0.5, 0.1], ring: null,
      incline: 18, roll: 12, spin: 0.11, bump: 0.08, scale: 1 / 1.25,
    },
    // PEARLSAQI, seen only in the mission film: a dusty world under thick, hazy air
    pearlsaqi: {
      type: OCEAN, seed: 3.9, param: 0.02,
      pal: ["#1c2a30", "#5f7f80", "#7d7348", "#d0ad7a", "#f6e6cc"], accent: "#ffffff",
      atmo: "#e8bd84", atmoParams: [1.0, 0.18], ring: null,
      incline: 17, roll: 12, spin: 0.05, bump: 0.08, scale: 1 / 1.25,
    },
    // Contact: a deep-blue giant rising from the corner of the card
    contact: {
      type: GAS, seed: 2.2, param: 5.0,
      pal: ["#050c18", "#16365e", "#3f73a8", "#b4d6ee", "#c9a46a"], accent: "#eef6ff",
      atmo: "#86bde6", atmoParams: [1.0, 0.1], ring: null,
      incline: 12, roll: -6, spin: 0.02, bump: 0.03, scale: 1 / 1.22,
      light: [0.32, 0.6, -0.74], // lit from behind and the right: a dark world with a bright crescent away from the text
    },
  };

  // Rotation from object space (planet axis = +Y) to view space: roll around the view axis after inclining toward the viewer
  function orientation(inclineDeg, rollDeg) {
    const a = inclineDeg * deg, t = rollDeg * deg;
    const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(t), st = Math.sin(t);
    // M = Rz(t) * Rx(a), row-major
    const M = [
      ct, -st * ca, st * sa,
      st, ct * ca, -ct * sa,
      0, sa, ca,
    ];
    const axis = [M[1], M[4], M[7]]; // M * (0,1,0)
    return { M, axis };
  }

  const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };

  function hexToLinear(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2));
  }

  const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

  /* Fills one 64x64 slice of the noise texture. Red and green: quintic gradient noise on a lattice
     that repeats every 16 cells, so the texture tiles; blue and alpha: a random byte per texel.
     Hash: PCG3D (Jarzynski and Olano, 2020). */
  const BAKE = `#version 300 es
precision highp float;
precision highp int;
uniform float uZ;
out vec4 fragColor;
uvec3 pcg3d(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 grad(ivec3 c, uint salt) {
  uvec3 h = pcg3d(uvec3(c & 15) + uvec3(salt * 101u, salt * 211u, salt * 307u));
  return vec3(h) * (2.0 / 4294967295.0) - 1.0;
}
float gnoise(vec3 p, uint salt) {
  vec3 fl = floor(p), f = p - fl;
  ivec3 c = ivec3(fl);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = dot(grad(c, salt), f);
  float n100 = dot(grad(c + ivec3(1, 0, 0), salt), f - vec3(1, 0, 0));
  float n010 = dot(grad(c + ivec3(0, 1, 0), salt), f - vec3(0, 1, 0));
  float n110 = dot(grad(c + ivec3(1, 1, 0), salt), f - vec3(1, 1, 0));
  float n001 = dot(grad(c + ivec3(0, 0, 1), salt), f - vec3(0, 0, 1));
  float n101 = dot(grad(c + ivec3(1, 0, 1), salt), f - vec3(1, 0, 1));
  float n011 = dot(grad(c + ivec3(0, 1, 1), salt), f - vec3(0, 1, 1));
  float n111 = dot(grad(c + ivec3(1, 1, 1), salt), f - vec3(1, 1, 1));
  return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
             mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z);
}
void main() {
  vec3 p = vec3(gl_FragCoord.xy, uZ + 0.5) * 0.25;
  uvec3 h = pcg3d(uvec3(ivec3(gl_FragCoord.xy, int(uZ))) + 4099u);
  fragColor = vec4(clamp(gnoise(p, 1u) * 0.7 + 0.5, 0.0, 1.0),
                   clamp(gnoise(p, 2u) * 0.7 + 0.5, 0.0, 1.0),
                   vec2(h.xy) / 4294967295.0);
}`;

  const FRAG = `#version 300 es
precision highp float;
precision highp int;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uScale;
uniform float uSeed;
uniform float uSpin;
uniform float uTime;
uniform mat3 uToObj;
uniform vec3 uAxis;
uniform vec3 uLight;
uniform vec3 uPal[5];
uniform vec3 uAccent;
uniform vec3 uAtmo;
uniform vec2 uAtmoParams;
uniform vec4 uRing;
uniform vec3 uRingPal[3];
uniform float uParam;
uniform float uBump;
uniform highp sampler3D uNoise; // baked by BAKE below: gradient noise in red, random bytes in blue and alpha
uniform int uZero;              // always 0: loop bounds that depend on it stay loops, which keeps compiling fast

// ---------- noise ----------
// Gradient noise baked into a tiling 64^3 texture, 4 texels to a lattice cell: one filtered fetch.
// Computing it here instead took Direct3D's shader compiler over a minute.
float gnoise(vec3 p) { return (textureLod(uNoise, p * 0.0625, 0.0).r - 0.5) * (1.0 / 0.7); }
vec3 hash3(vec3 c) {
  ivec3 i = ivec3(mod(c, 64.0));
  vec4 a = texelFetch(uNoise, i, 0);
  vec4 b = texelFetch(uNoise, (i + ivec3(17, 5, 9)) & 63, 0);
  return vec3(a.b, a.a, b.b);
}

// Each octave is turned so the lattice never lines up between octaves
const mat3 TURN = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);
float fbm(vec3 p, int oct) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < oct + uZero; i++) {
    s += a * gnoise(p);
    p = TURN * p * 2.03 + vec3(13.1, 7.7, 3.3);
    a *= 0.5;
  }
  return s;
}
float ridged(vec3 p, int oct) {
  float s = 0.0, a = 0.55, prev = 1.0;
  for (int i = 0; i < oct + uZero; i++) {
    float n = clamp(1.0 - abs(gnoise(p)) * 1.8, 0.0, 1.0);
    n *= n;
    s += a * n * prev;
    prev = n;
    p = TURN * p * 2.07 + vec3(5.3, 1.9, 8.4);
    a *= 0.5;
  }
  return s;
}
// Bowl-and-rim craters scattered on a 3D cell grid
float craters(vec3 p) {
  vec3 i = floor(p), f = p - i;
  float res = 0.0;
  for (int z = -1; z <= 1 + uZero; z++)
  for (int y = -1; y <= 1 + uZero; y++)
  for (int x = -1; x <= 1 + uZero; x++) {
    vec3 g = vec3(float(x), float(y), float(z));
    vec3 h = hash3(i + g + 31.0);
    if (h.z < 0.5) continue;
    vec3 o = g + 0.15 + h * 0.7 - f;
    float r = 0.16 + 0.24 * h.x;
    float k = length(o) / r;
    if (k < 1.7) {
      float bowl = k < 1.0 ? (k * k - 1.0) : 0.0;
      float rim = exp(-pow((k - 1.0) * 3.5, 2.0)) * 0.45;
      res += (bowl + rim) * (0.5 + 0.5 * h.y);
    }
  }
  return res;
}

// A line where n crosses zero. Where the line would be thinner than a pixel it is drawn a pixel wide
// and fainter instead, so it never breaks up into dots.
float seam(float n, float width) {
  float k = max(width, fwidth(n) * 1.3);
  return (1.0 - smoothstep(0.0, k, abs(n))) * (width / k);
}

vec3 pal4(float t) {
  t = clamp(t, 0.0, 1.0) * 3.0;
  if (t < 1.0) return mix(uPal[0], uPal[1], t);
  if (t < 2.0) return mix(uPal[1], uPal[2], t - 1.0);
  return mix(uPal[2], uPal[3], t - 2.0);
}

struct Surf { vec3 albedo; float h; vec3 emit; float spec; float cloud; };

#if WORLD == 0
Surf gasGiant(vec3 q) {
  Surf s; s.emit = vec3(0.0); s.spec = 0.0; s.cloud = 0.0;
  // Latitudes turn at different speeds, as on real giants
  float shear = uTime * 0.018 * sin(q.y * 9.0 + uSeed);
  float cs = cos(shear), sn = sin(shear);
  vec3 r = vec3(cs * q.x + sn * q.z, q.y, -sn * q.x + cs * q.z);
  float warp = fbm(r * vec3(2.2, 6.5, 2.2) + uSeed, 5);
  float fine = fbm(r * vec3(5.0, 24.0, 5.0) + uSeed * 1.7, 4);
  // Bands follow latitude, bent a little by the flow; too much bending reads as marble, not cloud
  float b = q.y * uParam + warp * 0.55 + fine * 0.16;
  float t = 0.5 + 1.0 * gnoise(vec3(b * 1.3, uSeed, 0.5)) + 0.35 * gnoise(vec3(b * 4.7, uSeed + 4.0, 1.5));
  vec3 col = pal4(t) * (0.9 + 0.35 * fine);
  // Two storms riding their bands
  for (int k = 0; k < 2 + uZero; k++) {
    float lat = k == 0 ? -0.36 : 0.42;
    float lon = uSeed * (2.7 + float(k) * 1.9);
    vec3 S = normalize(vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon)));
    vec3 e1 = normalize(cross(vec3(0.0, 1.0, 0.0), S));
    vec3 e2 = cross(S, e1);
    vec3 dv = r - S;
    float size = k == 0 ? 1.0 : 0.55;
    vec2 xy = vec2(dot(dv, e1) / (0.2 * size), dot(dv, e2) / (0.11 * size));
    float er = length(xy);
    if (er < 1.7 && dot(r, S) > 0.0) {
      float ang = (1.7 - er) * 2.4;
      vec2 sw = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * xy;
      float sn2 = fbm(vec3(sw * 2.2, uSeed + float(k) * 3.0), 4);
      float m = smoothstep(1.2, 0.5, er);
      vec3 storm = mix(uAccent, pal4(0.85), 0.35 + sn2);
      col = mix(col, storm, m * 0.85);
      col += uAccent * exp(-pow((er - 1.05) * 5.0, 2.0)) * 0.12;
    }
  }
  // Polar haze
  col = mix(col, uPal[4] * 0.6 + col * 0.4, smoothstep(0.62, 0.96, abs(q.y)) * 0.7);
  s.albedo = col;
  s.h = fine * 0.25 + warp * 0.1;
  return s;
}
#endif

#if WORLD == 1
Surf oceanWorld(vec3 q) {
  Surf s; s.emit = vec3(0.0);
  vec3 p = q * 1.6 + uSeed;
  float h = fbm(p, 6) + 0.45 * (ridged(p * 1.7, 4) - 0.3) * smoothstep(-0.05, 0.2, fbm(p * 0.7 + 3.0, 3));
  float sea = uParam;
  float land = smoothstep(sea, sea + 0.015, h);
  float depth = clamp((sea - h) * 4.0, 0.0, 1.0);
  vec3 water = mix(uPal[1], uPal[0], sqrt(depth));
  float e = clamp((h - sea) * 3.2, 0.0, 1.0);
  float moist = fbm(q * 3.0 + uSeed + 11.0, 3);
  vec3 ground = mix(uPal[2], uPal[3], smoothstep(0.05, 0.7, e - moist * 0.5));
  ground = mix(ground, vec3(0.92, 0.94, 0.96), smoothstep(0.5, 0.62, h) * 0.85); // snow on the highest peaks only
  vec3 col = mix(water, ground, land);
  float ice = smoothstep(0.8, 0.87, abs(q.y) + 0.07 * fbm(q * 6.0, 3));
  col = mix(col, vec3(0.88, 0.94, 1.0), ice);
  // Clouds drift over the ground
  float a = uTime * 0.012;
  vec3 cq = vec3(cos(a) * q.x + sin(a) * q.z, q.y, -sin(a) * q.x + cos(a) * q.z);
  vec3 w = vec3(gnoise(cq * 1.4 + 2.0), gnoise(cq * 1.4 + 7.0), gnoise(cq * 1.4 + 13.0));
  float c = fbm(cq * vec3(2.3, 3.6, 2.3) + w * 1.3 + uSeed * 2.0, 5);
  s.cloud = smoothstep(0.0, 0.3, c) * 0.92;
  s.albedo = col;
  s.h = max(h, sea) * 0.6;
  s.spec = (1.0 - land) * (1.0 - ice);
  return s;
}
#endif

#if WORLD == 2
Surf iceWorld(vec3 q) {
  Surf s; s.emit = vec3(0.0); s.cloud = 0.0;
  vec3 p = q * 2.0 + uSeed;
  float base = fbm(p, 5);
  float n1 = gnoise(p * 2.4 + base * 1.5);
  float c1 = seam(n1, 0.03) + 0.25 * pow(clamp(1.0 - abs(n1) * 5.0, 0.0, 1.0), 3.0); // crack with a stained margin
  float c2 = seam(gnoise(p * 6.0 + 3.0), 0.02) * 0.55;
  float cracks = clamp(c1 + c2, 0.0, 1.0);
  vec3 col = mix(uPal[0], uPal[1], smoothstep(-0.35, 0.3, base));
  col = mix(col, uPal[2], smoothstep(0.15, 0.45, fbm(p * 0.6 + 9.0, 3)) * 0.55);
  col = mix(col, uPal[3], cracks * 0.85);
  s.albedo = col;
  s.h = base * 0.35 - cracks * 0.12;
  s.spec = 0.55 * (1.0 - cracks);
  return s;
}
#endif

#if WORLD == 3
Surf lavaWorld(vec3 q) {
  Surf s; s.cloud = 0.0; s.spec = 0.08;
  vec3 p = q * 1.7 + uSeed;
  float base = fbm(p, 5);
  vec3 wq = p + 0.6 * vec3(gnoise(p * 1.3), gnoise(p * 1.3 + 4.0), gnoise(p * 1.3 + 8.0));
  // Rifts glow where the crust has split; a soft halo around each keeps them from looking drawn on
  float r1 = gnoise(wq * 2.0), r2 = gnoise(wq * 5.0 + 2.0);
  float v1 = seam(r1, 0.05) + 0.35 * pow(clamp(1.0 - abs(r1) * 4.0, 0.0, 1.0), 4.0);
  float v2 = seam(r2, 0.03) * 0.5;
  float pools = smoothstep(0.3, 0.48, base);
  float heat = clamp(v1 + v2 + pools, 0.0, 1.3);
  vec3 crust = mix(uPal[0], uPal[1], smoothstep(-0.4, 0.4, base + 0.3 * fbm(p * 4.0, 3)));
  float flick = 0.88 + 0.12 * sin(uTime * 1.3 + base * 20.0);
  s.albedo = crust * (1.0 - clamp(heat, 0.0, 1.0) * 0.85);
  s.emit = mix(uPal[2], uPal[3], clamp(heat - 0.45, 0.0, 1.0)) * heat * flick * 1.35;
  s.h = base * 0.5 - heat * 0.15;
  return s;
}
#endif

#if WORLD == 4
Surf desertWorld(vec3 q) {
  Surf s; s.emit = vec3(0.0); s.cloud = 0.0; s.spec = 0.04;
  vec3 p = q * 1.5 + uSeed;
  float base = fbm(p, 5);
  float dn = gnoise(p * vec3(13.0, 3.0, 13.0) + base * 3.0);
  float dunes = pow(clamp(1.0 - abs(dn) * 1.7, 0.0, 1.0), 3.0) * smoothstep(-0.1, 0.25, base);
  float cr = craters(q * 4.0 + uSeed) + 0.5 * craters(q * 9.0 + uSeed + 5.0);
  vec3 col = pal4(smoothstep(-0.45, 0.45, base) * 0.8 + dunes * 0.18);
  col = mix(col, uPal[0] * 1.4, smoothstep(0.0, -0.35, cr) * 0.45);
  col *= 1.0 + max(cr, 0.0) * 0.25;
  s.albedo = col;
  s.h = base * 0.5 + dunes * 0.08 + cr * 0.12;
  return s;
}
#endif

#if WORLD == 5
Surf crystalWorld(vec3 q) {
  Surf s; s.cloud = 0.0;
  // Plates of dark crystal with bright ridges, split by fissures that glow from inside
  vec3 p = q * 1.6 + uSeed;
  float r = ridged(p, 4);
  float b = fbm(p * 0.8 + 4.0, 4);
  s.albedo = pal4(clamp(r * 0.95 + b * 0.4, 0.0, 1.0));
  float fn = gnoise(p * 1.3 + b * 1.2);
  float fissure = seam(fn, 0.04) + 0.3 * pow(clamp(1.0 - abs(fn) * 5.0, 0.0, 1.0), 3.0);
  s.emit = uAccent * fissure * (0.6 + 0.25 * sin(uTime * 0.8 + b * 10.0));
  s.h = r * 0.5 - fissure * 0.08;
  s.spec = 0.3 + 0.7 * smoothstep(0.5, 0.85, r);
  return s;
}
#endif

Surf surface(vec3 q) {
#if WORLD == 1
  return oceanWorld(q);
#elif WORLD == 2
  return iceWorld(q);
#elif WORLD == 3
  return lavaWorld(q);
#elif WORLD == 4
  return desertWorld(q);
#elif WORLD == 5
  return crystalWorld(q);
#else
  return gasGiant(q);
#endif
}

float ringDensity(float r) {
  if (uRing.y <= 0.0 || r < uRing.x || r > uRing.y) return 0.0;
  float x = (r - uRing.x) / (uRing.y - uRing.x);
  float edge = smoothstep(0.0, 0.04, x) * smoothstep(1.0, 0.93, x);
  float bands = 0.6 + 0.9 * gnoise(vec3(r * 22.0, uSeed, 0.3)) + 0.4 * gnoise(vec3(r * 70.0, uSeed + 2.0, 1.1));
  float gap = 1.0 - 0.92 * exp(-pow((x - uRing.w) / 0.025, 2.0));
  float inner = mix(0.35, 1.0, smoothstep(0.0, 0.35, x));
  return clamp(bands, 0.0, 1.0) * edge * gap * inner * uRing.z;
}
vec3 ringColor(float r) {
  float x = clamp((r - uRing.x) / (uRing.y - uRing.x), 0.0, 1.0);
  vec3 c = x < 0.5 ? mix(uRingPal[0], uRingPal[1], x * 2.0) : mix(uRingPal[1], uRingPal[2], x * 2.0 - 1.0);
  return c * (0.85 + 0.35 * gnoise(vec3(r * 38.0, uSeed + 7.0, 0.0)));
}

void main() {
  float halfSize = 0.5 * min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / (halfSize * uScale);
  float pix = 1.0 / (halfSize * uScale);
  float d = length(p);
  vec3 L = uLight;

  // Atmosphere beyond the limb, brighter on the lit side
  float lf = dot(vec3(p / max(d, 1e-4), 0.0), L);
  float halo = 0.0;
  if (d > 1.0 - 2.0 * pix) {
    float k = clamp((d - 1.0) / uAtmoParams.y, 0.0, 1.0);
    halo = pow(1.0 - k, 2.6) * uAtmoParams.x * (0.12 + 0.88 * smoothstep(-0.55, 0.75, lf));
  }
  vec3 C = uAtmo * halo;
  float A = clamp(halo, 0.0, 1.0);

  float cover = 1.0 - smoothstep(1.0 - pix, 1.0 + pix, d);
  float planetZ = -1e9;
  // The margin keeps whole 2x2 pixel blocks inside this branch, so the derivatives below stay valid at the limb
  if (d < 1.0 + 4.0 * pix) {
    float z = sqrt(max(0.0, 1.0 - d * d));
    vec3 P = vec3(p, z);
    vec3 N = normalize(P);
    planetZ = z;
    vec3 q0 = uToObj * N;
    float cs = cos(uSpin), sn = sin(uSpin);
    vec3 q = vec3(cs * q0.x + sn * q0.z, q0.y, -sn * q0.x + cs * q0.z);
    Surf s = surface(q);

    // Bump mapping from screen-space derivatives (Mikkelsen 2010)
    vec3 dpdx = dFdx(P), dpdy = dFdy(P);
    vec3 r1 = cross(dpdy, N), r2 = cross(N, dpdx);
    float det = dot(dpdx, r1);
    vec3 grad = sign(det) * (dFdx(s.h) * r1 + dFdy(s.h) * r2);
    vec3 Nb = normalize(abs(det) * N - uBump * grad);
    if (abs(det) < 1e-12) Nb = N;

    float ndl = dot(Nb, L);
    float ndlS = dot(N, L);
    float diff = clamp((ndl + 0.04) / 1.04, 0.0, 1.0) * smoothstep(-0.06, 0.1, ndlS);
#if WORLD == 0
    diff *= mix(1.0, sqrt(max(N.z, 0.0)), 0.55); // a deep atmosphere darkens towards the limb
#endif

    // Shadow of the rings on the planet
    float rshadow = 1.0;
    if (uRing.y > 0.0) {
      float den = dot(L, uAxis);
      if (abs(den) > 1e-3) {
        float t = -dot(P, uAxis) / den;
        if (t > 0.0) rshadow = 1.0 - 0.8 * ringDensity(length(P + t * L));
      }
    }

    vec3 lit = s.albedo * (0.008 + 1.25 * diff * rshadow);
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    lit += vec3(1.0, 0.97, 0.9) * pow(max(dot(Nb, H), 0.0), 60.0) * s.spec * smoothstep(0.0, 0.25, ndlS) * rshadow * 0.8;
    if (s.cloud > 0.0) {
      vec3 cl = vec3(0.96, 0.98, 1.0) * (0.02 + 1.15 * clamp((ndlS + 0.12) / 1.12, 0.0, 1.0) * rshadow);
      lit = mix(lit * (1.0 - 0.3 * s.cloud), cl, s.cloud);
    }
    // Warm band at the terminator and scattered light at the limb
    float term = smoothstep(-0.2, 0.04, ndlS) * smoothstep(0.32, 0.0, ndlS);
    lit += uAtmo * term * 0.1 * uAtmoParams.x;
    float rim = pow(1.0 - N.z, 2.3);
    lit += uAtmo * rim * uAtmoParams.x * 0.75 * smoothstep(-0.15, 0.7, ndlS);
    lit += s.emit;

    C = lit * cover + C * (1.0 - cover);
    A = cover + A * (1.0 - cover);
  }

  // Rings: in front of the planet where they are nearer the viewer, and in the planet's shadow behind it
  if (uRing.y > 0.0 && abs(uAxis.z) > 1e-3) {
    float t = dot(vec3(p, 10.0), uAxis) / uAxis.z;
    vec3 X = vec3(p, 10.0 - t);
    float r = length(X);
    float dens = ringDensity(r);
    if (dens > 0.0) {
      float b = dot(X, L);
      float perp = sqrt(max(dot(X, X) - b * b, 0.0));
      float sh = b < 0.0 ? smoothstep(0.95, 1.04, perp) : 1.0;
      vec3 rc = ringColor(r) * (0.1 + 1.0 * sh * (0.45 + 0.55 * abs(dot(uAxis, L))));
      bool front = cover < 0.5 || X.z > planetZ;
      float w = front ? dens : dens * (1.0 - cover);
      C = rc * w + C * (1.0 - w);
      A = w + A * (1.0 - w);
    }
  }

  // Tone map and gamma on straight colour, then premultiply again
  vec3 c = A > 0.0 ? C / A : vec3(0.0);
  c = 1.0 - exp(-c * 1.35);
  c = pow(c, vec3(1.0 / 2.2));
  // Interleaved gradient noise (Jimenez 2014) breaks up 8-bit banding in the dark gradients
  float dither = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  fragColor = vec4(c * A + dither * A, A);
}`;

  /* ---------- renderer ---------- */


  const UNIFORMS = ["uRes", "uScale", "uSeed", "uSpin", "uTime", "uToObj", "uAxis", "uLight", "uPal", "uAccent", "uAtmo", "uAtmoParams", "uRing", "uRingPal", "uParam", "uBump", "uNoise", "uZero"];

  // The fragment shader for one world type: each type is its own small program, so they compile fast and in parallel
  const fragFor = (world) => FRAG.replace("#version 300 es\n", `#version 300 es\n#define WORLD ${world}\n`);

  // Compiles without blocking the page where the browser can (KHR_parallel_shader_compile)
  function buildProgram(gl, key, frag) {
    const prog = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].map(([type, src]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
      return sh;
    });
    gl.bindAttribLocation(prog, 0, "aPos");
    gl.linkProgram(prog);
    const ext = gl.getExtension("KHR_parallel_shader_compile");
    return new Promise((resolve, reject) => {
      const finish = () => {
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) return resolve([key, prog]);
        const log = shaders.map((sh) => gl.getShaderInfoLog(sh)).join("\n") + gl.getProgramInfoLog(prog);
        reject(new Error(log.trim() || "shader failed to link"));
      };
      if (!ext) return finish();
      const poll = () => (gl.isContextLost() ? reject(new Error("context lost"))
        : gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR) ? finish() : setTimeout(poll, 40));
      poll();
    });
  }

  function start() {
    const canvases = [...document.querySelectorAll("canvas[data-planet]")].filter((c) => PRESETS[c.dataset.planet]);
    if (!canvases.length) return;

    const glCanvas = document.createElement("canvas");
    // failIfMajorPerformanceCaveat: no GPU planets on software rendering, where they would freeze the page
    const gl = glCanvas.getContext("webgl2", {
      alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return; // the CSS planets stay

    const worlds = [...new Set(canvases.map((c) => PRESETS[c.dataset.planet].type))];
    Promise.all([buildProgram(gl, "bake", BAKE), ...worlds.map((w) => buildProgram(gl, w, fragFor(w)))]).then(
      (built) => run(gl, glCanvas, new Map(built), canvases),
      (err) => console.warn("Planets stay in CSS:", err.message)
    );
  }

  // Renders the noise texture slice by slice; the same seeds give the same worlds on every visit
  function bakeNoise(gl, prog) {
    const N = 64;
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_3D, tex);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, N, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_WRAP_R, gl.REPEAT]]) {
      gl.texParameteri(gl.TEXTURE_3D, k, v);
    }
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.useProgram(prog);
    const uZ = gl.getUniformLocation(prog, "uZ");
    gl.viewport(0, 0, N, N);
    let ok = true;
    for (let z = 0; z < N; z++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tex, 0, z);
      if (z === 0 && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { ok = false; break; }
      gl.uniform1f(uZ, z);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
    return ok;
  }

  function run(gl, glCanvas, built, canvases) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    if (!bakeNoise(gl, built.get("bake"))) { console.warn("Planets stay in CSS: cannot render the noise texture"); return; }
    built.delete("bake");

    // Planets are lit from the upper left, from a little behind the viewer, so a crescent of night shows
    const LIGHT = [-0.7, 0.4, 0.56];
    const programs = new Map();
    for (const [world, prog] of built) {
      const U = {};
      for (const name of UNIFORMS) U[name] = gl.getUniformLocation(prog, name);
      gl.useProgram(prog);
      gl.uniform1i(U.uZero, 0);
      gl.uniform1i(U.uNoise, 0);
      programs.set(world, { prog, U, warm: false });
    }
    let current = null;

    const reduceMotion = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the visitor's own pause switch, set in script.js
    const still = () => reduceMotion || document.documentElement.classList.contains("still");
    const maxQuality = Math.min(root.devicePixelRatio || 1, 1.5);
    const MIN_QUALITY = Math.min(maxQuality, 0.75);
    let quality = maxQuality;
    const t0 = performance.now();
    const clock = () => (performance.now() - t0) / 1000;

    const planets = canvases.map((el, i) => {
      const cfg = PRESETS[el.dataset.planet];
      const o = orientation(cfg.incline, cfg.roll);
      // The canvas is centred on its host, whose box is the planet's disc; rings and air need room around it
      el.style.width = el.style.height = (100 / cfg.scale).toFixed(2) + "%";
      const inFilm = "film" in el.dataset; // assets/film.js
      const big = el.dataset.planet === "contact" && !inFilm;
      return {
        el, cfg, inFilm, ctx: el.getContext("2d"), visible: false, w: 0, h: 0, drawn: false,
        res: big ? 0.7 : inFilm ? (maxQuality > 1 ? 0.8 : 1.25) : 1, every: big ? 2 : 1, // the large, slow contact planet gets fewer pixels and frames
        M: new Float32Array(o.M), axis: new Float32Array(o.axis),
        pal: new Float32Array(cfg.pal.flatMap(hexToLinear)),
        accent: new Float32Array(hexToLinear(cfg.accent)),
        light: new Float32Array(unit(cfg.light || LIGHT)),
        atmo: new Float32Array(hexToLinear(cfg.atmo)),
        ringPal: new Float32Array((cfg.ringPal || ["#000000", "#000000", "#000000"]).flatMap(hexToLinear)),
        phase: (i * 1.37) % 6.28, spin: 0, boost: 1, boostTarget: 1, drag: 0, dragVel: 0,
      };
    });

    function size(pl) {
      const w = Math.max(1, Math.round(pl.el.clientWidth * quality * pl.res));
      const h = Math.max(1, Math.round(pl.el.clientHeight * quality * pl.res));
      if (w !== pl.w || h !== pl.h) {
        pl.w = pl.el.width = w;
        pl.h = pl.el.height = h;
        pl.drawn = false;
      }
    }

    let stopped = false;
    // Hands every planet back to CSS: when the GPU context is lost, or a first frame stalls the page
    function stop(reason) {
      if (stopped) return;
      stopped = true;
      io.disconnect();
      ro.disconnect();
      document.documentElement.classList.remove("gl-planets");
      planets.forEach((pl) => {
        pl.visible = false;
        pl.el.parentElement.classList.remove("gl-on");
        pl.ctx.clearRect(0, 0, pl.w, pl.h);
      });
      if (reason) console.info("Planets fell back to CSS:", reason);
    }

    // Returns how long the GPU took: drawImage waits for the frame, so the time is real
    function draw(pl, t) {
      if (stopped || !pl.w || !pl.h) return 0;
      const began = performance.now();
      if (glCanvas.width < pl.w || glCanvas.height < pl.h) {
        glCanvas.width = Math.max(glCanvas.width, pl.w);
        glCanvas.height = Math.max(glCanvas.height, pl.h);
      }
      const c = pl.cfg;
      const P = programs.get(c.type);
      if (!P.warm) return 0;
      if (P !== current) { gl.useProgram(P.prog); current = P; }
      const U = P.U;
      gl.viewport(0, 0, pl.w, pl.h);
      gl.uniform2f(U.uRes, pl.w, pl.h);
      gl.uniform1f(U.uScale, c.scale);
      gl.uniform1f(U.uSeed, c.seed);
      gl.uniform1f(U.uSpin, pl.phase + pl.spin + pl.drag);
      gl.uniform1f(U.uTime, t);
      gl.uniformMatrix3fv(U.uToObj, false, pl.M); // row-major M read as column-major is M transposed: view to object
      gl.uniform3fv(U.uAxis, pl.axis);
      gl.uniform3fv(U.uLight, pl.light);
      gl.uniform3fv(U.uPal, pl.pal);
      gl.uniform3fv(U.uAccent, pl.accent);
      gl.uniform3fv(U.uAtmo, pl.atmo);
      gl.uniform2f(U.uAtmoParams, c.atmoParams[0], c.atmoParams[1]);
      gl.uniform4fv(U.uRing, c.ring || [0, 0, 0, 0]);
      gl.uniform3fv(U.uRingPal, pl.ringPal);
      gl.uniform1f(U.uParam, c.param);
      gl.uniform1f(U.uBump, c.bump);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // The GL viewport starts at the bottom left, so this planet is in the bottom rows of the shared canvas
      pl.ctx.clearRect(0, 0, pl.w, pl.h);
      pl.ctx.drawImage(glCanvas, 0, glCanvas.height - pl.h, pl.w, pl.h, 0, 0, pl.w, pl.h);
      const took = performance.now() - began;
      if (!pl.drawn) {
        // One planet taking almost a third of a second means this GPU cannot animate them. The film
        // only opens after the page's own planets have passed this, so one late frame there is a hiccup.
        if (took > 300 && !pl.inFilm) { stop(`first frame took ${Math.round(took)} ms`); return took; }
        pl.drawn = true;
        pl.el.parentElement.classList.add("gl-on"); // hides this planet's CSS version
        document.documentElement.classList.add("gl-planets");
      }
      return took;
    }

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const pl = planets.find((x) => x.el === e.target);
        pl.visible = e.isIntersecting;
        if (pl.visible) { size(pl); if (!pl.drawn) draw(pl, clock()); }
      }
      schedule();
    }, { rootMargin: "200px" });
    planets.forEach((pl) => io.observe(pl.el));

    const ro = new ResizeObserver(() => planets.forEach((pl) => { if (pl.visible) { size(pl); draw(pl, clock()); } }));
    planets.forEach((pl) => ro.observe(pl.el));

    // Hover spins a card's planet faster
    planets.forEach((pl) => {
      const card = pl.el.closest(".project-tile");
      if (!card) return;
      card.addEventListener("mouseenter", () => { pl.boostTarget = 6; schedule(); });
      card.addEventListener("mouseleave", () => { pl.boostTarget = 1; schedule(); });
    });

    // The hero planet can be spun by dragging it
    const hero = planets.find((pl) => pl.el.dataset.planet === "hero");
    if (hero) {
      let last = null;
      hero.el.addEventListener("pointerdown", (e) => {
        if (stopped) return;
        last = e.clientX;
        hero.dragVel = 0;
        hero.el.setPointerCapture(e.pointerId);
        hero.el.classList.add("dragging");
      });
      hero.el.addEventListener("pointermove", (e) => {
        if (last === null) return;
        const dx = e.clientX - last;
        last = e.clientX;
        hero.drag += dx * 0.012;
        hero.dragVel = dx * 0.012;
        draw(hero, clock());
      });
      const end = () => { last = null; hero.el.classList.remove("dragging"); schedule(); };
      hero.el.addEventListener("pointerup", end);
      hero.el.addEventListener("pointercancel", end);
    }

    let running = false, lastFrame = 0, lastT = 0, slow = 0, fast = 0, frameNo = 0;

    function frame(now) {
      running = false;
      if (stopped || document.hidden) return;
      const filming = document.documentElement.classList.contains("filming"); // the film covers the page
      const active = planets.filter((pl) => pl.visible && pl.inFilm === filming);
      const moving = active.some((pl) => Math.abs(pl.dragVel) > 1e-4 || Math.abs(pl.boost - pl.boostTarget) > 0.01);
      if (still() && !moving) return; // still frames only, redrawn on resize and drag
      const gap = now - lastFrame;
      if (gap < 33) { schedule(); return; } // about 30 frames a second is plenty for a slow spin
      const t = clock();
      const dt = Math.min(0.1, t - lastT);
      lastT = t;
      lastFrame = now;
      frameNo++;
      // Flying past many worlds at once, the film redraws two a frame in turn; they spin too slowly to tell
      const turns = filming ? Math.ceil(active.length / 2) : 1;
      active.forEach((pl, i) => {
        pl.boost += (pl.boostTarget - pl.boost) * Math.min(1, dt * 4);
        if (!still()) pl.spin += pl.cfg.spin * pl.boost * dt;
        if (Math.abs(pl.dragVel) > 1e-4) { pl.drag += pl.dragVel; pl.dragVel *= 0.92; }
        if (frameNo % pl.every === 0 && (!pl.drawn || (frameNo + i) % turns === 0)) draw(pl, t);
      });
      // GPU work finishes after this function returns, so slowness shows as late frames. Sustained
      // late frames (about 3 seconds under 18 a second) get fewer pixels, down to a floor that still
      // looks sharp. Late frames can come from anything on the page or the machine, so they never
      // switch the planets off. Gaps over a second are the loop waking up, not slowness.
      if (gap > 55 && gap < 1000) {
        fast = 0;
        if (++slow > 50 && quality > MIN_QUALITY) {
          slow = 0;
          quality = Math.max(MIN_QUALITY, quality * 0.8);
          planets.forEach(size);
        }
      } else {
        slow = Math.max(0, slow - 2);
        // A slow patch (a page load, a long scroll) should not cost sharpness for good: after
        // about 10 smooth seconds the resolution steps back up
        if (gap < 40 && ++fast > 300 && quality < maxQuality) {
          fast = 0;
          quality = Math.min(maxQuality, quality / 0.8);
          planets.forEach(size);
        }
      }
      if (active.length) schedule();
    }
    function schedule() { if (!running && !stopped) { running = true; requestAnimationFrame(frame); } }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });

    root.addEventListener("motionchange", schedule);

    // Drivers finish compiling a program the first time it draws, which can take a second on a first
    // visit. Each one draws a single pixel first, and its planets wait (in CSS) until the GPU reports
    // that done, so the page never freezes and the slowness check only ever sees real drawing.
    function warmUp(queue) {
      const P = queue.shift();
      if (!P || stopped) return;
      gl.useProgram(P.prog);
      current = null;
      gl.viewport(0, 0, 1, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (stopped || gl.isContextLost()) return;
        if (fence && gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) { setTimeout(poll, 30); return; }
        gl.deleteSync(fence);
        P.warm = true;
        planets.forEach((pl) => { if (pl.visible && programs.get(pl.cfg.type) === P) { size(pl); draw(pl, clock()); } });
        schedule();
        warmUp(queue);
      };
      setTimeout(poll, 30);
    }
    // the first screen's planet comes first
    const first = programs.get(planets[0].cfg.type);
    warmUp([first, ...[...programs.values()].filter((P) => P !== first)]);

    glCanvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      stop("the GPU context was lost");
    });
    schedule();
  }

  // Starts once the page has loaded and gone quiet, so the planets never hold up first paint
  function whenIdle(fn) {
    const go = () => (root.requestIdleCallback ? root.requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));
    if (document.readyState === "complete") go();
    else root.addEventListener("load", go, { once: true });
  }

  const api = { PRESETS, orientation, hexToLinear, types: { GAS, OCEAN, ICE, LAVA, DESERT, CRYSTAL }, VERT, FRAG };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else {
    root.MissionPlanets = api;
    if (typeof document !== "undefined") whenIdle(start);
  }
})(typeof window !== "undefined" ? window : globalThis);
