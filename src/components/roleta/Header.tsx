import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { CREDIT_TEXT, FreeBadge } from "./Credits";

export function Header({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="min-w-0">
          <div className="font-display text-lg font-black uppercase tracking-wider text-gradient text-glow sm:text-2xl">
            Roleta da Aliança
          </div>
          <div className="truncate text-xs font-semibold text-muted-foreground sm:text-sm">{CREDIT_TEXT}</div>
          <div className="mt-1 hidden sm:block"><FreeBadge /></div>
        </Link>
        {right}
      </div>
    </header>
  );
}
