import Link from "next/link";
import { CalendarClock, Lock, ShieldCheck, ArrowUp, Github, Mail, Globe, Heart } from "lucide-react";

const COLS: [string, [string, string][]][] = [
  ["Produto", [["Recursos", "/#recursos"], ["Planos", "/#planos"], ["Entrar", "/login"]]],
  ["Empresa", [["Sobre", "/"], ["Contato", "mailto:contato@smartagenda.com.br"], ["Painel", "/app"]]],
  ["Legal", [["Termos de uso", "/legal/termos"], ["Política de Privacidade", "/legal/privacidade"], ["Política de Cookies", "/legal/cookies"], ["LGPD", "/legal/lgpd"]]],
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-primary"><CalendarClock className="size-5 text-primary-foreground" /></span>
              <span className="text-lg font-bold text-foreground">SmartAgenda</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">Agendamento online para o seu negócio — horários, clientes e lembretes automáticos.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-500"><Lock className="size-3.5" /> SSL Secured</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary px-3 py-1 text-xs font-semibold"><ShieldCheck className="size-3.5" /> LGPD Compliant</span>
            </div>
            <div className="mt-5 flex gap-2">
              <a href="https://github.com/estevam5s" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="grid size-10 place-items-center rounded-xl border border-dashed border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"><Github className="size-5" /></a>
              <a href="mailto:contato@smartagenda.com.br" aria-label="E-mail" className="grid size-10 place-items-center rounded-xl border border-dashed border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"><Mail className="size-5" /></a>
              <a href="https://smart-agenda-micro-saas.vercel.app" aria-label="Site" className="grid size-10 place-items-center rounded-xl border border-dashed border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"><Globe className="size-5" /></a>
            </div>
          </div>
          {COLS.map(([h, links]) => (
            <div key={h}>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-foreground">{h}</h4>
              <ul className="space-y-2.5">
                {links.map(([l, href]) => (
                  <li key={l}>
                    {href.startsWith("mailto:") ? (
                      <a href={href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{l}</a>
                    ) : (
                      <Link href={href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{l}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <span>© {new Date().getFullYear()} SmartAgenda · Agendamento inteligente</span>
          <span className="flex items-center gap-1.5">Feito com <Heart className="size-3.5 fill-red-500 text-red-500" /> no Brasil</span>
          <a href="#top" className="flex items-center gap-1.5 transition-colors hover:text-foreground"><ArrowUp className="size-3.5" /> Voltar ao topo</a>
        </div>
      </div>
    </footer>
  );
}
