# 📅 SmartAgenda — SaaS de Gestão para Barbearias, Salões e Clínicas

Plataforma **multi-tenant** com **Web e App mobile integrados** (mesmo backend, mesmas regras).
Agenda, clientes, profissionais, serviços, produtos, financeiro, fidelidade, marketing, BI e IA.

🔗 **Produção:** https://smart-agenda-micro-saas.vercel.app
📱 **App:** `apps/SmartAgenda` (Expo/React Native) — consome este backend.

## Stack
- **Next.js 14** (App Router, RSC) · **TypeScript** · **Tailwind** + shadcn/ui (paleta do app)
- **Supabase** (Postgres 17, Auth, Storage, RLS multi-tenant, pgvector, pg_cron) — **schema superset
  compatível com o app**
- **Stripe** (assinaturas, trial 14d, reembolso 7d, webhooks, portal) — conta 3
- **IA**: Anthropic/OpenAI (assistente com contexto do negócio)

## Arquitetura Web↔Mobile (fonte única de verdade)
O app e a web compartilham o **mesmo Supabase** e as **mesmas regras** (no backend). O app consome:
- `GET /api/mobile/v1/me` → perfil + tenant + plano efetivo + `mobile_unlocked` (Professional+)
- `GET /api/mobile/v1/sync?since=ISO` → clientes, serviços, produtos, profissionais, agenda
O backend é a fonte oficial de auth, dados, assinaturas e regras — **zero divergência**.

## Multi-tenant
`tenants` (compatível com o app) → `franchises` → `units`; `users.tenant_id` + `role` + `platform_role`.
RLS via `get_user_tenant_id()` (mesma função do app) e `is_platform_admin()`.

## Documentação
- [`DESIGN.md`](./DESIGN.md) · [`admin.md`](./admin.md) · [`plano-preco.md`](./plano-preco.md)
- [`supabase/schema.sql`](./supabase/schema.sql) — schema superset · [`supabase/cron.sql`](./supabase/cron.sql)

## Desenvolvimento
```bash
npm install && cp .env.example .env.local && npm run dev
```
