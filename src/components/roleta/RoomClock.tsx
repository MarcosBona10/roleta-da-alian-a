import { useEffect, useState } from "react";
import { Globe2, MapPin } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatRoomTimes } from "@/lib/room-clock";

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

  const times = now && zone ? formatRoomTimes(now, locale, zone) : { server: "--:--:--", local: "--:--:--" };

  return (
    <div className="room-clock grid shrink-0 grid-cols-2 overflow-hidden rounded-lg border border-border" aria-live="off">
      <div className="min-w-0 px-3 py-2.5 sm:px-4" title={`${t("Servidor")} (UTC−2)`}>
        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-muted-foreground">
          <span className="clock-pulse size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <Globe2 className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>{t("Servidor")} <span className="text-[10px]">UTC−2</span></span>
        </div>
        <time className="room-clock-server block w-[8ch] font-mono text-2xl font-bold tabular-nums sm:text-3xl">{times.server}</time>
      </div>
      <div className="min-w-0 border-l border-border px-3 py-2.5 sm:px-4" title={zone}>
        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
          <span>{t("Seu horário")}</span>
        </div>
        <time className="room-clock-local block w-[8ch] font-mono text-2xl font-bold tabular-nums sm:text-3xl">{times.local}</time>
      </div>
    </div>
  );
}