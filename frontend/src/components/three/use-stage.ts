"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { PerspectiveCamera, Scene, WebGLRenderer } from "three";

export interface StageContext {
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  reducedMotion: boolean;
}

export interface StageHandlers {
  /** Called every drawn frame. dt is clamped so a background tab does not cause a jump. */
  frame: (dt: number, elapsed: number) => void;
  resize?: (width: number, height: number) => void;
  dispose?: () => void;
}

/**
 * Owns a three.js canvas: loads three only in the browser, draws only while the
 * canvas is on screen and the tab is visible, caps pixel ratio for phones, and
 * frees GPU memory on unmount. `ready` stays false if WebGL is unavailable, so
 * callers can keep showing a still image.
 */
export function useStage(
  hostRef: RefObject<HTMLDivElement | null>,
  setup: (ctx: StageContext) => StageHandlers | Promise<StageHandlers>,
  { shadows = true, fov = 28 }: { shadows?: boolean; fov?: number } = {}
) {
  const [ready, setReady] = useState(false);
  const setupRef = useRef(setup);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let teardown = () => {};

    (async () => {
      const [THREE, studio] = await Promise.all([import("three"), import("./studio")]);
      if (cancelled) return;

      let renderer: WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return; // no WebGL: the still image stays
      }
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.innerWidth < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
      renderer.toneMapping = studio.STUDIO_TONE.toneMapping;
      renderer.toneMappingExposure = studio.STUDIO_TONE.exposure;
      renderer.shadowMap.enabled = shadows;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const canvas = renderer.domElement;
      canvas.style.cssText = "display:block;width:100%;height:100%";
      canvas.setAttribute("aria-hidden", "true");

      const scene = new THREE.Scene();
      const environment = studio.studioEnvironment(renderer);
      scene.environment = environment;
      const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 120);

      const handlers = await setupRef.current({ scene, camera, renderer, reducedMotion });
      if (cancelled) {
        handlers.dispose?.();
        renderer.dispose();
        return;
      }
      host.appendChild(canvas);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = host;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        handlers.resize?.(w, h);
        camera.updateProjectionMatrix();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      resize();

      let raf = 0;
      let last = 0;
      let elapsed = 0;
      let onScreen = false;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        elapsed += dt;
        handlers.frame(dt, elapsed);
        renderer.render(scene, camera);
      };
      const sync = () => {
        const run = onScreen && !document.hidden;
        if (run && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        } else if (!run && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      };
      const visibility = new IntersectionObserver(([entry]) => {
        onScreen = Boolean(entry?.isIntersecting);
        sync();
      });
      visibility.observe(host);
      document.addEventListener("visibilitychange", sync);
      setReady(true);

      teardown = () => {
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        visibility.disconnect();
        document.removeEventListener("visibilitychange", sync);
        handlers.dispose?.();
        environment.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
      };
    })();

    return () => {
      cancelled = true;
      teardown();
      setReady(false);
    };
  }, [hostRef, shadows, fov]);

  return ready;
}
