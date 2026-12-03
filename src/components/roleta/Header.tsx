import { useLocale } from "@/lib/i18n/LocaleProvider";
import { LanguageSelect } from "./LanguageSelect";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { FreeBadge } from "./Credits";
import { MusicControl } from "./BackgroundMusic";

export function Header({ right }: { right?: ReactNode }) {
  const { t } = useLocale();
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="min-w-0">
          <div className="font-display text-lg font-black uppercase tracking-wider text-gradient text-glow sm:text-2xl">
            {t("Roleta da Aliança")}
          </div>
          <div className="mt-1 hidden sm:block"><FreeBadge /></div>
        </Link>
        <div className="flex shrink-0 items-center gap-2"><LanguageSelect /><MusicControl />{right}</div>
      </div>
    </header>
  );
}
