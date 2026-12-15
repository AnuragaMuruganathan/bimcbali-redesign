/**
 * Draws the body in public/body.bin: 128 real cross-sections, as many as BIMC's CT scanner takes.
 * Plain WebGL2 and one draw call, so no 3D library is downloaded.
 */
export type Pose = {
  /** Where the focus point sits on the stage, 0 to 1 */ x: number; y: number;
  /** Body height as a multiple of the stage height */ size: number;
  /** Point on the body in focus: 0 feet, 1 crown */ at: number;
  yaw: number;
  /** How far the slices open around the focus */ open: number;
};
/** Cap, lit side, shaded side */
export type Inks = [number[], number[], number[]];

const SLICES = 128;
const PITCH = 0.27;

const VERT = `#version 300 es
in vec3 p; in vec3 n; in vec2 s;
uniform vec2 res, mid; uniform float size, at, yaw, open, twist, intro; uniform vec4 pick; uniform vec2 near;
out vec3 vN; out float vRed;
void main() {
  float f = s.x / 128.0;
  float t = clamp(intro * 2.3 - (1.0 - f) * 1.3, 0.0, 1.0);
  t = 1.0 - pow(1.0 - t, 4.0);
  float side = mod(s.x, 2.0) * 2.0 - 1.0;
  float d = f - at;
  float y = f + p.y * 0.62 / 128.0 + open * d / (0.045 + abs(d));
  float a = yaw + twist * d + (1.0 - t) * side * 1.2;
  float c = cos(a), q = sin(a);
  vec3 v = vec3(p.x * c + p.z * q, y - at, -p.x * q + p.z * c);
  float limb = max(s.y, step(f, 0.47));
  float hit = pick.x > 1.5 ? limb : step(pick.x, f) * step(f, pick.y) * (1.0 - s.y);
  float g = f - near.x;
  v.x += hit * pick.z * 0.02 + near.y * 0.024 * exp(-g * g * 900.0) + (1.0 - t) * side * 1.1;
  vN = vec3(n.x * c + n.z * q, n.y, -n.x * q + n.z * c);
  vRed = hit * pick.z;
  vec2 o = mid + vec2(v.x, v.y * ${Math.cos(PITCH)} - v.z * ${Math.sin(PITCH)}) * size;
  gl_Position = vec4(o / res * 2.0 - 1.0, -(v.z * ${Math.cos(PITCH)} + v.y * ${Math.sin(PITCH)}) * 0.6, 1.0);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 vN; in float vRed;
uniform vec3 above[3], below[3]; uniform float edge, dpr;
out vec4 o;
vec3 tone(vec3 cap, vec3 lit, vec3 dim) {
  float l = clamp(dot(normalize(vN + vec3(0.0001)), normalize(vec3(-0.55, 0.0, 0.84))) * 0.62 + 0.38, 0.0, 1.0);
  return vN.y > 0.5 ? cap : mix(dim, lit, l);
}
void main() {
  vec3 c = gl_FragCoord.y > edge ? tone(above[0], above[1], above[2]) : tone(below[0], below[1], below[2]);
  vec3 r = tone(vec3(1.0, 0.36, 0.38), vec3(0.816, 0.125, 0.165), vec3(0.52, 0.05, 0.09));
  float scan = 1.0 - smoothstep(5.0, 9.0, abs(gl_FragCoord.y - edge) / dpr);
  o = vec4(mix(c, r, clamp(vRed + scan, 0.0, 1.0)), 1.0);
}`;

/** Ear clipping; the loops are short and simple. */
function caps(q: number[][]) {
  const id = q.map((_, i) => i), out: number[] = [];
  const turn = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = 4000;
  while (id.length > 3 && guard-- > 0) {
    let cut = -1;
    for (let i = 0; i < id.length && cut < 0; i++) {
      const [a, b, c] = [id[(i + id.length - 1) % id.length], id[i], id[(i + 1) % id.length]];
      if (turn(q[a], q[b], q[c]) <= 0) continue;
      if (!id.some((k) => k !== a && k !== b && k !== c && turn(q[a], q[b], q[k]) >= 0 && turn(q[b], q[c], q[k]) >= 0 && turn(q[c], q[a], q[k]) >= 0)) cut = i;
    }
    if (cut < 0) cut = 0;
    out.push(id[(cut + id.length - 1) % id.length], id[cut], id[(cut + 1) % id.length]);
    id.splice(cut, 1);
  }
  return out.concat(id.length === 3 ? id : []);
}

function build(bin: ArrayBuffer) {
  const d = new DataView(bin), v: number[] = [];
  const half = new Float32Array(SLICES);
  let o = 2;
  for (let n = d.getUint16(0, true); n > 0; n--) {
    const s = d.getUint8(o), arm = d.getUint8(o + 1), c = d.getUint16(o + 2, true);
    o += 4;
    const q: number[][] = [];
    for (let i = 0; i < c; i++, o += 4) {
      q.push([d.getInt16(o, true) / 10000, d.getInt16(o + 2, true) / 10000]);
      half[s] = Math.max(half[s], Math.abs(q[i][0]));
    }
    const put = (i: number, top: number, nx: number, ny: number, nz: number) => v.push(q[i][0], top, q[i][1], nx, ny, nz, s, arm);
    // Smooth normals around the outline
    const N = q.map((_, i) => {
      const a = q[(i + c - 1) % c], b = q[(i + 1) % c], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    });
    for (let i = 0; i < c; i++) {
      const j = (i + 1) % c;
      for (const [k, t] of [[i, 0], [j, 0], [j, 1], [i, 0], [j, 1], [i, 1]]) put(k, t, N[k][0], 0, N[k][1]);
    }
    for (const k of caps(q)) put(k, 1, 0, 1, 0);
  }
  return { data: new Float32Array(v), half };
}

export type Body = {
  draw: (f: { pose: Pose; twist: number; intro: number; pick: [number, number, number]; near: [number, number]; edge: number; above: Inks; below: Inks }) => void;
  resize: () => void;
  /** Height on the body under a point of the stage, or null beside it */
  hit: (px: number, py: number, pose: Pose) => { y: number; x: number } | null;
  free: () => void;
};

export async function createBody(canvas: HTMLCanvasElement): Promise<Body | null> {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const { data, half } = build(await (await fetch("/body.bin")).arrayBuffer());
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [name, size, at] of [["p", 3, 0], ["n", 3, 12], ["s", 2, 24]] as const) {
    const l = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, 32, at);
  }
  gl.enable(gl.DEPTH_TEST);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const U = { res: u("res"), mid: u("mid"), size: u("size"), at: u("at"), yaw: u("yaw"), open: u("open"), twist: u("twist"), intro: u("intro"), pick: u("pick"), near: u("near"), above: u("above"), below: u("below"), edge: u("edge"), dpr: u("dpr") };
  let w = 1, h = 1, dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  };
  resize();

  return {
    resize,
    draw({ pose, twist, intro, pick, near, edge, above, below }) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(U.res, w, h);
      gl.uniform2f(U.mid, pose.x * w, (1 - pose.y) * h);
      gl.uniform1f(U.size, pose.size * h);
      gl.uniform1f(U.at, pose.at);
      gl.uniform1f(U.yaw, pose.yaw);
      gl.uniform1f(U.open, pose.open);
      gl.uniform1f(U.twist, twist);
      gl.uniform1f(U.intro, intro);
      gl.uniform4f(U.pick, pick[0], pick[1], pick[2], 0);
      gl.uniform2f(U.near, near[0], near[1]);
      gl.uniform1f(U.edge, (h - edge) * dpr);
      gl.uniform1f(U.dpr, dpr);
      gl.uniform3fv(U.above, above.flat());
      gl.uniform3fv(U.below, below.flat());
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 8);
    },
    hit(px, py, pose) {
      const s = pose.size * h;
      const y = pose.at + (pose.y * h - py) / (s * Math.cos(PITCH));
      const x = (px - pose.x * w) / s;
      const i = Math.round(y * SLICES);
      if (i < -3 || i > SLICES + 2) return null;
      return Math.abs(x) < half[Math.min(SLICES - 1, Math.max(0, i))] + 0.03 ? { x, y } : null;
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
