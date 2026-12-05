/** A fixed UTC−2 reference; never follows the visitor's daylight-saving time. */
export function formatRoomTimes(now: Date, locale: string, localZone: string) {
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    numberingSystem: "latn",
  };
  return {
    server: new Intl.DateTimeFormat(locale, { ...options, timeZone: "Etc/GMT+2" }).format(now),
    local: new Intl.DateTimeFormat(locale, { ...options, timeZone: localZone }).format(now),
  };
}