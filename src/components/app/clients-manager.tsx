"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { brl } from "@/lib/utils";
import { upsertClient, deleteClient } from "@/app/app/actions";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Search, Users, Star } from "lucide-react";

type Client = { id: string; name: string; phone: string | null; email: string | null; is_vip: boolean; loyalty_points: number; total_spent: number; notes: string | null };

export function ClientsManager({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Partial<Client> | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = clients.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()) || c.phone?.includes(q));

  async function save() {
    if (!editing?.name) return toast.error("Informe o nome");
    setSaving(true);
    try {
      await upsertClient({ id: editing.id, name: editing.name!, phone: editing.phone ?? "", email: editing.email ?? "", is_vip: editing.is_vip ?? false, notes: editing.notes ?? "" });
      toast.success("Cliente salvo"); setEditing(null); router.refresh();
    } catch (e: any) { toast.error(e.message); } finally { setSaving(false); }
  }

  return (
    <div>
      <PageHeader title="Clientes" subtitle={`${clients.length} cadastrados`} action={<Button size="sm" onClick={() => setEditing({ is_vip: false })}><Plus className="h-4 w-4" /> Novo cliente</Button>} />
      <div className="p-6">
        <div className="relative mb-4 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome ou telefone..." className="pl-9" />
        </div>
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center"><Users className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-semibold">{q ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}</p></div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground"><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Contato</th><th className="px-4 py-3">Pontos</th><th className="px-4 py-3">Total gasto</th><th className="px-4 py-3"></th></tr></thead>
              <tbody className="divide-y divide-border">
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="font-medium">{c.name}</span>{c.is_vip && <Badge variant="warning"><Star className="mr-0.5 h-3 w-3" />VIP</Badge>}</div></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{c.phone}{c.email && <><br />{c.email}</>}</td>
                    <td className="px-4 py-3"><Badge variant="secondary">{c.loyalty_points} pts</Badge></td>
                    <td className="px-4 py-3 font-semibold">{brl(c.total_spent)}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setEditing(c)} className="rounded p-1 text-muted-foreground hover:text-primary"><Pencil className="h-3.5 w-3.5" /></button>
                      <button onClick={() => start(async () => { if (confirm("Excluir cliente?")) { await deleteClient(c.id); router.refresh(); toast.success("Excluído"); } })} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? "Editar cliente" : "Novo cliente"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Nome</Label><Input value={editing?.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Nome do cliente" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Telefone</Label><Input value={editing?.phone ?? ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} placeholder="(11) 99999-9999" /></div>
              <div className="space-y-1.5"><Label>E-mail</Label><Input value={editing?.email ?? ""} onChange={(e) => setEditing({ ...editing, email: e.target.value })} placeholder="email@..." /></div>
            </div>
            <div className="space-y-1.5"><Label>Observações</Label><Textarea rows={2} value={editing?.notes ?? ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} placeholder="Preferências, alergias..." /></div>
            <div className="flex items-center gap-2"><Switch checked={editing?.is_vip ?? false} onCheckedChange={(v) => setEditing({ ...editing, is_vip: v })} /><Label>Cliente VIP</Label></div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button><Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
