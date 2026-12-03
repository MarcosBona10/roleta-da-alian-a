import { Crown, Shield, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const steps = [
  "O R4/R5 cria a sala e compartilha o link e a senha da sala com a aliança.",
  "Cada membro entra com a senha e inscreve seu nickname do jogo (até 100 por roleta).",
  "O R4/R5 gira a roleta e todos assistem ao vivo; todos os inscritos participam, mesmo offline.",
  "Quem for sorteado fica fora por 5 minutos e depois volta a concorrer normalmente.",
  "O sorteado escolhe o convidado VIP, que o R4/R5 registra no Histórico de Condutores.",
];

export function HelpDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useLocale();
  const roles = [
    { icon: Users, name: t("Membros"), text: t("Inscrever o próprio nickname, assistir à roleta ao vivo e ver o histórico.") },
    { icon: Shield, name: "R4", text: t("Com o PIN: girar a roleta, adicionar e remover nicknames, limpar a lista, abrir ou fechar inscrições, registrar o VIP, redefinir o histórico e trocar o brasão.") },
    { icon: Crown, name: "R5", text: t("Tudo o que o R4 faz e, com a Chave Mestra, trocar o PIN R4/R5 e apagar a sala.") },
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="font-display uppercase text-gradient">{t("Como funciona")}</DialogTitle></DialogHeader>
        <h3 className="font-display text-sm font-bold uppercase text-accent">{t("Passo a passo")}</h3>
        <ol className="space-y-2">
          {steps.map((s, i) => (
            <li key={s} className="flex gap-3 text-sm">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/20 font-bold text-primary">{i + 1}</span>
              <span>{t(s)}</span>
            </li>
          ))}
        </ol>
        <h3 className="mt-2 font-display text-sm font-bold uppercase text-accent">{t("O que cada um pode fazer")}</h3>
        <ul className="space-y-2">
          {roles.map(({ icon: Icon, name, text }) => (
            <li key={name} className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
              <p className="flex items-center gap-2 font-bold"><Icon className="size-4 text-primary" /> {name}</p>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
