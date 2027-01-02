"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { updateSetting } from "@/app/admin/actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
export function SettingsEditor({ settingKey, value }: { settingKey: string; value: any }) {
  const [text, setText] = useState(JSON.stringify(value, null, 2)); const [saving, setSaving] = useState(false);
  async function save() { let p; try { p = JSON.parse(text); } catch { return toast.error("JSON inválido"); } setSaving(true); try { await updateSetting(settingKey, p); toast.success("Salvo"); } catch (e: any) { toast.error(e.message); } finally { setSaving(false); } }
  return <div className="space-y-3"><Textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className="font-mono text-xs" /><div className="flex justify-end"><Button size="sm" onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}</Button></div></div>;
}
