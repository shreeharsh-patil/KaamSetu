"use client";

import { useEffect, useRef } from "react";
import type { Group } from "three";
import { cn } from "@/lib/utils";
import { ToolArt, type Trade } from "./tool-art";
import { useStage } from "./use-stage";

interface Actor {
  trade: Trade;
  /** Spun by time and by hand; `model` inside keeps its resting pose. */
  pivot: Group;
  model: Group;
  size: number;
  /** 0 is off stage, 1 is centre stage. */
  on: number;
  velocity: number;
  spin: number;
}

/**
 * One tool at a time, live. Changing `trade` throws the old tool out and spins
 * the new one in. Drag to turn it.
 */
export function ToolStage({ trade, className }: { trade: Trade; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const current = useRef(trade);
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef({ active: false, x: 0, push: 0 });

  useEffect(() => {
    current.current = trade;
  }, [trade]);

  const ready = useStage(host, async ({ scene, camera, reducedMotion }) => {
    const [{ Box3, Group: GroupClass, Vector3 }, { buildTool, disposeTool, TOOL_POSE }, { studioLights }] =
      await Promise.all([import("three"), import("./tool-models"), import("./studio")]);
    scene.add(studioLights());
    camera.position.set(0, 0, 9);

    const actors = new Map<Trade, Actor>();
    const actorFor = (t: Trade): Actor => {
      const existing = actors.get(t);
      if (existing) return existing;
      const model = buildTool(t);
      model.rotation.set(...TOOL_POSE[t]);
      const bounds = new Box3().setFromObject(model, true);
      const extent = bounds.getSize(new Vector3());
      model.position.sub(bounds.getCenter(new Vector3()));
      const pivot = new GroupClass();
      pivot.add(model);
      scene.add(pivot);
      const actor: Actor = { trade: t, pivot, model, size: 3.3 / Math.max(extent.x, extent.y), on: 0, velocity: 0, spin: 0 };
      actors.set(t, actor);
      return actor;
    };
    // The still image is already centre stage, so the first live tool takes over in place.
    actorFor(current.current).on = 1;

    let tiltX = 0;
    let tiltY = 0;

    return {
      resize: (w, h) => {
        // Keep the tool whole in portrait as well as landscape.
        camera.position.z = 9 * Math.max(1, (h / w) * 0.98);
      },
      frame: (dt, elapsed) => {
        const active = actorFor(current.current);
        const follow = 1 - Math.exp(-dt * 6);
        tiltX += (pointer.current.y * 0.22 - tiltX) * follow;
        tiltY += (pointer.current.x * 0.42 - tiltY) * follow;

        for (const actor of actors.values()) {
          const target = actor === active ? 1 : 0;
          if (reducedMotion) {
            actor.on = target;
          } else {
            // A slightly loose spring, so arrivals overshoot and settle.
            actor.velocity += ((target - actor.on) * 130 - actor.velocity * 15) * dt;
            actor.on += actor.velocity * dt;
          }
          actor.pivot.visible = actor.on > 0.01;
          if (!actor.pivot.visible) {
            actor.spin = 0;
            continue;
          }
          if (actor === active) {
            actor.spin += drag.current.push;
            drag.current.push *= Math.exp(-dt * 5);
            if (!drag.current.active) actor.spin *= Math.exp(-dt * 1.6);
          }
          const away = 1 - actor.on;
          const leaving = target === 0;
          const idle = reducedMotion ? 0 : 1;
          // Arrivals swing in from the right; the old tool is tossed back into the distance,
          // so it never meets the edge of the canvas.
          actor.pivot.scale.setScalar(Math.max(0.001, actor.size * (leaving ? actor.on : 0.35 + 0.65 * actor.on)));
          actor.pivot.position.set(
            away * (leaving ? -1.4 : 7),
            Math.sin(elapsed * 1.15) * 0.07 * idle + away * (leaving ? -1.2 : 1.2),
            -away * (leaving ? 6 : 3)
          );
          actor.pivot.rotation.set(
            tiltX,
            tiltY + actor.spin + Math.sin(elapsed * 0.55) * 0.13 * idle + away * (leaving ? -3.4 : 3.4),
            away * (leaving ? 0.9 : -0.9)
          );
        }
      },
      dispose: () => actors.forEach((a) => disposeTool(a.model)),
    };
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      }
      if (drag.current.active) {
        drag.current.push = (e.clientX - drag.current.x) * 0.011;
        drag.current.x = e.clientX;
      }
    };
    const onUp = () => {
      drag.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div
      className={cn("relative cursor-grab select-none active:cursor-grabbing", className)}
      style={{ touchAction: "pan-y" }}
      onPointerDown={(e) => {
        drag.current = { active: true, x: e.clientX, push: 0 };
      }}
    >
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <ToolArt trade={trade} priority sizes="640px" className="h-[76%] w-[76%]" />
        </div>
      )}
      <div ref={host} className="absolute inset-0" />
    </div>
  );
}
