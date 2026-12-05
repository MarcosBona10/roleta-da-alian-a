import { useEffect, useState } from "react";
import { Globe2, MapPin } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function RoomClock() {
  const { locale, t } = useLocale();
  const [now, setNow] = useState<Date | null>(null);
  const [zone, setZone] = useState("");

  useEffect(() => {
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    numberingSystem: "latn",
  };
  const utc = now ? new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(now) : "--:--:--";
  const local = now ? new Intl.DateTimeFormat(locale, options).format(now) : "--:--:--";

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold" aria-live="off">
      <span className="flex items-center gap-1.5 text-foreground" title={t("Horário UTC")}>
        <span className="clock-pulse size-1.5 rounded-full bg-accent" aria-hidden="true" />
        <Globe2 className="size-3.5 text-primary" aria-hidden="true" />
        UTC <time className="inline-block w-[8ch] font-mono tabular-nums">{utc}</time>
      </span>
      <span className="flex items-center gap-1.5 text-muted-foreground" title={zone}>
        <MapPin className="size-3.5 text-accent" aria-hidden="true" />
        {t("Local")} <time className="inline-block w-[8ch] font-mono tabular-nums">{local}</time>
      </span>
    </div>
  );
}