export const APP = {
  name: "SmartAgenda",
  tagline: "A agenda inteligente para barbearias, salões e clínicas de estética.",
  description:
    "Plataforma completa de gestão para barbearias, salões e clínicas: agenda, clientes, profissionais, financeiro, fidelidade, marketing e IA — Web e App integrados.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://smart-agenda-micro-saas.vercel.app",
  email: "contato@estevamsouza.com.br",
} as const;

export type PlanSlug = "free" | "starter" | "professional" | "business" | "enterprise";

export const PLAN_RANK: Record<PlanSlug, number> = { free: 0, starter: 1, professional: 2, business: 3, enterprise: 4 };

/** Planos que liberam o app mobile + sincronização + push + IA. */
export const APP_UNLOCK_PLANS: PlanSlug[] = ["professional", "business", "enterprise"];

export type PlanLimits = {
  units: number; users: number; clients: number; appointments_month: number; ai_actions: number; mobile_app: boolean;
};

export const APPOINTMENT_STATUS = [
  { id: "scheduled", label: "Agendado", color: "#1E40AF" },
  { id: "confirmed", label: "Confirmado", color: "#10B981" },
  { id: "in_progress", label: "Em andamento", color: "#F59E0B" },
  { id: "completed", label: "Concluído", color: "#059669" },
  { id: "cancelled", label: "Cancelado", color: "#EF4444" },
  { id: "no_show", label: "Não compareceu", color: "#6B7280" },
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUS)[number]["id"];

export const PAYMENT_METHODS = [
  { id: "cash", label: "Dinheiro" },
  { id: "pix", label: "PIX" },
  { id: "credit_card", label: "Crédito" },
  { id: "debit_card", label: "Débito" },
  { id: "other", label: "Outro" },
] as const;
