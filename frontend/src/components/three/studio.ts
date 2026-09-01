import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGLRenderer,
} from "three";

/**
 * A photographer's tabletop: dark room, one big softbox overhead, a strip light
 * either side. Built in code so nothing is fetched, and crisp enough to give
 * chrome and gloss paint clean-edged reflections.
 */
export function studioEnvironment(renderer: WebGLRenderer): Texture {
  const scene = new Scene();
  scene.background = new Color("#8fa39b");
  const panel = (w: number, h: number, intensity: number, pos: [number, number, number], tint = "#ffffff") => {
    const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(intensity), side: 2 }));
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  panel(9, 6, 7, [0, 8, 2]);
  panel(2.2, 9, 8, [-8, 2, 3]);
  panel(1.4, 8, 6, [8, 1, 4], "#fff3da");
  panel(5, 1.2, 4, [0, 1, 9]);
  panel(16, 16, 0.12, [0, -7, 0], "#274a3e");
  panel(3, 8, 0.05, [4.5, 0, 8], "#0c241d");
  panel(3, 8, 0.05, [-3.5, 0, 9], "#0c241d");
  const pmrem = new PMREMGenerator(renderer);
  const texture = pmrem.fromScene(scene, 0.015).texture;
  pmrem.dispose();
  return texture;
}

export function studioLights(): Group {
  const g = new Group();
  const key = new DirectionalLight("#fff6e4", 2.4);
  key.position.set(-3.5, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -3;
  key.shadow.camera.right = key.shadow.camera.top = 3;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 6;
  const fill = new DirectionalLight("#d6efff", 0.7);
  fill.position.set(5, 1, 3);
  g.add(key, fill, new AmbientLight("#ffffff", 0.25));
  return g;
}

export const STUDIO_TONE = { toneMapping: NeutralToneMapping, exposure: 0.84 } as const;
