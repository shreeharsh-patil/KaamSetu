"use client";

import { useState } from "react";
import { Languages, Check } from "@/components/icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { useTranslation } from "@/lib/i18n/i18n-context";
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/lib/i18n/types";

export interface LanguageSelectorProps {
  currentLocale?: string;
  onSelectLocale?: (locale: string) => void;
  className?: string;
}

export function LanguageSelector({ currentLocale, onSelectLocale, className }: LanguageSelectorProps) {
  const { locale, setLocale, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const selected = (currentLocale || locale) as SupportedLocale;
  const activeLang = SUPPORTED_LOCALES.find((l) => l.code === selected) || SUPPORTED_LOCALES[0]!;

  const handleSelect = (code: SupportedLocale) => {
    if (onSelectLocale) {
      onSelectLocale(code);
    } else {
      setLocale(code);
    }
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(
          "inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors hover:bg-foreground/[0.07]",
          className
        )}
        aria-label={`Language selector. Current language: ${activeLang.nativeName}`}
      >
        <Languages className="h-[18px] w-[18px] shrink-0" />
        <span className="hidden xs:inline">{activeLang.nativeName}</span>
        <span className="xs:hidden">{activeLang.code.toUpperCase()}</span>
      </button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-left">
            <DialogTitle className="text-2xl">{t("language.selectTitle", "Select Preferred Language")}</DialogTitle>
            <DialogDescription>
              {t("language.selectSub", "Choose your preferred language for all screens and voice workflows")}
            </DialogDescription>
          </DialogHeader>

          <ul className="grid grid-cols-2 gap-2">
            {SUPPORTED_LOCALES.map((lang) => {
              const isCurrent = lang.code === selected;
              return (
                <li key={lang.code}>
                  <button
                    type="button"
                    lang={lang.code}
                    aria-pressed={isCurrent}
                    onClick={() => handleSelect(lang.code)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl border-2 p-3 text-left transition-colors",
                      isCurrent
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-foreground/10 hover:border-foreground/35"
                    )}
                  >
                    <span>
                      <span className="block text-lg font-bold leading-tight">{lang.nativeName}</span>
                      <span className={cn("block text-sm", isCurrent ? "opacity-85" : "text-muted-foreground")}>{lang.name}</span>
                    </span>
                    {isCurrent && <Check className="h-5 w-5 shrink-0" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
