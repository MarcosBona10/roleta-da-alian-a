import { Languages } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { languages, type Locale } from "@/lib/i18n/catalog";

export function LanguageSelect() {
  const { locale, setLocale, t } = useLocale();
  return (
    <label className="relative flex h-9 items-center rounded-md border border-primary/50 bg-card/60 pl-2 text-sm">
      <Languages className="size-4 shrink-0 text-primary" aria-hidden />
      <span className="sr-only">{t("Idioma")}</span>
      <select value={locale} onChange={(e) => setLocale(e.target.value as Locale)} aria-label={t("Idioma")}
        className="h-full max-w-28 cursor-pointer appearance-none bg-transparent pl-1.5 pr-2 font-semibold text-foreground outline-hidden">
        {languages.map((l) => <option key={l.code} value={l.code} className="bg-background">{l.name}</option>)}
      </select>
    </label>
  );
}
