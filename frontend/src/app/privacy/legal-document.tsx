import Link from "next/link";
import { Container } from "@/components/layout/container";

export interface LegalSection {
  id: string;
  title: string;
  body: string;
}

/** A typeset legal page: contents beside the text on wide screens, above it on phones. */
export function LegalDocument({
  title,
  updated,
  sections,
  other,
}: {
  title: string;
  updated: string;
  sections: LegalSection[];
  other: { href: string; label: string };
}) {
  return (
    <Container className="py-8 sm:py-14">
      <h1 className="font-display text-4xl sm:text-6xl">{title}</h1>
      <p className="mt-2 text-muted-foreground">Last updated: {updated}</p>

      <div className="mt-8 grid gap-8 border-t-2 border-foreground/15 pt-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="Contents" className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-bold">Contents</h2>
          <ol className="mt-2 divide-y divide-border">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex min-h-touch items-center gap-3 py-2 hover:underline">
                  <span className="w-4 shrink-0 tabular-nums text-muted-foreground">{i + 1}</span>
                  <span>{s.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="max-w-[65ch]">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24 pb-9">
              <h2 className="text-2xl font-bold tracking-tight">
                {i + 1}. {s.title}
              </h2>
              <p className="mt-3 text-lg leading-relaxed">{s.body}</p>
            </section>
          ))}
          <p className="border-t border-border pt-5">
            <Link href={other.href} className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
              {other.label}
            </Link>
          </p>
        </article>
      </div>
    </Container>
  );
}
