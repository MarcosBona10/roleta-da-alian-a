import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { DoorOpen, Lock, ShieldPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Header } from "@/components/roleta/Header";
import { Footer } from "@/components/roleta/Credits";
import { Mascot } from "@/components/roleta/Mascot";
import { errMsg, extractSlug, slugify } from "@/lib/slug";
import { accessRoom, listRooms } from "@/lib/rooms";

const roomsQuery = queryOptions({ queryKey: ["salas"], queryFn: listRooms, refetchInterval: 5000 });

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(roomsQuery),
  head: () => ({
    meta: [
      { title: "Roleta da Aliança — Crie a sala da sua aliança" },
      { name: "description", content: "Crie uma sala de sorteio para sua aliança e administre a roleta com transparência. Grátis para a comunidade." },
      { property: "og:title", content: "Roleta da Aliança — Sorteios R4/R5" },
      { property: "og:description", content: "Sala exclusiva por aliança, roleta ao vivo e histórico transparente. 100% gratuito." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  const { data: salas } = useSuspenseQuery(roomsQuery);
  const [nome, setNome] = useState("");
  const [pin, setPin] = useState("");
  const [code, setCode] = useState("");
  const [entryPin, setEntryPin] = useState("");
  const [entering, setEntering] = useState(false);
  const [busy, setBusy] = useState(false);
  const slug = slugify(nome);

  async function criar(e: FormEvent) {
    e.preventDefault();
    if (slug.length < 2) return void toast.error("Informe o nome/tag da aliança");
    if (pin.length < 4) return void toast.error("O PIN precisa ter ao menos 4 caracteres");
    setBusy(true);
    const { error } = await supabase.rpc("criar_alianca", { _nome: nome.trim(), _slug: slug, _pin: pin });
    setBusy(false);
    if (error) return void toast.error(errMsg(error));
    sessionStorage.setItem(`pin:${slug}`, pin);
    toast.success("Sala criada! Compartilhe o link com seus membros.");
    navigate({ to: "/alianca/$slug", params: { slug } });
  }

  async function entrar(e: FormEvent) {
    e.preventDefault();
    const s = extractSlug(code);
    if (!s) return void toast.error("Cole o link ou código da aliança");
    if (!salas.some((sala) => sala.slug === s)) return void toast.error("Sala não encontrada");
    setEntering(true);
    try {
      await accessRoom(s, entryPin);
      sessionStorage.setItem(`pin:${s}`, entryPin);
      await navigate({ to: "/alianca/$slug", params: { slug: s } });
    } catch { toast.error("PIN incorreto ou sala indisponível"); }
    finally { setEntering(false); }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <section className="flex flex-col items-center text-center">
          <Mascot state="idle" />
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2 font-display text-3xl font-black uppercase leading-tight sm:text-5xl">
            Sorteios <span className="text-gradient text-glow">justos</span> para sua aliança
          </motion.h1>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">
            Crie a sala da aliança, compartilhe o link e gire a roleta ao vivo — todos veem tudo, em tempo real.
          </p>
        </section>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <form onSubmit={criar} className="border-gradient rounded-2xl p-6 shadow-glow-blue">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase"><ShieldPlus className="text-accent" /> Criar Sala da Aliança</h2>
            <label className="mt-4 block text-sm font-semibold text-muted-foreground">Nome/Tag da Aliança</label>
            <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="AmGD #2099" maxLength={40} className="mt-1 h-12 text-base" />
            {slug && <p className="mt-1 text-xs text-muted-foreground">Link: /alianca/<span className="text-accent">{slug}</span></p>}
            <label className="mt-4 block text-sm font-semibold text-muted-foreground">Senha/PIN de Administrador (R4/R5)</label>
            <Input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Mínimo 4 caracteres" maxLength={32} className="mt-1 h-12 text-base" />
            <Button type="submit" variant="hero" size="xl" className="mt-6 w-full" disabled={busy}>Criar sala</Button>
          </form>

          <form onSubmit={entrar} className="border-gradient flex flex-col rounded-2xl p-6 shadow-glow-orange">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase"><DoorOpen className="text-primary" /> Entrar em uma Sala</h2>
            <label className="mt-4 block text-sm font-semibold text-muted-foreground">Código ou link da aliança</label>
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="amgd-2099" className="mt-1 h-12 text-base" />
             <label className="mt-4 block text-sm font-semibold text-muted-foreground" htmlFor="entry-pin">PIN de segurança (R5/R4)</label>
             <Input id="entry-pin" type="password" autoComplete="off" value={entryPin} onChange={(e) => setEntryPin(e.target.value)} maxLength={32} required placeholder="PIN da sala" className="mt-1 h-12 text-base" />
             <div className="mt-5 border-t border-border pt-4">
               <h3 className="flex items-center justify-between gap-2 font-semibold">Salas disponíveis <span className="text-accent">{salas.length}</span></h3>
               <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto">
                 {salas.map((sala) => <li key={sala.slug}><Button type="button" variant={extractSlug(code) === sala.slug ? "neon" : "ghost"} className="h-auto min-h-10 w-full justify-start text-left" onClick={() => setCode(sala.slug)}><Lock className="shrink-0 size-4" /><span className="min-w-0 break-words whitespace-normal">{sala.nome}</span></Button></li>)}
                 {salas.length === 0 && <li className="text-sm text-muted-foreground">Nenhuma sala disponível.</li>}
               </ul>
             </div>
             <Button type="submit" variant="neon" size="xl" className="mt-5 w-full" disabled={entering}><Lock />{entering ? "Validando…" : "Entrar"}</Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
