import { useLocale } from "@/lib/i18n/LocaleProvider";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { DoorOpen, Lock, ShieldPlus, TriangleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Header } from "@/components/roleta/Header";
import { Footer } from "@/components/roleta/Credits";
import heroArt from "@/assets/roleta-last-war.webp.asset.json";
import { errMsg, extractSlug, slugify } from "@/lib/slug";
import { accessRoom, createRoom, isAdminPin, isMasterKey, isRoomPassword } from "@/lib/rooms";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Roleta da Aliança — Crie a sala da sua aliança" },
      { name: "description", content: "Crie uma sala de sorteio para sua aliança e administre a roleta com transparência. Grátis para a comunidade." },
      { property: "og:title", content: "Roleta da Aliança — Sorteios R4/R5" },
      { property: "og:description", content: "Sala exclusiva por aliança, roleta ao vivo e histórico transparente. 100% gratuito." },
      { property: "og:image", content: heroArt.url },
      { name: "twitter:image", content: heroArt.url },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { t } = useLocale();
  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [pin, setPin] = useState("");
  const [mestra, setMestra] = useState("");
  const [code, setCode] = useState("");
  const [entrySenha, setEntrySenha] = useState("");
  const [entering, setEntering] = useState(false);
  const [busy, setBusy] = useState(false);
  const slug = slugify(nome);

  async function criar(e: FormEvent) {
    e.preventDefault();
    if (slug.length < 2) return void toast.error(t("Informe o nome/tag da aliança"));
    if (!isRoomPassword(senha)) return void toast.error(t("A senha da sala deve ter exatamente 6 caracteres, sem espaços"));
    if (!isAdminPin(pin)) return void toast.error(t("O PIN R4/R5 deve ter exatamente 6 números"));
    if (!isMasterKey(mestra)) return void toast.error(t("A chave mestra R5 deve ter 6 a 32 caracteres, sem espaços"));
    setBusy(true);
    try {
      await createRoom(nome.trim(), slug, senha, pin, mestra);
      sessionStorage.setItem(`sala:${slug}`, senha);
      sessionStorage.setItem(`admin:${slug}`, pin);
      toast.success(t("Sala criada! Compartilhe o link e a senha da sala com seus membros."));
      navigate({ to: "/alianca/$slug", params: { slug } });
    } catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  }

  async function entrar(e: FormEvent) {
    e.preventDefault();
    const s = extractSlug(code);
    if (!s) return void toast.error(t("Cole o link ou código da aliança"));
    setEntering(true);
    try {
      await accessRoom(s, entrySenha);
      sessionStorage.setItem(`sala:${s}`, entrySenha);
      await navigate({ to: "/alianca/$slug", params: { slug: s } });
    } catch { toast.error(t("Sala não encontrada ou senha incorreta")); }
    finally { setEntering(false); }
  }

  const label = "mt-4 block text-sm font-semibold text-muted-foreground";
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <section className="flex flex-col items-center text-center">
          <motion.div
            className="relative h-56 w-56 sm:h-72 sm:w-72"
            animate={reduced ? {} : { y: [0, -10, 0], rotate: [0, -1.2, 1.2, 0], scale: [1, 1.03, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <img
              src={heroArt.url}
              alt={t("Roleta do Last War cercada por personagens, moedas e gemas")}
              width={1100}
              height={1100}
              className="h-full w-full object-contain drop-shadow-[0_0_28px_rgba(0,82,212,0.45)]"
              draggable={false}
            />
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2 font-display text-2xl font-black uppercase leading-tight sm:text-4xl">
            <span className="text-gradient text-glow">{t("Sorteio descomplicado para sua aliança, aproveitem!")}</span>
          </motion.h1>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">
            {t("Crie a sala privada da aliança, compartilhe o link e a senha com seus membros e gire a roleta ao vivo.")}
          </p>
        </section>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <form onSubmit={criar} className="border-gradient rounded-2xl p-6 shadow-glow-blue">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase"><ShieldPlus className="text-accent" /> {t("Criar Sala da Aliança")}</h2>
            <p role="note" className="mt-3 flex items-start gap-2 text-sm text-accent"><TriangleAlert className="mt-0.5 size-5 shrink-0" /><span>{t("Guarde as três credenciais. A chave mestra é só do R5 e não pode ser recuperada.")}</span></p>
            <label className={label}>{t("Nome/Tag da Aliança")}</label>
            <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="AmGD #2099" maxLength={40} className="mt-1 h-12 text-base" />
            {slug && <p className="mt-1 text-xs text-muted-foreground">Link: /alianca/<span className="text-accent">{slug}</span></p>}
            <label className={label}>{t("Senha da Sala (membros) — 6 caracteres, sem espaço")}</label>
            <Input value={senha} onChange={(e) => setSenha(e.target.value.replace(/\s/g, ""))} maxLength={6} autoComplete="off" placeholder="Ex: Amg209" className="mt-1 h-12 text-base" />
            <label className={label}>{t("PIN R4/R5 — 6 números")}</label>
            <Input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} maxLength={6} autoComplete="new-password" placeholder="••••••" className="mt-1 h-12 text-base" />
            <label className={label}>{t("Chave Mestra R5 — troca o PIN e apaga a sala")}</label>
            <Input type="password" value={mestra} onChange={(e) => setMestra(e.target.value.replace(/\s/g, ""))} maxLength={32} autoComplete="new-password" placeholder={t("Mínimo 6 caracteres")} className="mt-1 h-12 text-base" />
            <Button type="submit" variant="hero" size="xl" className="mt-6 w-full" disabled={busy}>{busy ? t("Criando…") : t("Criar sala")}</Button>
          </form>

          <form onSubmit={entrar} className="border-gradient flex flex-col rounded-2xl p-6 shadow-glow-orange">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase"><DoorOpen className="text-primary" /> {t("Entrar em uma Sala")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t("As salas são privadas e não aparecem em nenhuma lista. Peça o link e a senha ao R4/R5 da sua aliança.")}</p>
            <label className={label}>{t("Código ou link da aliança")}</label>
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="amgd-2099" className="mt-1 h-12 text-base" />
            <label className={label} htmlFor="entry-pin">{t("Senha da Sala")}</label>
            <Input id="entry-pin" type="password" autoComplete="off" value={entrySenha} onChange={(e) => setEntrySenha(e.target.value)} maxLength={32} required placeholder={t("6 caracteres")} className="mt-1 h-12 text-base" />
            <Button type="submit" variant="neon" size="xl" className="mt-auto w-full translate-y-0 md:mt-6" disabled={entering}><Lock />{entering ? t("Validando…") : t("Entrar")}</Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
