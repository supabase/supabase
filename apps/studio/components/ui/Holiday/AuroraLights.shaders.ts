/**
 * GLSL for the aurora band.
 *
 * Written against GLSL ES 1.00 (WebGL 1) rather than WebGL 2, because the
 * effect is decoration and should run everywhere rather than look slightly
 * better on newer hardware.
 *
 * The curtains come from triangle-wave noise warped by a rotation each octave,
 * which is what gives aurora shaders their flowing filaments — plain value
 * noise reads as clouds rather than ribbons.
 */

export const AURORA_VERTEX_SHADER = /* glsl */ `
attribute vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

export const AURORA_FRAGMENT_SHADER = /* glsl */ `
// The hash below multiplies by ~43758 before taking a fraction, which mediump
// cannot represent — it quantises to garbage and the mask collapses to near
// zero. Use highp where the hardware has it.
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

mat2 rotate(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c);
}

float tri(float x) {
  return clamp(abs(fract(x) - 0.5), 0.01, 0.49);
}

vec2 tri2(vec2 p) {
  return vec2(tri(p.x) + tri(p.y), tri(p.y + tri(p.x)));
}

/**
 * Layered triangle-wave noise. Each octave displaces the next and rotates with
 * time, so the result flows along itself instead of simply scrolling.
 */
float triNoise2d(vec2 p, float speed) {
  float z = 1.8;
  float z2 = 2.5;
  float result = 0.0;

  p *= rotate(p.x * 0.06);
  vec2 base = p;

  for (int i = 0; i < 3; i++) {
    vec2 displacement = tri2(base * 1.85) * 0.75;
    displacement *= rotate(uTime * speed);
    p -= displacement / z2;

    base *= 1.3;
    z2 *= 0.45;
    z *= 0.42;
    p *= 1.21 + (result - 1.0) * 0.02;

    result += tri(p.x + tri(p.y)) * z;
    p *= -rotate(uTime * speed);
  }

  return clamp(1.0 / pow(result * 29.0, 1.3), 0.0, 0.55);
}

/** Smooth value noise, used only for the slow mask. */
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

/** Green at the top of a ribbon through teal to magenta at its tail. */
vec3 auroraRamp(float t) {
  vec3 green = mix(vec3(0.02, 0.46, 0.30), vec3(0.24, 0.92, 0.58), uIsDark);
  vec3 teal = mix(vec3(0.02, 0.34, 0.52), vec3(0.16, 0.72, 0.88), uIsDark);
  vec3 magenta = mix(vec3(0.30, 0.16, 0.52), vec3(0.66, 0.32, 0.90), uIsDark);

  vec3 color = mix(green, teal, smoothstep(0.0, 0.55, t));

  // Averaging green, teal and magenta across the layers cancels out to grey.
  // That is fine over a dark page, where the bright greens dominate, but on a
  // light page it is all that survives — so keep the magenta mostly for dark.
  float magentaWeight = smoothstep(0.5, 1.0, t) * mix(0.35, 1.0, uIsDark);
  return mix(color, magenta, magentaWeight);
}

/** How many layers are stacked to build a ribbon up to a visible brightness. */
const int LAYERS = 5;

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  // Distance down from the top edge, which the curtain hangs from.
  float depth = 1.0 - uv.y;

  // A single noise sample is far too dim. Stacking a handful at increasing
  // scale is what gives these shaders their depth, standing in for the ray
  // march the originals do.
  vec3 accumulated = vec3(0.0);
  float weight = 0.0;

  for (int i = 0; i < LAYERS; i++) {
    float layer = float(i) / float(LAYERS);

    // Aurora is dominated by vertical rays, so x is sampled far more finely
    // than y: features end up many times taller than they are wide. Evening
    // these scales out gives mottled cloud, and pushing x much higher gives
    // a barcode.
    vec2 p = vec2(uv.x * 9.0, depth * 0.25) * (1.0 + layer * 0.5);
    p += vec2(layer * 2.7, layer * 0.9);

    float sampled = triNoise2d(p, 0.05 + layer * 0.035);
    float contribution = sampled * (1.0 - layer * 0.4);

    accumulated += auroraRamp(layer * 0.8 + depth * 0.45) * contribution;
    weight += contribution;
  }

  // Slow mask, so curtains drift in and out rather than sitting there at a
  // constant strength. Time is the second noise coordinate, so the pattern
  // walks through the field instead of scrolling sideways; x is scaled wide
  // enough to cross several noise cells, or the whole mask collapses to the
  // handful of lattice values under the band.
  float broadMask = valueNoise(vec2(uv.x * 2.5, uTime * 0.05));
  float fineMask = valueNoise(vec2(uv.x * 5.5 + 19.0, uTime * 0.035 + 7.0));
  float mask = smoothstep(0.22, 0.85, broadMask * 0.6 + fineMask * 0.4 + 0.12);

  float intensity = weight * 4.5;
  intensity *= exp(-depth * 2.6);
  intensity = clamp(intensity * mask, 0.0, 1.0);

  vec3 color = accumulated / max(weight, 0.0001);

  gl_FragColor = vec4(color, intensity * uOpacity);
}
`
