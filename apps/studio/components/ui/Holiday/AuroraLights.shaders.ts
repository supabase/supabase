/**
 * GLSL for the aurora band.
 *
 * Written against GLSL ES 1.00 (WebGL 1) rather than WebGL 2, because the
 * effect is decoration and should run everywhere rather than look slightly
 * better on newer hardware.
 *
 * The shape follows a real aurora: each band is a soft horizontal core with
 * vertical brushes rising off it and dissolving as they go, and a few bands
 * sit at different heights and strengths rather than one even wash.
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

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

/** Smooth value noise, for the drape of each band and the slow mask. */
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

/** Fluorescent green at the dense base, through blue and purple, to lilac tips. */
vec3 auroraRamp(float t) {
  vec3 fluoGreen = mix(vec3(0.04, 0.54, 0.26), vec3(0.18, 1.00, 0.45), uIsDark);
  vec3 blue = mix(vec3(0.04, 0.38, 0.60), vec3(0.16, 0.70, 0.98), uIsDark);
  vec3 purple = mix(vec3(0.28, 0.18, 0.58), vec3(0.44, 0.32, 0.96), uIsDark);
  vec3 lilac = mix(vec3(0.44, 0.34, 0.62), vec3(0.78, 0.62, 0.98), uIsDark);

  vec3 color = mix(fluoGreen, blue, smoothstep(0.05, 0.45, t));
  color = mix(color, purple, smoothstep(0.40, 0.78, t));

  // Averaging the whole ramp cancels towards grey. Over a dark page the bright
  // greens dominate anyway, but on a light page grey is all that survives — so
  // hold most of the cool end back for dark.
  return mix(color, lilac, smoothstep(0.72, 1.0, t) * mix(0.3, 1.0, uIsDark));
}

/**
 * Vertical brushes rising off a base line.
 *
 * \`along\` is the distance from that line in the direction the brushes travel.
 * Sampling x far more finely than \`along\` is what makes the noise read as
 * rays rather than cloud, and the exponent eases off with distance so the tips
 * dissolve instead of ending.
 */
float brushes(float x, float along, float xScale, float xSeed, float speed) {
  float sampled = triNoise2d(vec2(x * xScale + xSeed, along * 0.5), speed);

  // Gentle exponents: sharpening hard turns soft brushes into needles.
  float sharpness = mix(1.5, 0.8, clamp(along * 2.0, 0.0, 1.0));

  return pow(clamp(sampled * 2.4, 0.0, 1.0), sharpness);
}

/**
 * One aurora band: a soft horizontal core with brushes rising off it.
 *
 * Reports how far up a brush the pixel sits in \`rise\`, so the caller can
 * colour the tips differently from the core.
 */
float auroraBand(
  float x,
  float depth,
  float baseDepth,
  float coreHeight,
  float reach,
  float xScale,
  float xSeed,
  float speed,
  float waveAmount,
  out float rise
) {
  // A real band drapes across the sky. A perfectly flat core reads as a laser
  // line, which is the strongest tell that this is not a photograph.
  float wave = (valueNoise(vec2(x * 1.6 + xSeed, uTime * 0.006 + xSeed)) - 0.5) * waveAmount;
  float base = baseDepth + wave;

  // Positive above the base line, i.e. in the direction the brushes rise.
  float along = base - depth;
  rise = clamp(along / reach, 0.0, 1.0);

  // A soft glow rather than a hairline, cutting off quickly below the base,
  // which is the band's bright lower edge.
  float core = exp(-pow(max(along, 0.0) / coreHeight, 2.0));
  core *= smoothstep(-coreHeight * 2.2, -coreHeight * 0.2, along);

  float fade =
    exp(-max(along, 0.0) / reach) * smoothstep(-coreHeight * 0.8, coreHeight * 0.6, along);

  return core * 0.7 + brushes(x, max(along, 0.0), xScale, xSeed, speed) * fade * 1.5;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  // 0 at the top edge, under the nav; 1 at the bottom of the band.
  float depth = 1.0 - uv.y;

  float riseA;
  float riseB;
  float riseC;

  // Three groups at different heights and strengths, so the sky is not one
  // even wash. The brightest sits lowest and reaches furthest.
  float bandA = auroraBand(uv.x, depth, 0.54, 0.10, 0.46, 4.5, 0.0, 0.007, 0.10, riseA);
  float bandB = auroraBand(uv.x, depth, 0.36, 0.075, 0.32, 6.5, 13.7, 0.005, 0.08, riseB);
  float bandC = auroraBand(uv.x, depth, 0.70, 0.06, 0.24, 9.0, 27.3, 0.009, 0.06, riseC);

  float a = bandA;
  float b = bandB * 0.6;
  float c = bandC * 0.4;
  float weight = a + b + c;

  // Offsetting each group along the ramp keeps one greener and another closer
  // to purple, rather than three copies of the same gradient.
  vec3 color = (auroraRamp(riseA * 0.85) * a +
    auroraRamp(riseB * 0.7 + 0.28) * b +
    auroraRamp(riseC * 0.6 + 0.45) * c) / max(weight, 0.0001);

  // Slow mask, so groups drift in and out rather than holding one strength.
  // Time is the second noise coordinate, so the pattern walks through the
  // field; x spans several cells or the mask collapses to a few lattice values.
  float broadMask = valueNoise(vec2(uv.x * 2.2, uTime * 0.012));
  float fineMask = valueNoise(vec2(uv.x * 4.6 + 19.0, uTime * 0.009 + 7.0));
  float mask = smoothstep(0.18, 0.86, broadMask * 0.6 + fineMask * 0.4 + 0.18);

  float intensity = clamp(weight * 1.5 * mask, 0.0, 1.0);

  // Nothing clings to either edge: no hard stripe butted against the nav, and
  // no seam where the canvas ends.
  intensity *= smoothstep(0.0, 0.1, depth);
  intensity *= smoothstep(1.0, 0.78, depth);

  gl_FragColor = vec4(color, intensity * uOpacity);
}
`
