"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useStage } from "@/components/three/use-stage";

const STEPS = [
  { until: 0.2, title: "You say what's wrong.", body: "Type it or say it out loud. Add a photo if it helps. Pick now or a time that suits you." },
  { until: 0.42, title: "Nearby workers hear about it.", body: "People close enough to come, and free to work, get your job on their phone." },
  { until: 0.56, title: "One of them says yes.", body: "You see their name, their rating and the jobs they have finished before they reach you." },
  { until: 0.86, title: "They cross town to you.", body: "Accepted, on the way, arrived. Your phone shows each step, and you can message them as they travel." },
  { until: 1.01, title: "Fixed. Say how it went.", body: "Only someone with a finished job can leave a review, so the ratings mean something." },
];

/** A scroll-driven little film: kaam crosses the setu. */
export function Journey() {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    progress.current = p;
    setStep(STEPS.findIndex((s) => p < s.until));
  });

  useStage(
    host,
    async ({ scene, camera, renderer, reducedMotion }) => {
      const [{ Fog, NeutralToneMapping }, { buildBridgeScene }, { studioLights }] = await Promise.all([
        import("three"),
        import("@/components/three/bridge-scene"),
        import("@/components/three/studio"),
      ]);
      renderer.toneMapping = NeutralToneMapping;
      renderer.toneMappingExposure = 0.9;
      scene.fog = new Fog("#CFE6EE", 15, 34);
      const lights = studioLights();
      // The town is wider than a tool, so the sun's shadow has to cover more ground.
      const sun = lights.children[0] as import("three").DirectionalLight;
      sun.position.set(-7, 12, 9);
      sun.shadow.camera.left = sun.shadow.camera.bottom = -17;
      sun.shadow.camera.right = sun.shadow.camera.top = 17;
      sun.shadow.camera.far = 50;
      sun.shadow.mapSize.set(2048, 2048);
      scene.add(lights);
      const world = buildBridgeScene(scene, camera);
      let p = progress.current;
      return {
        resize: (w, h) => {
          world.setAspect(w / h);
          // Slide the picture so the caption never covers the action.
          if (w >= 1024) camera.setViewOffset(w, h, -w * 0.22, 0, w, h);
          else camera.setViewOffset(w, h, 0, h * 0.15, w, h);
        },
        frame: (dt, time) => {
          p += (progress.current - p) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 7));
          world.update(p, time, reducedMotion);
        },
        dispose: world.dispose,
      };
    },
    { fov: 34 }
  );

  const current = STEPS[Math.max(0, step)]!;

  return (
    <section ref={section} id="how-it-works" aria-label="How a job travels" className="relative h-[520vh] bg-sky text-ink">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* The town melts into the sky where the words are. */}
        <div
          ref={host}
          className="absolute inset-0 [mask-image:linear-gradient(to_top,transparent_30%,#000_52%)] lg:[mask-image:linear-gradient(to_right,transparent_32%,#000_52%)]"
        />
        <div className="pointer-events-none relative mx-auto flex h-full max-w-[1560px] flex-col justify-end px-5 pb-10 sm:px-8 lg:justify-center lg:px-12 lg:pb-0">
          <div className="lg:w-[36%]" aria-hidden>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.title}
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18, transition: { duration: 0.12 } }}
              >
                <h2 className="font-display text-[clamp(2.5rem,4.9vw,5.25rem)]">{current.title}</h2>
                <p className="mt-4 max-w-[34ch] text-lg leading-snug sm:text-xl">{current.body}</p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-8 flex gap-1.5">
              {STEPS.map((s, i) => (
                <span key={s.title} className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/15 lg:max-w-14">
                  <span
                    className="block h-full origin-left rounded-full bg-ink transition-transform duration-500 ease-settle"
                    style={{ transform: `scaleX(${i <= step ? 1 : 0})` }}
                  />
                </span>
              ))}
            </div>
          </div>
          <ol className="sr-only">
            {STEPS.map((s) => (
              <li key={s.title}>
                {s.title} {s.body}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
