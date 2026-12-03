import { useLocale } from "@/lib/i18n/LocaleProvider";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Music2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import musicAsset from "@/assets/you-dropped-a-bomb-on-me.mp3.asset.json";

const MusicContext = createContext({ playing: false, toggle: () => {} });

// One player survives route changes; playback is unlocked by a real user gesture.
export function BackgroundMusic({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const enabledRef = useRef(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try { enabledRef.current = localStorage.getItem("alianca:music") !== "off"; } catch { /* Storage may be disabled. */ }
    audio.volume = 0.22;
    const start = () => {
      if (enabledRef.current && audio.paused) void audio.play().catch(() => { /* Browser awaits a gesture. */ });
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    window.addEventListener("pointerdown", start);
    window.addEventListener("keydown", start);
    start();
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.pause();
    };
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    enabledRef.current = audio.paused;
    try { localStorage.setItem("alianca:music", enabledRef.current ? "on" : "off"); } catch { /* Playback still works. */ }
    if (enabledRef.current) void audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }

  return <MusicContext.Provider value={{ playing, toggle }}>
    <audio ref={audioRef} src={musicAsset.url} loop preload="auto" aria-hidden="true" />
    {children}
  </MusicContext.Provider>;
}

export function MusicControl() {
  const { playing, toggle } = useContext(MusicContext);
  const { t } = useLocale();
  const label = playing ? t("Pausar música") : t("Ativar música");
  return <Button type="button" variant="neon" size="icon" className="shrink-0" aria-label={label} title={label} aria-pressed={playing}
    onPointerDown={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} onClick={toggle}>
    {playing ? <Music2 className="text-accent" /> : <VolumeX />}
  </Button>;
}