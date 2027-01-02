"use server";

import { requireTenant } from "@/lib/data/context";
import { revalidatePath } from "next/cache";

// ---------- Clientes ----------
export async function upsertClient(input: { id?: string; name: string; phone?: string; email?: string; is_vip?: boolean; notes?: string }) {
  const { tenant, supabase } = await requireTenant();
  const row = { tenant_id: tenant.id, name: input.name || "Sem nome", phone: input.phone || null, email: input.email || null, is_vip: input.is_vip ?? false, notes: input.notes || null };
  const { error } = input.id ? await supabase.from("clients").update(row).eq("id", input.id) : await supabase.from("clients").insert(row);
  if (error) throw new Error(error.message);
  revalidatePath("/app/clientes");
}
export async function deleteClient(id: string) {
  const { supabase } = await requireTenant();
  await supabase.from("clients").delete().eq("id", id);
  revalidatePath("/app/clientes");
}

// ---------- Serviços ----------
export async function upsertService(input: { id?: string; name: string; price: number; duration_minutes: number; category?: string; is_active?: boolean }) {
  const { tenant, supabase } = await requireTenant();
  const row = { tenant_id: tenant.id, name: input.name || "Serviço", price: input.price ?? 0, duration_minutes: input.duration_minutes ?? 30, category: input.category || null, is_active: input.is_active ?? true };
  const { error } = input.id ? await supabase.from("services").update(row).eq("id", input.id) : await supabase.from("services").insert(row);
  if (error) throw new Error(error.message);
  revalidatePath("/app/servicos");
}
export async function deleteService(id: string) {
  const { supabase } = await requireTenant();
  await supabase.from("services").delete().eq("id", id);
  revalidatePath("/app/servicos");
}

// ---------- Agendamentos ----------
export async function createAppointment(input: { client_id: string; barber_id: string; service_id: string; scheduled_at: string; duration_minutes: number; notes?: string }) {
  const { tenant, user, supabase } = await requireTenant();
  const { error } = await supabase.from("appointments").insert({
    tenant_id: tenant.id, client_id: input.client_id, barber_id: input.barber_id, service_id: input.service_id,
    scheduled_at: input.scheduled_at, duration_minutes: input.duration_minutes, notes: input.notes || null, created_by: user.id,
  });
  if (error) throw new Error(error.message.includes("idx_appointments_no_conflicts") ? "Já existe um agendamento para este profissional neste horário." : error.message);
  revalidatePath("/app/agenda");
}
export async function setAppointmentStatus(id: string, status: string) {
  const { supabase } = await requireTenant();
  await supabase.from("appointments").update({ status }).eq("id", id);
  revalidatePath("/app/agenda");
}

// ---------- Profissionais ----------
export async function updateBarber(id: string, input: { specialty?: string; commission_rate?: number; monthly_goal?: number; is_active?: boolean }) {
  const { supabase } = await requireTenant();
  await supabase.from("barbers").update({
    specialty: input.specialty ?? null,
    commission_rate: input.commission_rate ?? 0,
    monthly_goal: input.monthly_goal ?? 0,
    is_active: input.is_active ?? true,
  }).eq("id", id);
  revalidatePath("/app/profissionais");
}
