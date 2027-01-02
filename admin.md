# 🛡️ Painel Administrativo — SmartAgenda

Rota `/admin`. Acesso restrito a `users.platform_role IN ('admin','superadmin')` (via `requireAdmin()` + RLS
`is_platform_admin()`). **2FA por Telegram** (gateway SecSaaS) para o e-mail admin. Mesmo Design System.

## Módulos (17)
1. **Dashboard** — KPIs (empresas, receita, assinaturas, IA, usuários, agendamentos, conversão, apps liberados).
2. **Empresas** — tenants, plano, segmento, tipo.
3. **Franquias** — redes e royalties.
4. **Usuários** — papel no tenant + papel de plataforma.
5. **Planos** — catálogo sincronizado com Stripe (inclui flag de app mobile).
6. **Assinaturas** — status, ciclo, renovação, cancelamentos.
7. **Pagamentos (Stripe)** — transações, receita líquida, reembolsos.
8. **Analytics** — séries de crescimento (empresas/agendamentos).
9. **Inteligência Artificial** — uso por funcionalidade e empresa.
10. **Logs** — execuções de cron/processos.
11. **Auditoria** — eventos sensíveis (audit_logs).
12. **Integrações** — WhatsApp, Calendars, Stripe, Mercado Pago, Firebase, Expo, Zapier/Make/n8n, API, MCP.
13. **Push Notifications** — dispositivos (Expo/FCM/APNs).
14. **Aplicativos** — versões e contrato de integração Web↔Mobile (`/api/mobile/v1/me` e `/sync`).
15. **Monitoramento** — saúde dos serviços (DB, Stripe, IA, API mobile).
16. **Feature Flags** — liga/desliga funcionalidades (app, IA, marketing, fidelidade, multi-unidade).
17. **Configurações** — parâmetros globais (branding, billing, IA) em JSON.

## Segurança
- Páginas server-side com service_role atrás de `requireAdmin()`. RLS admin-only via `is_platform_admin()`.
- 2FA aditivo (degrade gracioso). Credencial admin: contato@estevamsouza.com.br.
