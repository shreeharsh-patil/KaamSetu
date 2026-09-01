/**
 * "Setu" means bridge. A small Goan river town, told by scroll position:
 * a house asks for help, workers across the river hear about it, one says yes,
 * rides over the bridge, and the job gets done.
 */
import {
  BoxGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Path,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type PerspectiveCamera,
  type Scene,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];

const matte = (color: string, roughness = 0.7) =>
  new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.55 });

function mesh(parent: Group, geometry: BufferGeometry, material: Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) {
  const m = new Mesh(geometry, material);
  m.position.set(...p);
  m.rotation.set(...r);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Overshoots a little: for things that pop into place. */
const pop = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a));
  return t === 0 ? 0 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
};

const H = Math.PI / 2;

export function buildBridgeScene(scene: Scene, camera: PerspectiveCamera) {
  const m = {
    land: matte("#1A8A6B"),
    bank: matte("#0E6650"),
    road: matte("#F3E7C9"),
    water: new MeshPhysicalMaterial({ color: "#7CC4DA", roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.7 }),
    stone: matte("#FFF6E0", 0.6),
    marigold: matte("#FFB619", 0.4),
    rani: matte("#D9265F", 0.4),
    white: matte("#FFFFFF", 0.6),
    sky: matte("#BFE3EF", 0.5),
    roof: matte("#C4472B", 0.75),
    ink: matte("#0C241D", 0.5),
    trunk: matte("#8C6239"),
    leaf: matte("#2FB07F", 0.6),
    leafDark: matte("#14805F", 0.6),
    glow: new MeshPhysicalMaterial({ color: "#3A4A44", emissive: "#FFC94A", emissiveIntensity: 0, roughness: 0.5 }),
  };
  const world = new Group();
  scene.add(world);

  /* ground: two banks and the river between them */
  const river = mesh(world, new PlaneGeometry(90, 90), m.water, [0, -0.62, 0], [-H, 0, 0]);
  river.castShadow = false;
  for (const side of [-1, 1]) {
    mesh(world, new RoundedBoxGeometry(15, 1, 24, 5, 0.3), m.bank, [side * 10.1, -0.62, 0]);
    mesh(world, new RoundedBoxGeometry(15.3, 0.3, 24.3, 5, 0.14), m.land, [side * 10.1, -0.13, 0]);
    mesh(world, new BoxGeometry(14.7, 0.05, 1.5), m.road, [side * 9.9, 0.03, 1.2]).castShadow = false;
  }

  /* the bridge: three arches, with a humped deck */
  const SPAN = 3.1;
  const deckY = (x: number) => (Math.abs(x) < SPAN ? 0.06 + 0.85 * Math.pow(Math.cos((x / SPAN) * H), 1.15) : 0.06);
  const wall = new Shape();
  wall.moveTo(-SPAN - 0.1, -0.9);
  for (let i = 0; i <= 40; i++) {
    const x = -SPAN + (i / 40) * SPAN * 2;
    wall.lineTo(x, deckY(x));
  }
  wall.lineTo(SPAN + 0.1, -0.9);
  wall.closePath();
  for (const [cx, r, h] of [[-1.72, 0.5, 0], [0, 0.72, 0.1], [1.72, 0.5, 0]] as const) {
    const arch = new Path();
    arch.moveTo(cx - r, -0.95);
    arch.lineTo(cx - r, -0.35 + h);
    arch.absarc(cx, -0.35 + h, r, Math.PI, 0, true);
    arch.lineTo(cx + r, -0.95);
    arch.closePath();
    wall.holes.push(arch);
  }
  const body = new ExtrudeGeometry(wall, { depth: 1.7, bevelEnabled: false, curveSegments: 32 });
  mesh(world, body, m.stone, [0, 0, 0.35]);
  for (const z of [0.33, 2.07]) {
    const rail = new Shape();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const x = -SPAN - 0.25 + (i / steps) * (SPAN * 2 + 0.5);
      if (i === 0) rail.moveTo(x, deckY(x) - 0.04);
      else rail.lineTo(x, deckY(x) - 0.04);
    }
    for (let i = steps; i >= 0; i--) {
      const x = -SPAN - 0.25 + (i / steps) * (SPAN * 2 + 0.5);
      rail.lineTo(x, deckY(x) + 0.24);
    }
    rail.closePath();
    mesh(world, new ExtrudeGeometry(rail, { depth: 0.11, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025 }), m.marigold, [0, 0, z - 0.05]);
  }

  /* houses */
  const house = (p: V3, size: V3, body: Material, trim: Material, turn = 0) => {
    const g = new Group();
    const [w, h, d] = size;
    mesh(g, new RoundedBoxGeometry(w, h, d, 3, 0.05), body, [0, h / 2, 0]);
    const gable = new Shape();
    gable.moveTo(-w / 2 - 0.18, 0);
    gable.lineTo(0, w * 0.36);
    gable.lineTo(w / 2 + 0.18, 0);
    gable.closePath();
    mesh(g, new ExtrudeGeometry(gable, { depth: d + 0.34, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), m.roof, [0, h, -d / 2 - 0.17]);
    mesh(g, new RoundedBoxGeometry(0.4, 0.78, 0.08, 3, 0.03), trim, [-w * 0.2, 0.39, d / 2 + 0.02]);
    const windows = [mesh(g, new RoundedBoxGeometry(0.42, 0.44, 0.07, 3, 0.03), m.glow.clone(), [w * 0.22, h * 0.56, d / 2 + 0.02])];
    mesh(g, new RoundedBoxGeometry(0.56, 0.58, 0.04, 3, 0.03), trim, [w * 0.22, h * 0.56, d / 2 + 0.01]);
    g.position.set(...p);
    g.rotation.y = turn;
    world.add(g);
    return { group: g, windows };
  };
  house([-5.3, 0, -1.3], [1.9, 1.5, 1.6], m.white, m.rani, 0.06);
  house([-8, 0, -1.8], [2.2, 1.9, 1.8], m.marigold, m.white, -0.05);
  house([-10.7, 0, -1.2], [1.8, 1.4, 1.6], m.sky, m.rani, 0.1);
  house([-7.1, 0, -4.9], [2, 1.6, 1.7], m.rani, m.white, 0.02);
  house([-4.7, 0, -5.3], [1.7, 1.5, 1.5], m.sky, m.white, 0.1);
  house([-9.9, 0, -5.4], [2, 1.8, 1.7], m.white, m.leafDark, -0.06);
  house([10, 0, -2.1], [2, 1.5, 1.7], m.sky, m.white, -0.08);
  house([5, 0, -5.1], [1.9, 1.6, 1.6], m.marigold, m.rani, 0.06);
  house([8.4, 0, -5.6], [2, 1.7, 1.7], m.white, m.leafDark, -0.02);
  const home = house([6.4, 0, -1.3], [2.3, 1.7, 1.8], m.white, m.marigold, 0);

  /* coconut palms */
  const palm = (x: number, z: number, h: number, lean: number) => {
    const g = new Group();
    const top = new Vector3(lean, h, 0);
    const curve = new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(lean * 0.25, h * 0.5, 0), top]);
    for (let i = 0; i < 9; i++) {
      const p = curve.getPoint(i / 8);
      mesh(g, new CylinderGeometry(0.075 - i * 0.003, 0.09 - i * 0.003, h / 8 + 0.02, 12), m.trunk, [p.x, p.y, p.z], [0, 0, -lean * 0.3]);
    }
    for (let i = 0; i < 8; i++) {
      const frond = new Group();
      const leaf = new Shape();
      leaf.moveTo(0, 0);
      leaf.quadraticCurveTo(0.5, 0.26, 1.15, -0.34);
      leaf.quadraticCurveTo(0.55, -0.02, 0, -0.06);
      mesh(frond, new ExtrudeGeometry(leaf, { depth: 0.13, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), i % 2 ? m.leaf : m.leafDark, [0, 0, -0.06]);
      frond.position.copy(top);
      frond.rotation.y = (i / 8) * Math.PI * 2;
      g.add(frond);
    }
    for (const a of [0.4, 2.3, 4.4]) mesh(g, new SphereGeometry(0.1, 16, 12), m.marigold, [top.x + Math.cos(a) * 0.14, top.y - 0.12, Math.sin(a) * 0.14]);
    g.position.set(x, 0, z);
    world.add(g);
    return g;
  };
  const palms = [
    palm(-3.6, -2.6, 2.5, 0.5), palm(3.6, -2.9, 2.7, -0.5), palm(8.3, -3.4, 2.4, 0.3), palm(-12.4, -2.6, 2.7, 0.2),
    palm(-6.1, -3.2, 2.2, -0.3), palm(11.9, -3.6, 2.4, -0.3), palm(4, -6.6, 2.5, 0.2), palm(-3.4, -6.4, 2.3, 0.3),
  ];

  /* a fishing canoe on the river */
  const canoe = new Group();
  const hull = new SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, H, H);
  mesh(canoe, hull, m.rani).scale.set(0.5, 0.55, 1.9);
  mesh(canoe, new CircleGeometry(0.46, 32), m.ink, [0, 0.005, 0], [-H, 0, 0]).scale.set(0.5, 1.9, 1);
  mesh(canoe, new BoxGeometry(0.4, 0.05, 0.16), m.marigold, [0, 0.02, 0.25]);
  canoe.position.set(-1.2, -0.46, 4.6);
  world.add(canoe);

  /* map pins over the people who hear about the job */
  const pin = (material: Material, p: V3, scale = 1) => {
    const g = new Group();
    mesh(g, new SphereGeometry(0.3, 32, 24), material, [0, 0.62, 0]);
    mesh(g, new ConeGeometry(0.235, 0.5, 32), material, [0, 0.27, 0], [Math.PI, 0, 0]);
    mesh(g, new SphereGeometry(0.13, 24, 16), m.white, [0, 0.64, 0.22]);
    const holder = new Group();
    holder.add(g);
    holder.position.set(...p);
    holder.userData.base = scale;
    world.add(holder);
    return holder;
  };
  const need = pin(m.rani, [6.4, 2.75, -0.9], 1.5);
  const workers = [
    pin(m.sky, [-5.3, 2.4, -1]), pin(m.sky, [-10.7, 2.3, -1]), pin(m.sky, [-7.1, 2.6, -4.6]), pin(m.sky, [-9.9, 2.8, -5]),
  ];
  const chosen = pin(m.marigold, [-8, 2.95, -1.4], 1.25);

  /* the scooter */
  const scooter = new Group();
  const rider = new Group();
  const wheels: Mesh[] = [];
  for (const x of [-0.36, 0.4]) {
    wheels.push(mesh(rider, new TorusGeometry(0.135, 0.06, 14, 32), m.ink, [x, 0.19, 0]));
    mesh(rider, new CylinderGeometry(0.07, 0.07, 0.09, 20), m.white, [x, 0.19, 0], [H, 0, 0]);
  }
  mesh(rider, new RoundedBoxGeometry(0.58, 0.28, 0.26, 4, 0.1), m.rani, [-0.28, 0.42, 0]);
  mesh(rider, new RoundedBoxGeometry(0.4, 0.07, 0.24, 3, 0.03), m.rani, [0.1, 0.25, 0]);
  mesh(rider, new RoundedBoxGeometry(0.1, 0.56, 0.3, 4, 0.05), m.rani, [0.33, 0.48, 0], [0, 0, 0.26]);
  mesh(rider, new CylinderGeometry(0.022, 0.022, 0.46, 12), m.ink, [0.26, 0.82, 0], [H, 0, 0]);
  mesh(rider, new SphereGeometry(0.075, 20, 14), m.marigold, [0.34, 0.72, 0]);
  mesh(rider, new RoundedBoxGeometry(0.46, 0.08, 0.22, 3, 0.04), m.ink, [-0.24, 0.6, 0]);
  // rider: a shirt, a helmet, and the toolbox on the back
  mesh(rider, new RoundedBoxGeometry(0.26, 0.5, 0.34, 4, 0.11), m.sky, [-0.14, 0.88, 0], [0, 0, -0.1]);
  for (const z of [-0.17, 0.17]) {
    mesh(rider, new CylinderGeometry(0.05, 0.05, 0.44, 12), m.sky, [0.07, 0.92, z], [0, 0, 1.15]);
    mesh(rider, new CylinderGeometry(0.065, 0.06, 0.4, 12), m.ink, [0.02, 0.58, z * 0.65], [0, 0, 1.25]);
    mesh(rider, new CylinderGeometry(0.055, 0.05, 0.32, 12), m.ink, [0.19, 0.4, z * 0.65], [0, 0, 0.1]);
  }
  mesh(rider, new SphereGeometry(0.19, 28, 20), m.marigold, [-0.08, 1.28, 0]);
  mesh(rider, new RoundedBoxGeometry(0.16, 0.13, 0.27, 3, 0.05), m.ink, [0.05, 1.25, 0]);
  mesh(rider, new RoundedBoxGeometry(0.32, 0.26, 0.36, 4, 0.05), m.marigold, [-0.62, 0.72, 0]);
  mesh(rider, new RoundedBoxGeometry(0.34, 0.05, 0.38, 3, 0.02), m.white, [-0.62, 0.8, 0]);
  scooter.add(rider);
  scooter.scale.setScalar(1.3);
  world.add(scooter);

  /* done: a tick that lands over the house */
  const done = new Group();
  const disc = mesh(done, new CylinderGeometry(0.62, 0.62, 0.16, 48), m.marigold, [0, 0, 0], [H, 0, 0]);
  disc.castShadow = false;
  const tick = new Shape();
  tick.moveTo(-0.32, 0.02);
  tick.lineTo(-0.2, 0.14);
  tick.lineTo(-0.07, 0.01);
  tick.lineTo(0.22, 0.3);
  tick.lineTo(0.34, 0.18);
  tick.lineTo(-0.07, -0.23);
  tick.closePath();
  for (const face of [0, Math.PI])
    mesh(done, new ExtrudeGeometry(tick, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), m.ink, [0, 0, face ? -0.06 : 0.06], [0, face, 0]);
  done.position.set(6.4, 3.35, -0.5);
  world.add(done);

  /* camera: [progress, look-at x, y, z, distance, height] */
  const shots: Array<[number, number, number, number, number, number]> = [
    [0, 6.4, 1.3, -0.6, 10, 3.6],
    [0.16, 6.2, 1.3, -0.6, 9.4, 3.3],
    [0.34, -7.6, 1.2, -1.6, 15, 6.6],
    [0.5, -7.8, 1.3, -1, 9.2, 3.4],
    [0.58, -6, 0.9, 1, 8.4, 2.6],
    [0.7, 0, 0.8, 1, 9.6, 2.9],
    [0.84, 5.4, 1.1, 0.2, 9.4, 3.1],
    [1, 6.2, 1.7, -0.5, 9.6, 3.2],
  ];
  const look = new Vector3();
  let zoom = 1;

  const START = -8;
  const END = 5.9;

  const update = (p: number, time: number, still: boolean) => {
    const wave = still ? 0 : 1;

    const bounce = Math.abs(Math.sin(time * 2.6)) * 0.16 * wave;
    need.scale.setScalar(Math.max(0.001, 1.5 * pop(0.01, 0.07, p) * (1 - smooth(0.86, 0.9, p))));
    need.position.y = 2.75 + bounce;
    workers.forEach((w, i) => {
      const s = pop(0.25 + i * 0.022, 0.31 + i * 0.022, p) * (1 - smooth(0.43, 0.48, p));
      w.scale.setScalar(Math.max(0.001, s));
      w.rotation.y = time * 0.9 * wave + i;
    });
    chosen.scale.setScalar(Math.max(0.001, pop(0.27, 0.33, p) * (1 + 0.55 * pop(0.42, 0.49, p)) * (1 - smooth(0.56, 0.6, p))));
    chosen.position.y = 2.95 + (p > 0.42 ? bounce : 0);

    const ride = smooth(0.54, 0.86, p);
    const x = START + (END - START) * ride;
    const slope = Math.atan2(deckY(x + 0.3) - deckY(x - 0.3), 0.6);
    scooter.position.set(x, deckY(x), 1.2);
    scooter.rotation.z = slope;
    wheels.forEach((w) => (w.rotation.z = -x / 0.2));
    rider.position.y = ride > 0 && ride < 1 ? Math.sin(time * 22) * 0.008 * wave : 0;

    done.scale.setScalar(Math.max(0.001, pop(0.89, 0.97, p)));
    done.rotation.y = (1 - smooth(0.89, 0.98, p)) * Math.PI * 2;
    const lit = smooth(0.84, 0.92, p);
    home.windows.forEach((w) => ((w.material as MeshPhysicalMaterial).emissiveIntensity = lit * 1.6));

    palms.forEach((g, i) => (g.rotation.z = Math.sin(time * 0.8 + i * 1.7) * 0.025 * wave));
    canoe.position.y = -0.46 + Math.sin(time * 1.3) * 0.03 * wave;
    canoe.rotation.z = Math.sin(time * 1.1) * 0.05 * wave;

    let i = 0;
    while (i < shots.length - 2 && p > shots[i + 1]![0]) i++;
    const a = shots[i]!;
    const b = shots[i + 1]!;
    const t = smooth(a[0], b[0], p);
    const mix = (k: 1 | 2 | 3 | 4 | 5) => a[k] + (b[k] - a[k]) * t;
    look.set(mix(1), mix(2), mix(3));
    camera.position.set(look.x + 1.5, look.y + mix(5) * zoom, look.z + mix(4) * zoom);
    camera.lookAt(look);
  };

  return {
    update,
    /** Pull back in portrait so the subject still fits across the screen. */
    setAspect: (aspect: number) => {
      zoom = aspect < 1 ? 1.3 / Math.max(0.5, aspect) ** 0.5 : 1.2;
    },
    dispose: () => {
      world.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (o.material as Material).dispose();
        }
      });
    },
  };
}
