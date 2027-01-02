"use client";

import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { FeedbackWidget } from "@/components/feedback-widget";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/auth/brand-mark";
import {
  CalendarCheck, Users, Scissors, Wallet, Sparkles, Smartphone, Gift, Megaphone,
  Check, ArrowRight, Menu, X, Star, BarChart3,
} from "lucide-react";

type Plan = { slug: string; name: string; description: string; price_monthly: number; price_yearly: number; features: string[]; is_featured: boolean };
const fade = { hidden: { opacity: 0, y: 24 }, show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }) };

export function Landing({ plans, isAuthed }: { plans: Plan[]; isAuthed: boolean }) {
  const [yearly, setYearly] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [menu]);
  const cta = isAuthed ? "/app" : "/login";

  return (
    <div className="relative overflow-x-hidden bg-background">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-brand-radial" />
      <header className="sticky top-0 z-50 glass border-b border-border/60">
        <nav className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold"><span className="text-primary"><BrandMark className="h-7 w-7" /></span> SmartAgenda</Link>
          <div className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#recursos" className="hover:text-foreground">Recursos</a><a href="#app" className="hover:text-foreground">App</a><a href="#precos" className="hover:text-foreground">Preços</a>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            {isAuthed ? <Button asChild size="sm"><Link href="/app">Dashboard</Link></Button> : <><Button asChild variant="ghost" size="sm"><Link href="/login">Entrar</Link></Button><Button asChild size="sm"><Link href="/login">Começar grátis</Link></Button></>}
          </div>
          <button className="md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X /> : <Menu />}</button>
        </nav>
        {/* menu mobile FULL-SCREEN (ocupa a tela toda) */}
        {menu && (
          <div className="fixed inset-0 z-50 flex min-h-dvh w-full flex-col bg-background px-5 py-4 md:hidden">
            <div className="flex items-center justify-between">
              <Link href="/" onClick={() => setMenu(false)} className="flex items-center gap-2 font-display text-xl font-bold"><span className="text-primary"><BrandMark className="h-7 w-7" /></span> SmartAgenda</Link>
              <button onClick={() => setMenu(false)} aria-label="Fechar menu" className="grid size-12 place-items-center rounded-full text-foreground"><X className="size-8" strokeWidth={2.5} /></button>
            </div>
            <div className="flex flex-1 flex-col justify-between pb-8 pt-14">
              <nav className="flex flex-col gap-8">
                {[["#recursos", "Recursos"], ["#app", "App"], ["#precos", "Preços"]].map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setMenu(false)} className="text-4xl font-semibold leading-none text-foreground transition-opacity hover:opacity-70">{label}</a>
                ))}
              </nav>
              <div className="flex flex-col gap-3">
                {isAuthed ? (
                  <Button asChild className="h-16 rounded-2xl text-xl"><Link href="/app" onClick={() => setMenu(false)}>Dashboard</Link></Button>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMenu(false)} className="flex h-14 items-center justify-center rounded-2xl border border-border text-lg font-medium text-foreground">Entrar</Link>
                    <Button asChild className="h-16 rounded-2xl text-xl"><Link href="/login" onClick={() => setMenu(false)}>Começar grátis</Link></Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <section className="container relative pb-16 pt-20 text-center">
        <motion.div initial="hidden" animate="show" variants={fade}>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-semibold backdrop-blur"><Sparkles className="h-3.5 w-3.5 text-primary" /> Novo: previsão de demanda com IA</span>
        </motion.div>
        <motion.h1 initial="hidden" animate="show" custom={1} variants={fade} className="mx-auto mt-6 max-w-4xl font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
          A agenda que <span className="text-gradient">faz seu negócio crescer.</span>
        </motion.h1>
        <motion.p initial="hidden" animate="show" custom={2} variants={fade} className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Gestão completa para barbearias, salões e clínicas de estética: agenda, clientes, financeiro, fidelidade, marketing e IA — com Web e App mobile totalmente integrados.
        </motion.p>
        <motion.div initial="hidden" animate="show" custom={3} variants={fade} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 px-7"><Link href={cta}>Começar grátis <ArrowRight className="h-4 w-4" /></Link></Button>
          <Button asChild size="lg" variant="ghost" className="h-12 px-7"><a href="#recursos">Ver recursos</a></Button>
        </motion.div>
        <p className="mt-4 text-xs text-muted-foreground">14 dias com todos os recursos · Sem cartão de crédito</p>

        <motion.div initial={{ opacity: 0, y: 40, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="mx-auto mt-16 max-w-5xl">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
            <div className="flex items-center gap-1.5 border-b border-border bg-muted/40 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-red-400" /><span className="h-3 w-3 rounded-full bg-accent" /><span className="h-3 w-3 rounded-full bg-secondary" />
              <span className="ml-3 text-xs text-muted-foreground">SmartAgenda — Agenda de hoje</span>
            </div>
            <div className="grid grid-cols-12 text-left">
              <div className="col-span-3 hidden border-r border-border bg-muted/20 p-4 text-sm md:block">{["📅 Agenda","👥 Clientes","✂️ Serviços","💰 Caixa","📊 Relatórios"].map((s) => <div key={s} className="rounded-lg px-2 py-1.5 hover:bg-muted">{s}</div>)}</div>
              <div className="col-span-12 space-y-2 p-5 md:col-span-9">
                {[["09:00","João Silva","Corte + Barba","#10B981"],["10:30","Pedro Santos","Corte Masculino","#1E40AF"],["14:00","Carlos Lima","Barba","#F59E0B"]].map(([h,n,s,c]) => (
                  <div key={h} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"><span className="font-mono text-sm font-semibold text-muted-foreground">{h}</span><span className="h-8 w-1 rounded-full" style={{ background: c as string }} /><div><p className="text-sm font-semibold">{n}</p><p className="text-xs text-muted-foreground">{s}</p></div></div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section id="recursos" className="container py-24">
        <SectionHead eyebrow="Plataforma completa" title="Tudo para gerir e crescer" sub="Do agendamento ao BI, num sistema só — bonito e rápido." />
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Feature className="md:col-span-2" icon={CalendarCheck} title="Agenda inteligente" desc="Diária, semanal e mensal. Arrastar horários, lista de espera, reagendamento e bloqueios. Sincroniza com Google e Outlook." />
          <Feature icon={Users} title="Clientes & fidelidade" desc="Histórico, preferências, aniversários, cashback e avaliações." />
          <Feature icon={Scissors} title="Profissionais" desc="Comissões, metas, folgas, desempenho e especialidades." />
          <Feature icon={Wallet} title="Financeiro completo" desc="Caixa, fluxo, DRE, PIX, cartão e conciliação." className="md:col-span-2" />
          <Feature icon={Megaphone} title="Marketing" desc="WhatsApp, SMS e e-mail. Campanhas, remarketing e clientes inativos." className="md:col-span-2" />
          <Feature icon={BarChart3} title="Business Intelligence" desc="Faturamento, retenção, ociosidade e ranking." />
        </div>
      </section>

      <section id="app" className="relative border-y border-border bg-muted/20 py-24">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"><Smartphone className="h-3.5 w-3.5" /> Web + App integrados</span>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight">Um produto. Dois mundos. Zero divergência.</h2>
            <p className="mt-4 text-muted-foreground">Web e aplicativo mobile compartilham o mesmo backend, as mesmas regras e os mesmos dados. O que você faz no balcão aparece no bolso — em tempo real.</p>
            <ul className="mt-6 space-y-3">
              {[{ i: CalendarCheck, t: "Agenda e clientes sincronizados em tempo real" }, { i: Sparkles, t: "IA: insights, previsões e resumo diário" }, { i: Gift, t: "Fidelidade e cashback no app do cliente" }, { i: Megaphone, t: "Push notifications e lembretes automáticos" }].map(({ i: Icon, t }) => (
                <li key={t} className="flex items-center gap-3 text-sm"><span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>{t}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted-foreground">App disponível a partir do plano <strong className="text-foreground">Professional</strong>.</p>
          </div>
          <div className="mx-auto w-64 rounded-[2rem] border-[6px] border-foreground/10 bg-card p-3 shadow-lift">
            <div className="rounded-[1.5rem] brand-gradient p-4 text-white">
              <div className="flex items-center gap-2 text-sm font-semibold"><BrandMark className="h-5 w-5" /> SmartAgenda</div>
              <p className="mt-4 text-xs text-white/80">Hoje · 12 agendamentos</p>
              <div className="mt-2 space-y-1.5">{[["09:00","Corte + Barba"],["10:30","Corte"],["14:00","Barba"]].map(([h,s]) => <div key={h} className="flex items-center gap-2 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs"><span className="font-mono">{h}</span> {s}</div>)}</div>
              <div className="mt-4 rounded-lg bg-white/15 p-2.5 text-xs"><Sparkles className="mb-1 h-3.5 w-3.5" /> IA: faturamento +12% esta semana 📈</div>
            </div>
          </div>
        </div>
      </section>

      <section id="precos" className="container py-24">
        <SectionHead eyebrow="Preços" title="Comece grátis, evolua quando precisar" sub="De um profissional autônomo a uma rede de franquias." />
        <div className="mt-8 flex items-center justify-center gap-3 text-sm">
          <span className={!yearly ? "font-semibold" : "text-muted-foreground"}>Mensal</span>
          <button onClick={() => setYearly(!yearly)} className="relative h-6 w-11 rounded-full bg-muted"><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-primary transition-all ${yearly ? "left-[22px]" : "left-0.5"}`} /></button>
          <span className={yearly ? "font-semibold" : "text-muted-foreground"}>Anual <span className="text-primary">−2 meses</span></span>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3 xl:grid-cols-5">
          {plans.map((p) => {
            const price = yearly ? Math.round(p.price_yearly / 12) : p.price_monthly;
            return (
              <div key={p.slug} className={`relative flex flex-col rounded-2xl border p-6 ${p.is_featured ? "border-primary shadow-glow" : "border-border bg-card"}`}>
                {p.is_featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full brand-gradient px-3 py-1 text-xs font-semibold text-white">Mais popular</span>}
                <h3 className="font-display text-lg font-bold">{p.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>
                <div className="mt-4 flex items-end gap-1"><span className="font-display text-4xl font-bold">{price === 0 ? "R$0" : `R$${price}`}</span><span className="mb-1 text-xs text-muted-foreground">/mês</span></div>
                <Button asChild className="mt-5" variant={p.is_featured ? "primary" : "ghost"}><Link href={cta}>{p.slug === "free" ? "Começar grátis" : "Assinar"}</Link></Button>
                <ul className="mt-6 space-y-2 text-xs">{p.features.slice(0, 6).map((f) => <li key={f} className="flex gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{f}</li>)}</ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container pb-24">
        <div className="relative overflow-hidden rounded-3xl brand-gradient px-8 py-16 text-center text-white">
          <div className="mb-4 flex justify-center gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-5 w-5 fill-white text-white" />)}</div>
          <h2 className="font-display text-4xl font-bold">Pronto para lotar sua agenda?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">Grátis para começar. 14 dias com todos os recursos ao se cadastrar.</p>
          <Button asChild size="lg" variant="secondary" className="mt-8 h-12 px-8"><Link href={cta}>Criar conta grátis <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
      </section>

      <FeedbackWidget />
      <SiteFooter />
    </div>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={fade} className="mx-auto max-w-2xl text-center">
      <span className="text-sm font-semibold uppercase tracking-wider text-primary">{eyebrow}</span>
      <h2 className="mt-2 font-display text-4xl font-bold tracking-tight">{title}</h2>
      <p className="mt-3 text-muted-foreground">{sub}</p>
    </motion.div>
  );
}
function Feature({ icon: Icon, title, desc, className = "" }: { icon: any; title: string; desc: string; className?: string }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} variants={fade} className={`group rounded-2xl border border-border bg-card p-6 transition hover:border-primary/40 hover:shadow-card ${className}`}>
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary transition group-hover:scale-110"><Icon className="h-5 w-5" /></span>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
    </motion.div>
  );
}
