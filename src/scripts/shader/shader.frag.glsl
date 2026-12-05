#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

// STOP_COUNT is defined by the renderer from params.ts.

uniform vec2 uResolution;
uniform float uPhase;

uniform vec3 uStopColors[STOP_COUNT];
uniform float uStopOffsets[STOP_COUNT];
uniform float uBaseAngle;

uniform float uStreakAngle;
uniform vec3 uLightColor;
uniform float uLightAlpha;
uniform vec3 uLightBand;
uniform vec2 uLightMask;
uniform vec3 uShadowColor;
uniform float uShadowAlpha;
uniform vec3 uShadowBand;

uniform float uWaveScale;
uniform float uWaveOrbit;
uniform float uBaseSway;
uniform float uStreakSway;

// Hash without Sine, Dave Hoskins (MIT).
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Sampling along a circle in noise space makes the motion repeat seamlessly once per cycle.
float wave(vec2 p, vec2 seed) {
  vec2 orbit = uWaveOrbit * vec2(cos(uPhase), sin(uPhase));
  float slow = noise(p + seed + orbit);
  float fine = noise(p * 2.0 + seed.yx - orbit);
  return (slow * 0.75 + fine * 0.25) * 2.0 - 1.0;
}

// Position along a CSS linear-gradient line at `angle` (degrees), with y pointing down.
float gradientPosition(vec2 px, float angle) {
  float a = radians(angle);
  vec2 direction = vec2(sin(a), -cos(a));
  float lineLength = abs(uResolution.x * direction.x) + abs(uResolution.y * direction.y);
  return dot(px - 0.5 * uResolution, direction) / lineLength + 0.5;
}

vec3 ramp(float t) {
  vec3 color = uStopColors[0];
  for (int i = 1; i < STOP_COUNT; i++) {
    float span = max(uStopOffsets[i] - uStopOffsets[i - 1], 1e-4);
    color = mix(color, uStopColors[i], clamp((t - uStopOffsets[i - 1]) / span, 0.0, 1.0));
  }
  return color;
}

float band(float t, vec3 b) {
  return smoothstep(b.x, b.y, t) * (1.0 - smoothstep(b.y, b.z, t));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 p = px / uResolution.y * uWaveScale;

  float base = gradientPosition(px, uBaseAngle) + uBaseSway * wave(p, vec2(0.0));
  vec3 color = ramp(base);

  float streak = gradientPosition(px, uStreakAngle);
  float light = band(streak + uStreakSway * wave(p, vec2(17.3, 4.1)), uLightBand);
  float mask = clamp((px.y / uResolution.y - uLightMask.x) / (uLightMask.y - uLightMask.x), 0.0, 1.0);
  color = mix(color, uLightColor, uLightAlpha * light * mask);

  float shadow = band(streak + uStreakSway * wave(p, vec2(-9.7, 31.2)), uShadowBand);
  color = mix(color, uShadowColor, uShadowAlpha * shadow);

  // Dither against banding in the dark tones.
  color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

  gl_FragColor = vec4(color, 1.0);
}
