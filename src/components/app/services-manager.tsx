"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { brl } from "@/lib/utils";
import { upsertService, deleteService } from "@/app/app/actions";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Scissors, Clock } from "lucide-react";

type Service = { id: string; name: string; price: number; duration_minutes: number; category: string | null; is_active: boolean };

export function ServicesManager({ services }: { services: Service[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [editing, setEditing] = useState<Partial<Service> | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!editing?.name) return toast.error("Informe o nome");
    setSaving(true);
    try {
      await upsertService({ id: editing.id, name: editing.name!, price: Number(editing.price) || 0, duration_minutes: Number(editing.duration_minutes) || 30, category: editing.category ?? "", is_active: editing.is_active ?? true });
      toast.success("Serviço salvo"); setEditing(null); router.refresh();
    } catch (e: any) { toast.error(e.message); } finally { setSaving(false); }
  }

  return (
    <div>
      <PageHeader title="Serviços" subtitle={`${services.length} cadastrados`} action={<Button size="sm" onClick={() => setEditing({ is_active: true, duration_minutes: 30, price: 0 })}><Plus className="h-4 w-4" /> Novo serviço</Button>} />
      <div className="p-6">
        {services.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center"><Scissors className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">Nenhum serviço cadastrado</p></div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <div key={s.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between">
                  <div><div className="flex items-center gap-2"><p className="font-semibold">{s.name}</p>{!s.is_active && <Badge variant="destructive">Inativo</Badge>}</div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" /> {s.duration_minutes} min{s.category && ` · ${s.category}`}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing(s)} className="rounded p-1 text-muted-foreground hover:text-primary"><Pencil className="h-3.5 w-3.5" /></button>
                    <button onClick={() => start(async () => { if (confirm("Excluir serviço?")) { await deleteService(s.id); router.refresh(); } })} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <p className="mt-2 font-display text-xl font-bold text-primary">{brl(s.price)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? "Editar serviço" : "Novo serviço"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Nome</Label><Input value={editing?.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Corte Masculino" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Preço (R$)</Label><Input type="number" step="0.01" value={editing?.price ?? 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Duração (min)</Label><Input type="number" value={editing?.duration_minutes ?? 30} onChange={(e) => setEditing({ ...editing, duration_minutes: Number(e.target.value) })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Categoria</Label><Input value={editing?.category ?? ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="Cabelo, Barba..." /></div>
            <div className="flex items-center gap-2"><Switch checked={editing?.is_active ?? true} onCheckedChange={(v) => setEditing({ ...editing, is_active: v })} /><Label>Ativo</Label></div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button><Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
