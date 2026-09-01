import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ToolArt } from "@/components/three/tool-art";
import { VoiceBookingFlow } from "@/features/voice-booking/components/voice-booking-flow";

export const metadata: Metadata = {
  title: "Book by voice",
  description: "Say what needs fixing in your own words and check the booking before you send it.",
};

const EXAMPLES = [
  { lang: "en", text: "The kitchen sink is leaking, I need a plumber today." },
  { lang: "hi", text: "बेडरूम का पंखा नहीं चल रहा, कल इलेक्ट्रीशियन भेजो।" },
  { lang: "mr", text: "दाराचं कुलूप अडकलं आहे, सुतार हवा आहे." },
];

export default function VoiceBookingPage() {
  return (
    <Container className="py-6 sm:py-12">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_minmax(0,32rem)] lg:grid-rows-[auto_1fr]">
        <div>
          <h1 className="max-w-[11ch] font-display text-5xl sm:text-6xl lg:text-7xl">Say what needs fixing.</h1>
          <p className="mt-4 max-w-[42ch] text-lg text-muted-foreground">
            Speak the way you normally do. You check the booking before anything is sent.
          </p>
        </div>

        <div className="rounded-[36px] bg-marigold p-2.5 sm:p-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="flex items-end justify-between gap-2 px-3 pt-1 text-ink" aria-hidden="true">
            <ToolArt trade="plumbing" priority className="h-16 w-16 sm:h-24 sm:w-24" />
            <ToolArt trade="electrician" priority className="h-14 w-14 sm:h-20 sm:w-20" />
            <ToolArt trade="carpentry" priority className="h-16 w-16 sm:h-24 sm:w-24" />
          </div>
          <VoiceBookingFlow recorder={{ title: "", description: "" }} />
        </div>

        <section aria-labelledby="examples" className="lg:col-start-1">
          <h2 id="examples" className="text-xl font-bold">
            You could say
          </h2>
          <ul className="mt-2 max-w-md divide-y divide-border">
            {EXAMPLES.map((e) => (
              <li key={e.lang} lang={e.lang} className="py-3 text-lg">
                {e.text}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Container>
  );
}
