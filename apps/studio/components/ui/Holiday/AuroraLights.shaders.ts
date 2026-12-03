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

  for (int i = 0; i < 4; i++) {
    value += amplitude * noise1(x);
    x *= 2.07;
    amplitude *= 0.5;
  }

  return value;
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
    amplitude * sin(x * frequency + phase + t * 0.035) +
    amplitude * 0.45 * sin(x * frequency * 2.3 - phase * 1.7 - t * 0.022) +
    amplitude * 0.5 * (noise1(x * 2.6 + seed + t * 0.018) - 0.5);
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

  // Rays differ in length, so the top edge is ragged rather than ruled. A
  // wide spread here turns the tips into pointed flames.
  float localReach = reach * (0.7 + 0.5 * noise1(x * rayScale * 0.3 + seed + 7.0));
  rise = clamp(height / localReach, 0.0, 1.0);

  // The lower edge is the sheet's sharpest feature, but a hard cut makes a
  // fainter curtain behind look like a dark hill cut out of the sky. Let a
  // little glow leak below it instead.
  float lower = exp(min(height, 0.0) / 0.04);

  // Rays only rise, fading with height.
  float upper = exp(-max(height, 0.0) / localReach);

  // Vertical rays: noise across x only, so every column is a streak. Broad
  // clumps with finer rays sliding slowly through them.
  float rays = fbm1(x * rayScale + seed + uTime * 0.03);
  rays *= 0.6 + 0.6 * noise1(x * rayScale * 3.3 - uTime * 0.05 + seed * 2.0);

  // Near the footprint a curtain is a continuous luminous sheet that the rays
  // only modulate — letting a ray drop to nothing there punches dark columns
  // through it. Higher up the sheet thins out and the rays separate into
  // distinct brushes.
  float continuous = 0.55 + 1.3 * rays;
  float brushes = pow(rays, 1.4) * 2.9;
  float sheet = mix(continuous, brushes, smoothstep(0.08, 0.55, rise));

  // The bright lower edge of the sheet.
  float edge = exp(-max(height, 0.0) / (localReach * 0.2)) * 0.45;

  // Where the footprint turns steeply the sheet is seen edge-on, so it looks
  // denser: real curtains show bright vertical folds there.
  float slope = abs(footprint(x + 0.004, center, amplitude, frequency, phase, seed) - base) / 0.004;
  float fold = 1.0 + clamp(slope * 0.12, 0.0, 1.0);

  return (sheet * upper + edge) * lower * fold;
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
  float a = curtain(x, y, 0.26, 0.13, 7.0, 0.0, 0.62, 34.0, 0.0, riseA) *
    span(x, 0.5, 0.62) * pulse(1.3);

  float b = curtain(x, y, 0.31, 0.11, 7.0, 3.14159, 0.5, 46.0, 17.0, riseB) *
    span(x, 0.5, 0.5) * pulse(9.1) * 0.85;

  float c = curtain(x, y, 0.38, 0.09, 11.0, 1.2, 0.38, 52.0, 31.0, riseC) *
    span(x, 0.2, 0.3) * pulse(23.7) * 0.6;

  // Mirror of c across the middle, with its own rays.
  float mirrored = 1.0 - x;
  float d = curtain(mirrored, y, 0.38, 0.09, 11.0, 1.2, 0.38, 52.0, 44.0, riseD) *
    span(mirrored, 0.2, 0.3) * pulse(37.9) * 0.6;

  float weight = a + b + c + d;

  vec3 color = (auroraRamp(riseA) * a +
    auroraRamp(riseB * 0.9 + 0.08) * b +
    auroraRamp(riseC * 0.8 + 0.15) * c +
    auroraRamp(riseD * 0.8 + 0.15) * d) / max(weight, 0.0001);

  // Emission adds like light, so saturate softly. A hard clamp makes overlaps
  // jump to fully opaque while a lone, fainter curtain sits at half strength,
  // and the step between them at a footprint reads as a dark hill.
  float intensity = 1.0 - exp(-weight * 1.5);

  // Fade towards the top edge, so nothing butts against the nav, and keep the
  // bottom of the canvas clear so there is no seam where it ends.
  intensity *= smoothstep(1.0, 0.82, y);
  intensity *= smoothstep(0.0, 0.08, y);

  gl_FragColor = vec4(color, intensity * uOpacity);
}
`
