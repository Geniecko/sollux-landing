import fragmentSource from "./shader.frag.glsl?raw";
import vertexSource from "./shader.vert.glsl?raw";
import { shaderParams } from "./params";

type GL = WebGL2RenderingContext | WebGLRenderingContext;

export type ShaderRenderer = {
  resize(cssWidth: number, cssHeight: number): void;
  draw(phase: number): void;
};

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function createRenderer(
  canvas: HTMLCanvasElement,
): ShaderRenderer | null {
  const options: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  };
  const gl: GL | null =
    canvas.getContext("webgl2", options) ?? canvas.getContext("webgl", options);
  if (!gl) return null;

  const { base, streaks, wave } = shaderParams;
  const program = link(
    gl,
    vertexSource,
    `#define STOP_COUNT ${base.stops.length}\n#define STREAK_COUNT ${streaks.length}\n${fragmentSource}`,
  );
  if (!program) return null;
  gl.useProgram(program);

  const position = gl.getAttribLocation(program, "aPosition");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform3fv(
    uniform("uStopColors"),
    base.stops.flatMap(({ color }) => rgb(color)),
  );
  gl.uniform1fv(
    uniform("uStopOffsets"),
    base.stops.map(({ at }) => at),
  );
  gl.uniform1f(uniform("uBaseAngle"), base.angle);
  gl.uniform3fv(
    uniform("uStreakColors"),
    streaks.flatMap(({ color }) => rgb(color)),
  );
  gl.uniform1fv(
    uniform("uStreakAlphas"),
    streaks.map(({ alpha }) => alpha),
  );
  gl.uniform1fv(
    uniform("uStreakAngles"),
    streaks.map(({ angle }) => angle),
  );
  gl.uniform1fv(
    uniform("uStreakCenters"),
    streaks.map(({ center }) => center),
  );
  gl.uniform2fv(
    uniform("uStreakWidths"),
    streaks.flatMap(({ width }) => [width.before, width.after]),
  );
  gl.uniform2fv(
    uniform("uStreakFades"),
    streaks.flatMap(({ fade }) => [fade.from, fade.to]),
  );
  gl.uniform1f(uniform("uWaveScale"), wave.scale);
  gl.uniform1f(uniform("uWaveOrbit"), wave.orbit);
  gl.uniform1f(uniform("uBaseSway"), wave.baseSway);
  gl.uniform1f(uniform("uStreakSway"), wave.streakSway);

  const resolutionLocation = uniform("uResolution");
  const phaseLocation = uniform("uPhase");

  return {
    resize(cssWidth, cssHeight) {
      const ratio = Math.min(devicePixelRatio, shaderParams.maxPixelRatio);
      canvas.width = Math.max(1, Math.round(cssWidth * ratio));
      canvas.height = Math.max(1, Math.round(cssHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
    },
    draw(phase) {
      gl.uniform1f(phaseLocation, phase);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

function link(gl: GL, vertex: string, fragment: string): WebGLProgram | null {
  const program = gl.createProgram();
  const vertexShader = compile(gl, gl.VERTEX_SHADER, vertex);
  const fragmentShader = compile(gl, gl.FRAGMENT_SHADER, fragment);
  if (!program || !vertexShader || !fragmentShader) return null;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.warn(gl.getProgramInfoLog(program));
  return null;
}

function compile(gl: GL, type: GLenum, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.warn(gl.getShaderInfoLog(shader));
  return null;
}
