#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

// STOP_COUNT and STREAK_COUNT are defined by the renderer from params.ts.

uniform vec2 uResolution;
uniform float uPhase;

uniform vec3 uStopColors[STOP_COUNT];
uniform float uStopOffsets[STOP_COUNT];
uniform float uBaseAngle;

uniform vec3 uStreakColors[STREAK_COUNT];
uniform float uStreakAlphas[STREAK_COUNT];
uniform float uStreakAngles[STREAK_COUNT];
uniform float uStreakCenters[STREAK_COUNT];
uniform vec2 uStreakWidths[STREAK_COUNT];
uniform vec2 uStreakFades[STREAK_COUNT];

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
float wave(vec2 p, vec2 seed, float phase) {
  vec2 orbit = uWaveOrbit * vec2(cos(phase), sin(phase));
  float slow = noise(p + seed + orbit);
  float fine = noise(p * 2.0 + seed.yx - orbit);
  return slow * 0.75 + fine * 0.25;
}

// Zero at phase 0, so the frame at rest is the design.
float sway(vec2 p, vec2 seed) {
  return wave(p, seed, uPhase) - wave(p, seed, 0.0);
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

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 p = px / uResolution.y * uWaveScale;
  float v = px.y / uResolution.y;

  vec3 color = ramp(gradientPosition(px, uBaseAngle) + uBaseSway * sway(p, vec2(0.0)));

  float streakShift = uStreakSway * sway(p, vec2(17.3, 4.1));
  for (int i = 0; i < STREAK_COUNT; i++) {
    float t = gradientPosition(px, uStreakAngles[i]) + streakShift - uStreakCenters[i];
    float width = t < 0.0 ? uStreakWidths[i].x : uStreakWidths[i].y;
    float band = exp(-(t * t) / (width * width));
    float fade = smoothstep(uStreakFades[i].x, uStreakFades[i].y, v);
    color = mix(color, uStreakColors[i], uStreakAlphas[i] * band * fade);
  }

  // Dither against banding in the dark tones.
  color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

  gl_FragColor = vec4(color, 1.0);
}
