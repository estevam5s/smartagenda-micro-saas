import { cn } from "@/lib/utils";
export function AdminHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border px-8 py-5"><div><h1 className="font-display text-xl font-bold tracking-tight">{title}</h1>{subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}</div>{action}</div>;
}
export function StatCard({ label, value, icon: Icon, hint, trend }: { label: string; value: string | number; icon: any; hint?: string; trend?: string }) {
  return <div className="rounded-xl border border-border bg-card p-5"><div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">{label}</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span></div><p className="mt-3 font-display text-3xl font-bold">{value}</p>{(hint || trend) && <p className="mt-1 text-xs text-muted-foreground">{trend && <span className="text-secondary">{trend} </span>}{hint}</p>}</div>;
}
export function Panel({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-border bg-card", className)}>{title && <div className="border-b border-border px-5 py-3 font-semibold">{title}</div>}<div className="p-5">{children}</div></div>;
}
export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return <div className="overflow-x-auto rounded-xl border border-border bg-card"><table className="w-full text-sm"><thead><tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead><tbody className="divide-y divide-border">{children}</tbody></table></div>;
}
export function EmptyState({ children }: { children: React.ReactNode }) { return <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">{children}</div>; }
