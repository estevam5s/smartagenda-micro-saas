import { Suspense } from "react";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { BrandMark } from "@/components/auth/brand-mark";
import { CalendarCheck, Smartphone, Sparkles, Users } from "lucide-react";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden brand-gradient p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22><path d=%22M0 .5H40M.5 0V40%22 stroke=%22white%22 stroke-opacity=%22.07%22/></svg>')]" />
        <Link href="/" className="relative z-10 flex items-center gap-2.5 font-display text-2xl font-bold">
          <BrandMark className="h-8 w-8" /> SmartAgenda
        </Link>
        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-4xl font-bold leading-[1.1]">Sua agenda inteligente, no balcão e no bolso.</h2>
          <p className="mt-4 text-white/85">Gestão completa para barbearias, salões e clínicas — Web e App totalmente integrados.</p>
          <ul className="mt-8 space-y-3 text-sm text-white/90">
            {[
              { icon: CalendarCheck, t: "Agenda diária, semanal e mensal com lembretes" },
              { icon: Smartphone, t: "Aplicativo mobile sincronizado em tempo real" },
              { icon: Sparkles, t: "IA: previsão de demanda, faturamento e churn" },
              { icon: Users, t: "Clientes, fidelidade, cashback e marketing" },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/15"><Icon className="h-4 w-4" /></span>{t}</li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-xs text-white/70">© {new Date().getFullYear()} SmartAgenda · SaaS</p>
      </div>
      <div className="flex items-center justify-center bg-background p-6 lg:p-12">
        <Suspense><AuthForm /></Suspense>
      </div>
    </div>
  );
}
