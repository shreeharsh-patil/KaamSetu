/**
 * KaamSetu's own 3D hand tools, built from code: no downloads, no licences.
 * Used live in the landing hero, and rendered once to /public/tools/*.webp for
 * everywhere else (see /dev/tools and DESIGN.md).
 *
 * Every builder returns a group centred on the origin that fits a radius of ~1.6.
 */
import {
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Trade } from "./tool-art";

/* ---------- paint and metal ---------- */

const paint = (color: string, roughness = 0.34) =>
  new MeshPhysicalMaterial({ color, roughness, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.16 });

function materials() {
  return {
    enamel: paint("#0B5240"),
    green: paint("#12805F"),
    marigold: paint("#FFAE0A"),
    rani: paint("#DB1F5B"),
    sky: paint("#A9D6E5"),
    ivory: paint("#F7F3E8", 0.42),
    white: paint("#FFFFFF", 0.4),
    chrome: new MeshPhysicalMaterial({ color: "#E9EFEF", roughness: 0.13, metalness: 1 }),
    steel: new MeshPhysicalMaterial({ color: "#B9C4C4", roughness: 0.34, metalness: 1 }),
    brass: new MeshPhysicalMaterial({ color: "#E2AE4A", roughness: 0.22, metalness: 1 }),
    wood: new MeshPhysicalMaterial({ color: "#D08F4C", roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    rubber: new MeshPhysicalMaterial({ color: "#17231F", roughness: 0.62, clearcoat: 0.15 }),
    dark: new MeshPhysicalMaterial({ color: "#0A1F19", roughness: 0.3, clearcoat: 0.8 }),
    glass: new MeshPhysicalMaterial({ color: "#1E5A6B", roughness: 0.06, metalness: 0.1, clearcoat: 1 }),
    water: new MeshPhysicalMaterial({ color: "#48B4D8", roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0 }),
    nap: new MeshPhysicalMaterial({ color: "#FFAE0A", roughness: 0.92, sheen: 1, sheenRoughness: 0.6 }),
  };
}
type Paints = ReturnType<typeof materials>;

/* ---------- small helpers ---------- */

type V3 = [number, number, number];

function add(parent: Group, geometry: BufferGeometry, material: Material, position: V3 = [0, 0, 0], rotation: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const box = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2, h / 2, d / 2));
const rod = (r: number, h: number, r2 = r) => new CylinderGeometry(r, r2, h, 48);
const ring = (r: number, t: number) => new TorusGeometry(r, t, 20, 72);
const tube = (points: V3[], r: number, tension = 0.5) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "catmullrom", tension), 90, r, 24);
const lathe = (points: Array<[number, number]>) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 64);
const slab = (shape: Shape, depth: number, bevel = 0.05) => {
  const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return g;
};
const H = Math.PI / 2;

/* ---------- the tools ---------- */

function tap(m: Paints) {
  const g = new Group();
  add(g, rod(0.52, 0.14), m.chrome, [-1.18, 0.25, 0], [0, 0, H]);
  add(g, rod(0.3, 0.2), m.brass, [-1.04, 0.25, 0], [0, 0, H]);
  add(g, tube([[-1.1, 0.25, 0], [-0.3, 0.25, 0], [0.45, 0.28, 0], [0.95, 0.12, 0], [1.08, -0.35, 0], [1.08, -0.6, 0]], 0.235), m.chrome);
  add(g, rod(0.3, 0.16), m.chrome, [1.08, -0.62, 0]);
  add(g, rod(0.2, 0.05), m.dark, [1.08, -0.71, 0]);
  add(g, new SphereGeometry(0.42, 48, 32), m.chrome, [-0.1, 0.3, 0], [0, 0, 0], [1, 0.95, 1]);
  add(g, rod(0.27, 0.3), m.brass, [-0.1, 0.72, 0]);
  add(g, rod(0.13, 0.4), m.chrome, [-0.1, 1, 0]);
  add(g, new CapsuleGeometry(0.15, 1.05, 12, 32), m.rani, [-0.1, 1.22, 0], [0, 0, H]);
  add(g, new CapsuleGeometry(0.15, 1.05, 12, 32), m.rani, [-0.1, 1.22, 0], [H, 0, 0]);
  add(g, rod(0.2, 0.12), m.chrome, [-0.1, 1.4, 0]);
  add(g, lathe([[0, 0.34], [0.03, 0.25], [0.09, 0.1], [0.16, -0.06], [0.175, -0.16], [0.14, -0.27], [0.07, -0.33], [0, -0.345]]), m.water, [1.08, -1.2, 0]);
  return g;
}

function switchboard(m: Paints) {
  const g = new Group();
  add(g, box(2.5, 2.1, 0.24, 0.2), m.ivory);
  add(g, box(2.24, 1.84, 0.1, 0.14), m.white, [0, 0, 0.12]);
  // two rocker switches, one on
  for (const [x, on] of [[-0.72, true], [-0.04, false]] as const) {
    add(g, box(0.56, 1.2, 0.12, 0.08), m.ivory, [x, 0.08, 0.18]);
    add(g, box(0.42, 0.98, 0.2, 0.07), on ? m.marigold : m.white, [x, 0.08, 0.25], [on ? 0.2 : -0.2, 0, 0]);
  }
  // round three-pin socket
  add(g, rod(0.42, 0.1), m.ivory, [0.72, 0.1, 0.19], [H, 0, 0]);
  add(g, rod(0.075, 0.1), m.dark, [0.72, 0.29, 0.21], [H, 0, 0]);
  add(g, rod(0.055, 0.1), m.dark, [0.56, 0, 0.21], [H, 0, 0]);
  add(g, rod(0.055, 0.1), m.dark, [0.88, 0, 0.21], [H, 0, 0]);
  for (const x of [-1.02, 1.02]) add(g, rod(0.07, 0.06), m.brass, [x, -0.76, 0.18], [H, 0, 0]);
  // wires leaving underneath
  add(g, tube([[-0.4, -0.95, 0], [-0.45, -1.3, 0.1], [-0.15, -1.55, 0.15], [0.25, -1.45, 0.1], [0.5, -1.65, 0]], 0.065), m.rani);
  add(g, tube([[-0.2, -0.95, 0], [-0.2, -1.2, 0.12], [0.1, -1.32, 0.2], [0.5, -1.22, 0.15], [0.85, -1.45, 0.1]], 0.065), m.green);
  return g;
}

function hammer(m: Paints) {
  const g = new Group();
  const handle = lathe([[0, -1.55], [0.2, -1.53], [0.235, -1.4], [0.2, -1.1], [0.17, -0.6], [0.145, 0], [0.13, 0.5], [0.135, 0.98], [0, 1]]);
  add(g, handle, m.wood, [0, 0, 0], [0, 0, 0], [1, 1, 1.25]);
  add(g, lathe([[0, -1.57], [0.215, -1.55], [0.252, -1.4], [0.226, -1.14], [0.2, -1.12]]), m.rani, [0, 0, 0], [0, 0, 0], [1, 1, 1.25]);
  const claw = new Shape();
  claw.moveTo(-0.3, 1.2);
  claw.lineTo(0.34, 1.2);
  claw.quadraticCurveTo(0.95, 1.2, 1.32, 0.52);
  claw.quadraticCurveTo(0.9, 0.84, 0.36, 0.78);
  claw.lineTo(-0.3, 0.74);
  claw.closePath();
  add(g, slab(claw, 0.13), m.steel, [0, 0, 0.15], [0, -0.05, 0]);
  add(g, slab(claw, 0.13), m.steel, [0, 0, -0.15], [0, 0.05, 0]);
  add(g, box(0.56, 0.6, 0.5, 0.12), m.steel, [-0.02, 0.97, 0]);
  add(g, rod(0.2, 0.36), m.steel, [-0.42, 0.97, 0], [0, 0, H]);
  add(g, rod(0.33, 0.34, 0.3), m.chrome, [-0.72, 0.97, 0], [0, 0, H]);
  return g;
}

function roller(m: Paints) {
  const g = new Group();
  add(g, rod(0.43, 1.9), m.nap, [0, 1, 0], [0, 0, H]);
  for (const x of [-0.97, 0.97]) add(g, rod(0.3, 0.08), m.ivory, [x, 1, 0], [0, 0, H]);
  add(g, tube([[0.95, 1, 0], [1.3, 1, 0], [1.38, 0.72, 0], [1.36, 0.36, 0], [1.1, 0.2, 0], [0.3, 0.16, 0], [0.02, 0.04, 0], [0, -0.35, 0]], 0.065, 0.35), m.chrome);
  add(g, lathe([[0, -0.28], [0.13, -0.28], [0.16, -0.4], [0.2, -0.62], [0.17, -0.9], [0.2, -1.2], [0.235, -1.45], [0.2, -1.62], [0, -1.66]]), m.enamel);
  // wet paint running off the sleeve
  add(g, new CapsuleGeometry(0.085, 0.3, 10, 24), m.marigold, [-0.55, 0.45, 0.22]);
  add(g, new CapsuleGeometry(0.06, 0.14, 10, 24), m.marigold, [-0.28, 0.53, 0.25]);
  return g;
}

function airConditioner(m: Paints) {
  const g = new Group();
  add(g, box(2.7, 1.9, 0.95, 0.16), m.ivory);
  add(g, ring(0.74, 0.06), m.enamel, [-0.42, 0, 0.5]);
  add(g, rod(0.72, 0.04), m.dark, [-0.42, 0, 0.47], [H, 0, 0]);
  for (let i = 0; i < 5; i++) {
    const blade = new Group();
    const s = new Shape();
    s.moveTo(0.1, -0.05);
    s.quadraticCurveTo(0.4, -0.26, 0.64, -0.1);
    s.quadraticCurveTo(0.66, 0.14, 0.52, 0.28);
    s.quadraticCurveTo(0.3, 0.16, 0.1, 0.08);
    add(blade, slab(s, 0.02, 0.015), m.marigold, [0, 0, 0], [0.18, 0, 0]);
    blade.position.set(-0.42, 0, 0.53);
    blade.rotation.z = (i / 5) * Math.PI * 2;
    g.add(blade);
  }
  for (const r of [0.28, 0.44, 0.6]) add(g, ring(r, 0.016), m.chrome, [-0.42, 0, 0.62]);
  for (let i = 0; i < 4; i++) add(g, rod(0.016, 1.46), m.chrome, [-0.42, 0, 0.62], [0, 0, (i / 4) * Math.PI]);
  add(g, rod(0.15, 0.1), m.enamel, [-0.42, 0, 0.62], [H, 0, 0]);
  for (let i = 0; i < 6; i++) add(g, box(0.52, 0.07, 0.06, 0.03), m.sky, [0.88, 0.5 - i * 0.18, 0.49]);
  add(g, box(0.3, 0.16, 0.05, 0.05), m.rani, [0.98, -0.66, 0.49]);
  for (const x of [-0.95, 0.95]) add(g, box(0.34, 0.18, 1.05, 0.06), m.rubber, [x, -1.02, 0]);
  return g;
}

function washingMachine(m: Paints) {
  const g = new Group();
  add(g, box(2.1, 2.5, 1.7, 0.18), m.white);
  add(g, box(1.94, 0.48, 0.1, 0.05), m.enamel, [0, 0.93, 0.84]);
  add(g, rod(0.17, 0.16), m.marigold, [0.64, 0.93, 0.93], [H, 0, 0]);
  add(g, box(0.035, 0.15, 0.05, 0.015), m.dark, [0.64, 0.99, 1.01]);
  add(g, box(0.56, 0.2, 0.06, 0.04), m.sky, [-0.56, 0.93, 0.89]);
  for (const x of [-0.08, 0.14]) add(g, rod(0.055, 0.06), m.ivory, [x, 0.93, 0.9], [H, 0, 0]);
  add(g, ring(0.68, 0.12), m.chrome, [0, -0.22, 0.88]);
  add(g, new SphereGeometry(0.62, 48, 32), m.glass, [0, -0.22, 0.8], [0, 0, 0], [1, 1, 0.34]);
  // laundry pressed against the glass
  add(g, new SphereGeometry(0.3, 32, 24), m.rani, [-0.16, -0.42, 0.92], [0, 0, 0.4], [1.15, 0.62, 0.34]);
  add(g, new SphereGeometry(0.24, 32, 24), m.marigold, [0.2, -0.38, 0.93], [0, 0, -0.4], [1.1, 0.7, 0.32]);
  add(g, box(0.1, 0.36, 0.14, 0.05), m.chrome, [0.77, -0.22, 0.98]);
  for (const x of [-0.75, 0.75]) add(g, rod(0.13, 0.14), m.rubber, [x, -1.3, 0.5]);
  return g;
}

function weldingMask(m: Paints) {
  const g = new Group();
  // A smooth shell: each row is as wide as the mask is at that height, bowed around a face.
  const halfWidth = (y: number) =>
    y > 0.9 ? 0.98 * Math.sqrt(Math.max(0, 1 - ((y - 0.9) / 0.66) ** 2)) : y > -0.3 ? 0.98 : 0.98 * Math.sqrt(Math.max(0, 1 - ((-0.3 - y) / 1.26) ** 2.4));
  const point = (u: number, v: number) => {
    const y = 1.56 - v * 3.12;
    const x = Math.sin(u * H) * halfWidth(y);
    return new Vector3(x, y, 0.62 - 0.66 * x * x - 0.13 * y * y);
  };
  const COLS = 48;
  const ROWS = 64;
  const shell = new PlaneGeometry(1, 1, COLS, ROWS);
  const pos = shell.attributes.position!;
  for (let r = 0; r <= ROWS; r++)
    for (let c = 0; c <= COLS; c++) {
      const p = point((c / COLS) * 2 - 1, r / ROWS);
      pos.setXYZ(r * (COLS + 1) + c, p.x, p.y, p.z);
    }
  shell.computeVertexNormals();
  const shellPaint = m.rani.clone();
  shellPaint.side = DoubleSide;
  add(g, shell, shellPaint);
  const rim: Vector3[] = [];
  for (let i = 0; i < 40; i++) rim.push(point(-1, i / 40));
  for (let i = 0; i < 40; i++) rim.push(point(1, 1 - i / 40));
  add(g, new TubeGeometry(new CatmullRomCurve3(rim, true), 240, 0.055, 14, true), m.rani);
  add(g, box(1.42, 0.78, 0.16, 0.07), m.dark, [0, 0.48, 0.64]);
  add(g, box(1.14, 0.5, 0.08, 0.04), m.glass, [0, 0.48, 0.72]);
  for (const x of [-1, 1]) {
    add(g, rod(0.21, 0.16), m.marigold, [x * 0.99, 0.55, 0], [0, 0, H]);
  }
  add(g, new TorusGeometry(0.98, 0.07, 16, 64, Math.PI), m.rubber, [0, 0.55, 0], [-H + 0.25, 0, 0]);
  for (let i = 0; i < 3; i++) add(g, box(0.5 - i * 0.1, 0.055, 0.1, 0.025), m.dark, [0, -0.5 - i * 0.18, 0.6 - i * 0.045]);
  return g;
}

function sprayBottle(m: Paints) {
  const g = new Group();
  add(g, lathe([[0, -1.55], [0.58, -1.55], [0.66, -1.47], [0.66, -0.55], [0.6, -0.25], [0.4, 0.05], [0.25, 0.25], [0.23, 0.45], [0, 0.45]]), m.sky);
  add(g, lathe([[0.672, -1.25], [0.672, -0.66]]), m.enamel);
  add(g, rod(0.3, 0.26), m.marigold, [0, 0.52, 0]);
  const head = new Shape();
  head.moveTo(-0.32, 0.66);
  head.lineTo(0.2, 0.66);
  head.lineTo(0.3, 0.92);
  head.lineTo(0.92, 1.02);
  head.lineTo(0.92, 1.3);
  head.quadraticCurveTo(0.2, 1.42, -0.5, 1.22);
  head.quadraticCurveTo(-0.66, 1.1, -0.56, 0.96);
  head.closePath();
  add(g, slab(head, 0.3, 0.07), m.marigold);
  add(g, rod(0.13, 0.2), m.rani, [1.05, 1.16, 0], [0, 0, H]);
  add(g, tube([[0.42, 0.98, 0], [0.52, 0.8, 0], [0.46, 0.55, 0], [0.56, 0.3, 0]], 0.085), m.rani);
  for (const [x, y, r] of [[1.38, 1.24, 0.07], [1.5, 1.04, 0.05], [1.6, 1.34, 0.045]] as const)
    add(g, new SphereGeometry(r, 24, 16), m.water, [x, y, 0]);
  return g;
}

function wheel(m: Paints) {
  const g = new Group();
  add(g, ring(1.18, 0.34), m.rubber);
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    for (const z of [-0.13, 0.13]) add(g, box(0.06, 0.15, 0.17, 0.02), m.rubber, [Math.cos(a) * 1.49, Math.sin(a) * 1.49, z], [0, 0, a + (z > 0 ? 0.35 : -0.35)]);
  }
  add(g, ring(0.87, 0.09), m.marigold);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    for (const o of [-0.13, 0.13]) add(g, box(0.72, 0.1, 0.16, 0.04), m.marigold, [Math.cos(a + o) * 0.5, Math.sin(a + o) * 0.5, 0], [0, 0, a]);
  }
  add(g, rod(0.27, 0.42), m.enamel, [0, 0, 0], [H, 0, 0]);
  add(g, rod(0.13, 0.52), m.chrome, [0, 0, 0], [H, 0, 0]);
  add(g, ring(0.5, 0.045), m.chrome, [0, 0, 0.2], [0, 0, 0], [1, 1, 0.5]);
  add(g, box(0.36, 0.26, 0.24, 0.06), m.rani, [0.38, 0.38, 0.24], [0, 0, -0.78]);
  return g;
}

function toolbox(m: Paints) {
  const g = new Group();
  add(g, box(2.9, 1.15, 1.25, 0.1), m.enamel, [0, -0.62, 0]);
  add(g, box(2.98, 0.16, 1.33, 0.06), m.green, [0, -0.04, 0]);
  for (const x of [-0.85, 0.85]) {
    add(g, box(0.32, 0.44, 0.08, 0.04), m.chrome, [x, -0.14, 0.67]);
    add(g, box(0.2, 0.14, 0.1, 0.03), m.brass, [x, -0.27, 0.71]);
  }
  add(g, box(0.9, 0.34, 0.04, 0.04), m.marigold, [0, -0.66, 0.635]);
  for (const x of [-1.18, 1.18]) add(g, box(0.13, 0.95, 0.3, 0.05), m.green, [x, 0.4, 0]);
  add(g, rod(0.115, 2.5), m.marigold, [0, 0.82, 0], [0, 0, H]);
  // what is sticking out of the tray
  const spanner = openSpanner(m);
  spanner.scale.setScalar(0.56);
  spanner.position.set(-0.55, 0.55, -0.22);
  spanner.rotation.set(0.06, 0.3, 0.32);
  g.add(spanner);
  add(g, rod(0.05, 1), m.chrome, [0.25, 0.3, 0.2], [0.1, 0, -0.12]);
  add(g, lathe([[0, 0.56], [0.13, 0.54], [0.17, 0.4], [0.13, 0.22], [0.165, 0], [0.12, -0.1], [0, -0.1]]), m.rani, [0.32, 0.8, 0.25], [0.1, 0, -0.12]);
  add(g, rod(0.05, 1), m.chrome, [0.72, 0.2, -0.1], [-0.05, 0, -0.3]);
  add(g, lathe([[0, 0.5], [0.12, 0.48], [0.155, 0.36], [0.12, 0.2], [0.15, 0], [0.11, -0.08], [0, -0.08]]), m.sky, [0.86, 0.66, -0.12], [-0.05, 0, -0.3]);
  g.position.y = -0.1;
  const wrap = new Group();
  wrap.add(g);
  return wrap;
}

/** The spanner in the logo. */
export function openSpanner(m: Paints = materials()) {
  const g = new Group();
  const jaw = (s: Shape | null, y: number, up: 1 | -1, r: number) => {
    const shape = s ?? new Shape();
    const gap = r * 0.44;
    const start = Math.acos(gap / r);
    shape.absarc(0, 0, r, start, Math.PI - start, true);
    shape.lineTo(-gap, r * 0.1);
    shape.quadraticCurveTo(-gap, -r * 0.3, 0, -r * 0.34);
    shape.quadraticCurveTo(gap, -r * 0.3, gap, r * 0.1);
    shape.closePath();
    add(g, slab(shape, 0.16, 0.06), m.chrome, [0, y, 0], [0, 0, up === 1 ? -0.26 : Math.PI - 0.26]);
  };
  jaw(null, 1.12, 1, 0.5);
  jaw(null, -1.12, -1, 0.42);
  add(g, box(0.34, 1.75, 0.2, 0.09), m.chrome, [0, 0, 0]);
  add(g, box(0.16, 1.15, 0.26, 0.05), m.steel, [0, 0, 0]);
  return g;
}

const BUILDERS: Record<Trade, (m: Paints) => Group> = {
  plumbing: tap,
  electrician: switchboard,
  carpentry: hammer,
  painting: roller,
  "ac-repair": airConditioner,
  "appliance-repair": washingMachine,
  welding: weldingMask,
  "home-cleaning": sprayBottle,
  "motorbike-repair": wheel,
  "general-handyman": toolbox,
};

/** The three-quarter angle each tool looks best from. */
export const TOOL_POSE: Record<Trade, V3> = {
  plumbing: [0.22, -0.42, 0.04],
  electrician: [0.18, -0.5, 0.06],
  carpentry: [0.15, -0.55, -0.5],
  painting: [0.2, -0.5, -0.24],
  "ac-repair": [0.28, -0.52, 0.03],
  "appliance-repair": [0.3, -0.55, 0.02],
  welding: [0.06, -0.55, 0.05],
  "home-cleaning": [0.15, -0.4, -0.12],
  "motorbike-repair": [0.12, -0.72, 0.1],
  "general-handyman": [0.34, -0.5, 0.02],
};

export function buildTool(trade: Trade): Group {
  return BUILDERS[trade](materials());
}

export function disposeTool(group: Group) {
  group.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((mat: Material) => mat.dispose());
    }
  });
}

