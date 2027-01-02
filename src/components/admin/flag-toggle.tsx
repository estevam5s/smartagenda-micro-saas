"use client";
import { useState, useTransition } from "react";
import { Switch } from "@/components/ui/switch";
import { toggleFlag } from "@/app/admin/actions";
export function FlagToggle({ flag }: { flag: { key: string; description: string; is_enabled: boolean } }) {
  const [on, setOn] = useState(flag.is_enabled); const [, start] = useTransition();
  return <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"><div><p className="font-medium">{flag.key}</p><p className="text-sm text-muted-foreground">{flag.description}</p></div><Switch checked={on} onCheckedChange={(v) => { setOn(v); start(() => toggleFlag(flag.key, v)); }} /></div>;
}
