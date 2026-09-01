"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";

/** True once the person has moved between steps, so focus should follow. */
export const MovedContext = createContext(false);

/** One screen, one question. */
export function Question({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  const moved = useContext(MovedContext);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (moved) heading.current?.focus({ preventScroll: true });
  }, [moved]);

  return (
    <section>
      <h1 ref={heading} tabIndex={-1} className="font-display text-3xl focus:outline-none focus-visible:ring-0 sm:text-4xl">
        {title}
      </h1>
      {note && <p className="mt-2 max-w-[52ch] text-muted-foreground">{note}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
