const FACTS = [
  ["A badge means a person checked.", "Workers send in their documents and our team reviews them. Until then, the profile says it is not verified."],
  ["Reviews come from finished jobs.", "Nobody can rate a worker they have not hired here."],
  ["Your address stays private.", "Workers see the area first. The full address is shared with the one who accepts your job."],
  ["If it goes wrong, tell us.", "Open a dispute from the job page. It goes to our team, and you can follow what happens to it."],
] as const;

export function Promises() {
  return (
    <section className="bg-enamel text-white">
      <div className="mx-auto max-w-[1560px] px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
        <h2 className="font-display max-w-[14ch] text-[clamp(2.75rem,7vw,7rem)]">You&apos;re letting someone into your home.</h2>
        <dl className="mt-12 lg:mt-20">
          {FACTS.map(([title, body]) => (
            <div key={title} className="grid gap-2 border-t-2 border-white/20 py-7 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-9">
              <dt className="text-2xl font-semibold text-marigold lg:text-4xl">{title}</dt>
              <dd className="max-w-[46ch] text-lg leading-snug lg:text-xl">{body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
