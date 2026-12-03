/**
 * GLSL for the aurora band.
 *
 * Written against GLSL ES 1.00 (WebGL 1) rather than WebGL 2, because the
 * effect is decoration and should run everywhere rather than look slightly
 * better on newer hardware.
 *
 * Modelled on how aurora is actually rendered (Baranoski et al. 2000; Lawlor
 * and Genetti, "Interactive volume rendering aurora on the GPU", 2011): each
 * curtain is an emissive sheet hanging above a wavy footprint line. Emission
 * is brightest at that line and fades with height, the fine structure is
 * vertical rays, and colour follows altitude — green low, through blue and
 * purple, to lilac at the tips. This is a 2D screen-space take on that, not a
 * volume render.
 */

export const AURORA_VERTEX_SHADER = /* glsl */ `
attribute vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

export const AURORA_FRAGMENT_SHADER = /* glsl */ `
// The hash multiplies by ~43758 before taking a fraction, which mediump cannot
// represent. Use highp where the hardware has it.
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uResolution;
uniform float uTime;
uniform float uOpacity;
/** 1.0 in dark mode, 0.0 in light. */
uniform float uIsDark;

float hash1(float n) {
  return fract(sin(n) * 43758.5453123);
}

/** Smooth 1D value noise. */
float noise1(float x) {
  float i = floor(x);
  float f = fract(x);
  float u = f * f * (3.0 - 2.0 * f);
  return mix(hash1(i), hash1(i + 1.0), u);
}

float fbm1(float x) {
  float value = 0.0;
  float amplitude = 0.5;

  // Three octaves, not four: the finest one is what made the rays look etched
  // rather than glowing.
  for (int i = 0; i < 3; i++) {
    value += amplitude * noise1(x);
    x *= 2.07;
    amplitude *= 0.5;
  }

  return value;
}

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float valueNoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
    mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

/**
 * Cloudy chunks that swell and dissolve in place rather than scrolling.
 *
 * Cross-fades between two noise fields, stepping to a fresh field each cycle.
 * The step lands exactly where the previous fade finished, so it is seamless,
 * and offsetting the cycle across space means chunks do not all turn over at
 * once.
 */
float chunks(vec2 p, float rate, float seed) {
  float phase = uTime * rate + valueNoise2(p * 0.35 + seed) * 2.5;
  float cycle = floor(phase);
  float blend = smoothstep(0.0, 1.0, fract(phase));

  vec2 offsetA = vec2(cycle * 7.31, cycle * 3.17);
  vec2 offsetB = vec2((cycle + 1.0) * 7.31, (cycle + 1.0) * 3.17);

  float a = valueNoise2(p + offsetA) * 0.65 + valueNoise2(p * 2.1 + offsetA) * 0.35;
  float b = valueNoise2(p + offsetB) * 0.65 + valueNoise2(p * 2.1 + offsetB) * 0.35;

  return mix(a, b, blend);
}

/** Four independent random values from one seed. */
vec4 hash4(float n) {
  return fract(sin(vec4(n, n + 1.31, n + 2.77, n + 4.19)) * 43758.5453123);
}

/**
 * A layer of rays treated as short-lived particles.
 *
 * Each cell holds one ray that lives for its own random lifetime, then re-rolls
 * its position, width, height, brightness, sideways speed and fade lengths for
 * the next one. The layer drifts as a whole and each ray's own speed adds to
 * that, so rays move at different speeds instead of in lockstep. A ray is
 * invisible at both ends of its life, so re-rolling never pops. Neighbouring
 * cells are included because a ray can wander or spread past its own.
 */
float rayParticles(float x, float height, float cells, float drift, float reach, float seed) {
  float px = x * cells + uTime * drift;
  float cell = floor(px);
  float total = 0.0;

  for (int k = -1; k <= 1; k++) {
    float c = cell + float(k);

    vec4 timing = hash4(c * 1.73 + seed);
    float lifetime = 2.2 + 4.5 * timing.x;
    float age = uTime / lifetime + timing.y;
    float cycle = floor(age);
    float life = fract(age);

    vec4 shape = hash4(c * 13.7 + cycle * 7.13 + seed);
    vec4 motion = hash4(c * 5.91 + cycle * 3.37 + seed + 19.0);

    float position = c + 0.15 + 0.7 * shape.x + motion.x * 0.7 * life;
    // Broad and soft: thin rays read as rain rather than light.
    float width = 0.2 + 0.3 * shape.y;
    float rayHeight = reach * (0.3 + 1.0 * shape.z);
    float strength = 0.2 + 1.0 * shape.w * shape.w;

    float fadeIn = 0.12 + 0.4 * motion.y;
    float fadeOut = 0.12 + 0.4 * motion.z;
    float envelope = smoothstep(0.0, fadeIn, life) * (1.0 - smoothstep(1.0 - fadeOut, 1.0, life));

    float d = (px - position) / width;
    float profile = exp(-d * d);
    float vertical = exp(-max(height, 0.0) / rayHeight);

    total += profile * vertical * envelope * strength;
  }

  return total;
}

/**
 * Ever-changing cloud for the body of each band: the chunk field, sampled
 * through a slowly drifting warp, so shapes stretch, merge and split instead
 * of only fading between two fixed patterns.
 */
float cloudField(vec2 p, float seed) {
  vec2 warp = vec2(
    valueNoise2(p * 0.55 + vec2(uTime * 0.045, seed)),
    valueNoise2(p * 0.55 + vec2(seed + 3.7, -uTime * 0.038))
  );

  return chunks(p + (warp - 0.5) * 1.8, 0.085, seed);
}

/** Green at the footprint, through blue and purple, to lilac at the tips. */
vec3 auroraRamp(float t) {
  vec3 fluoGreen = mix(vec3(0.04, 0.54, 0.26), vec3(0.20, 1.00, 0.46), uIsDark);
  vec3 blue = mix(vec3(0.04, 0.38, 0.60), vec3(0.18, 0.66, 1.00), uIsDark);
  vec3 purple = mix(vec3(0.28, 0.18, 0.58), vec3(0.46, 0.32, 0.98), uIsDark);
  vec3 lilac = mix(vec3(0.44, 0.34, 0.62), vec3(0.80, 0.62, 1.00), uIsDark);

  vec3 color = mix(fluoGreen, blue, smoothstep(0.12, 0.45, t));
  color = mix(color, purple, smoothstep(0.4, 0.75, t));

  // Averaging the whole ramp cancels towards grey. Over a dark page the bright
  // greens dominate anyway, but on a light page grey is all that survives — so
  // hold most of the cool end back for dark.
  return mix(color, lilac, smoothstep(0.7, 1.0, t) * mix(0.3, 1.0, uIsDark));
}

/**
 * Height of a curtain's footprint at x: two slow sines and a little noise, so
 * it snakes across the sky instead of lying level.
 */
float footprint(float x, float center, float amplitude, float frequency, float phase, float seed) {
  float t = uTime;

  return center +
    amplitude * sin(x * frequency + phase + t * 0.075) +
    amplitude * 0.45 * sin(x * frequency * 2.3 - phase * 1.7 - t * 0.05) +
    amplitude * 0.5 * (noise1(x * 2.6 + seed + t * 0.04) - 0.5);
}

/**
 * Emission from one curtain at (x, y), y measured up from the bottom.
 *
 * Reports the pixel's height up the curtain, 0 at the footprint and 1 at the
 * tips, in \`rise\` so the caller can colour by altitude.
 */
float curtain(
  float x,
  float y,
  float center,
  float amplitude,
  float frequency,
  float phase,
  float reach,
  float rayScale,
  float seed,
  out float rise
) {
  float base = footprint(x, center, amplitude, frequency, phase, seed);
  float height = y - base;

  // Well below the footprint the leak glow has faded to nothing, and that is
  // a large share of the band — skip the expensive part there. Measured: at
  // -0.4 skipping changes at most 1/255 on a handful of pixels. Raising it to
  // -0.25 leaves a faint visible line under each curtain (up to 14/255).
  if (height < -0.4) {
    rise = 0.0;
    return 0.0;
  }

  // Rays differ in length, so the top edge is ragged rather than ruled. A
  // wide spread here turns the tips into pointed flames.
  float localReach = reach * (0.7 + 0.5 * noise1(x * rayScale * 0.3 + seed + 7.0));
  rise = clamp(height / localReach, 0.0, 1.0);

  // The lower edge is the sheet's sharpest feature, but a hard cut makes a
  // fainter curtain behind look like a dark hill cut out of the sky. Let a
  // little glow leak below it instead.
  float lower = exp(min(height, 0.0) / 0.065);

  // Rays only rise, fading with height.
  float upper = exp(-max(height, 0.0) / localReach);

  // The glowing sheet the rays rise out of: continuous near the footprint, so
  // no dark columns punch through it, thinning with height. A faint streaked
  // texture drifts through it so it is not a flat wash.
  float texture = fbm1((x + uTime * 0.004) * rayScale + seed);
  float sheet = (0.55 + 0.7 * texture) * mix(1.0, 0.45, smoothstep(0.1, 0.6, rise));

  // The rays themselves: two layers of short-lived particles at different
  // densities and drift speeds, each ray with its own height and timing.
  float rays = rayParticles(x, height, rayScale * 0.55, 0.05, localReach, seed) +
    rayParticles(x, height, rayScale * 0.95, 0.1, localReach * 0.8, seed + 50.0) * 0.7;

  // Break the sheet into cloud that keeps forming and dissolving. Measured from
  // the footprint, so it rides the curtain as it waves. Never down to zero — a
  // fully dark patch punches a hole that reads as a cut-out again.
  float cloud = cloudField(vec2(x * 8.0 + seed, height * 5.5), seed);
  float cloudy = smoothstep(0.12, 0.88, cloud);

  // Cloud shapes the base; higher up it gives way to the rays. The warp that
  // keeps the cloud organic also slants it, and a slanted blob among the
  // brushes reads as a stray diagonal streak.
  float cloudInfluence = 1.0 - 0.6 * smoothstep(0.2, 0.7, rise);
  sheet *= mix(1.0, 0.3 + 1.0 * cloudy, cloudInfluence);

  // The bright base of the sheet, made of the same cloud, so it swells and
  // thins along its length instead of running as one continuous line.
  float edge = exp(-max(height, 0.0) / (localReach * 0.26)) * 0.5 * (0.15 + 1.1 * cloudy);

  // Where the footprint turns steeply the sheet is seen edge-on, so it looks
  // denser: real curtains show bright vertical folds there.
  float slope = abs(footprint(x + 0.004, center, amplitude, frequency, phase, seed) - base) / 0.004;
  float fold = 1.0 + clamp(slope * 0.12, 0.0, 1.0);

  return (sheet * upper + rays * 0.9 + edge) * lower * fold;
}

/** 1 in the middle of a curtain's span, easing to 0 at its ends. */
float span(float x, float center, float halfWidth) {
  return 1.0 - smoothstep(halfWidth * 0.35, halfWidth, abs(x - center));
}

/** Slow, independent brightening and dimming for each curtain. */
float pulse(float seed) {
  return 0.62 + 0.38 * noise1(uTime * 0.02 + seed);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float x = uv.x;
  float y = uv.y;

  float riseA;
  float riseB;
  float riseC;
  float riseD;

  // A main curtain and a second running in counter-phase, so their footprints
  // weave around each other, plus a mirrored pair of smaller curtains on either
  // side — vaguely symmetrical, never exactly.
  float a = curtain(x, y, 0.26, 0.13, 7.0, 0.0, 0.62, 26.0, 0.0, riseA) *
    span(x, 0.5, 0.62) * pulse(1.3);

  // The side curtains only cover their own half, so skip them elsewhere.
  float spanC = span(x, 0.2, 0.3);
  float mirrored = 1.0 - x;
  float spanD = span(mirrored, 0.2, 0.3);

  float b = curtain(x, y, 0.31, 0.11, 7.0, 3.14159, 0.5, 34.0, 17.0, riseB) *
    span(x, 0.5, 0.5) * pulse(9.1) * 0.85;

  riseC = 0.0;
  float c = 0.0;
  if (spanC > 0.0) {
    c = curtain(x, y, 0.38, 0.09, 11.0, 1.2, 0.38, 40.0, 31.0, riseC) * spanC * pulse(23.7) * 0.6;
  }

  // Mirror of c across the middle, with its own rays.
  riseD = 0.0;
  float d = 0.0;
  if (spanD > 0.0) {
    d = curtain(mirrored, y, 0.38, 0.09, 11.0, 1.2, 0.38, 40.0, 44.0, riseD) * spanD * pulse(37.9) * 0.6;
  }

  float weight = a + b + c + d;

  vec3 color = (auroraRamp(riseA) * a +
    auroraRamp(riseB * 0.9 + 0.08) * b +
    auroraRamp(riseC * 0.8 + 0.15) * c +
    auroraRamp(riseD * 0.8 + 0.15) * d) / max(weight, 0.0001);

  // Emission adds like light, so saturate softly. A hard clamp makes overlaps
  // jump to fully opaque while a lone, fainter curtain sits at half strength,
  // and the step between them at a footprint reads as a dark hill.
  float intensity = 1.0 - exp(-weight * 1.35);

  // Fade towards the top edge, so nothing butts against the nav, and keep the
  // bottom of the canvas clear so there is no seam where it ends.
  intensity *= smoothstep(1.0, 0.82, y);
  intensity *= smoothstep(0.0, 0.08, y);

  gl_FragColor = vec4(color, intensity * uOpacity);
}
`
