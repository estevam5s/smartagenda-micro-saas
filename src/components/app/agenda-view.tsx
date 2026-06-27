"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { brl } from "@/lib/utils";
import { createAppointment, setAppointmentStatus } from "@/app/app/actions";
import { APPOINTMENT_STATUS } from "@/lib/constants";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { Plus, ChevronLeft, ChevronRight, Loader2, CalendarCheck, Clock } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

type Appt = { id: string; scheduled_at: string; duration_minutes: number; status: string; notes: string | null; clients: { name: string } | null; services: { name: string } | null; barbers: { id: string; users: { full_name: string } | null } | null };
type Opt = { id: string; name: string };
type Service = Opt & { duration_minutes: number; price: number };
type Barber = { id: string; users: { full_name: string } | null };

const HOURS = Array.from({ length: 14 }, (_, i) => 8 + i); // 08:00–21:00

export function AgendaView({ date, appointments, clients, services, barbers }: { date: string; appointments: Appt[]; clients: Opt[]; services: Service[]; barbers: Barber[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ client_id: "", barber_id: "", service_id: "", time: "09:00", notes: "" });

  function shiftDay(delta: number) {
    const d = new Date(date + "T00:00:00"); d.setDate(d.getDate() + delta);
    router.push(`/app/agenda?date=${d.toISOString().slice(0, 10)}`);
  }

  async function save() {
    if (!form.client_id || !form.barber_id || !form.service_id) return toast.error("Preencha cliente, profissional e serviço.");
    const svc = services.find((s) => s.id === form.service_id);
    const scheduled_at = new Date(`${date}T${form.time}:00`).toISOString();
    setSaving(true);
    try {
      await createAppointment({ client_id: form.client_id, barber_id: form.barber_id, service_id: form.service_id, scheduled_at, duration_minutes: svc?.duration_minutes ?? 30, notes: form.notes });
      toast.success("Agendamento criado!"); setOpen(false); setForm({ client_id: "", barber_id: "", service_id: "", time: "09:00", notes: "" }); router.refresh();
    } catch (e: any) { toast.error(e.message); } finally { setSaving(false); }
  }

  const dayLabel = format(new Date(date + "T00:00:00"), "EEEE, d 'de' MMMM", { locale: ptBR });

  return (
    <div>
      <PageHeader title="Agenda" subtitle={dayLabel}
        action={<div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => shiftDay(-1)}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => router.push("/app/agenda")}>Hoje</Button>
          <Button variant="ghost" size="icon" onClick={() => shiftDay(1)}><ChevronRight className="h-4 w-4" /></Button>
          <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Agendar</Button>
        </div>} />

      <div className="p-6">
        {appointments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center"><CalendarCheck className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">Nenhum agendamento neste dia</p><Button className="mt-4" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Criar agendamento</Button></div>
        ) : (
          <div className="space-y-1">
            {HOURS.map((h) => {
              const slot = appointments.filter((a) => new Date(a.scheduled_at).getHours() === h);
              return (
                <div key={h} className="flex gap-3">
                  <div className="w-14 shrink-0 pt-2 text-right text-xs font-mono text-muted-foreground">{String(h).padStart(2, "0")}:00</div>
                  <div className="flex-1 space-y-1.5 border-l border-border pl-3 pb-2">
                    {slot.length === 0 && <div className="h-6" />}
                    {slot.map((a) => {
                      const st = APPOINTMENT_STATUS.find((s) => s.id === a.status)!;
                      return (
                        <div key={a.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3" style={{ borderLeftColor: st.color, borderLeftWidth: 3 }}>
                          <div className="flex-1">
                            <div className="flex items-center gap-2"><span className="text-sm font-semibold">{a.clients?.name || "Cliente"}</span><span className="text-xs text-muted-foreground">{format(new Date(a.scheduled_at), "HH:mm")} · {a.duration_minutes}min</span></div>
                            <p className="text-xs text-muted-foreground">{a.services?.name} · {a.barbers?.users?.full_name || "Profissional"}</p>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: `${st.color}1a`, color: st.color }}>{st.label}</DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {APPOINTMENT_STATUS.map((s) => <DropdownMenuItem key={s.id} onClick={() => start(async () => { await setAppointmentStatus(a.id, s.id); router.refresh(); })}><span className="h-2 w-2 rounded-full" style={{ background: s.color }} /> {s.label}</DropdownMenuItem>)}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Novo agendamento</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Cliente</Label>
              <select value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm">
                <option value="">Selecione</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {clients.length === 0 && <p className="text-xs text-muted-foreground">Cadastre clientes primeiro em Clientes.</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Profissional</Label>
                <select value={form.barber_id} onChange={(e) => setForm({ ...form, barber_id: e.target.value })} className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm">
                  <option value="">Selecione</option>{barbers.map((b) => <option key={b.id} value={b.id}>{b.users?.full_name || "Profissional"}</option>)}
                </select>
              </div>
              <div className="space-y-1.5"><Label>Horário</Label><Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Serviço</Label>
              <select value={form.service_id} onChange={(e) => setForm({ ...form, service_id: e.target.value })} className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm">
                <option value="">Selecione</option>{services.map((s) => <option key={s.id} value={s.id}>{s.name} · {brl(s.price)} · {s.duration_minutes}min</option>)}
              </select>
            </div>
            <div className="space-y-1.5"><Label>Observações</Label><Textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Opcional" /></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Agendar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
