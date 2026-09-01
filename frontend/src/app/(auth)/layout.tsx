import Link from "next/link";
import { AuthScene } from "@/features/auth/components/auth-scene";
import { Wordmark } from "@/components/shared/brand-mark";
import { LanguageSelector } from "@/components/shared/language-selector";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-background lg:flex-row-reverse">
      <div className="flex min-w-0 flex-1 flex-col px-5 pb-8 pt-3 sm:px-8 lg:min-h-[100dvh]">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex min-h-touch items-center gap-2.5 rounded-lg">
            <Wordmark />
          </Link>
          <LanguageSelector />
        </div>
        <div className="mx-auto flex w-full max-w-[26rem] flex-1 flex-col justify-center pt-6">{children}</div>
      </div>
      <AuthScene className="m-3 lg:sticky lg:top-3 lg:h-[calc(100dvh-1.5rem)] lg:w-[46%]" />
    </div>
  );
}
