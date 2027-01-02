<div align="center">

<img src="public/brand-logo.png" alt="SmartAgenda" width="130" />

# SmartAgenda — Agendamento e Gestão para Negócios de Serviço

**Agenda online, profissionais, vendas, fidelidade, financeiro e relatórios — gestão para barbearias, salões e clínicas de estética, com assistente de IA e app mobile.**

O **SmartAgenda** é a plataforma **web** de agendamento e gestão para negócios de serviço (barbearias, salões, clínicas de estética): organiza **agenda** e **profissionais**, controla **vendas**, **fidelidade** e **financeiro**, gera **relatórios** e tem **assistente de IA** — com API mobile para o app companheiro.

🔗 **Produção:** [smart-agenda-micro-saas.vercel.app](https://smart-agenda-micro-saas.vercel.app)

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind_CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Radix_UI](https://img.shields.io/badge/Radix_UI-161618?style=for-the-badge&logo=radixui&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![IA](https://img.shields.io/badge/IA-8A2BE2?style=for-the-badge&logo=openai&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

</div>

---

## 🎯 O que é o SmartAgenda

Um SaaS de **agendamento + gestão** para o setor de beleza/estética: marca horários, organiza a equipe, controla vendas e fidelidade e mede resultados — com IA e app mobile integrados.

## 👥 Para quem serve

- **Barbearias, salões e clínicas de estética**.
- Profissionais autônomos que agendam clientes.
- Quem quer **agenda + vendas + fidelidade** e um **app mobile**.

## ✨ Funcionalidades

- **Agenda e profissionais** — (`/app`, `/app/profissionais`)
- **Vendas e fidelidade** — (`/app/vendas`, `/app/fidelidade`)
- **Financeiro e relatórios** — (`/app/financeiro`, `/app/relatorios`)
- **Assistente de IA** — (`/app/assistente`, `/api/ai/chat`)
- **App mobile** — API dedicada (`/api/mobile/v1/me`, `/api/mobile/v1/sync`)
- **Onboarding e admin** — (`/onboarding`, `/admin`)

## 📱 App mobile

A API `/api/mobile/v1/*` alimenta o app mobile companheiro (React Native/Expo), sincronizando agenda, clientes e vendas com a plataforma web.

## 🧰 Stack tecnológica

- **Next.js** (App Router) · **React** · **TypeScript**
- **Tailwind CSS** + **Radix UI**
- **Supabase** (Postgres, Auth, RLS)
- **IA** (`/api/ai/chat`) · **Stripe** · API **mobile** · **Vercel**

## 🧭 Rotas principais

- **Público**: `/`, `/login`, `/reset-password`, `/onboarding`, `/legal/[doc]`
- **App**: `/app`, `/app/profissionais`, `/app/vendas`, `/app/fidelidade`, `/app/financeiro`, `/app/relatorios`, `/app/assistente`, `/app/settings`
- **Admin**: `/admin`
- **API**: `/api/ai/chat`, `/api/mobile/v1/me`, `/api/mobile/v1/sync`, `/api/stripe/{checkout,webhook,portal}`

## 🔐 Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
AI_API_KEY=...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## ▶️ Como rodar localmente

```bash
npm install\ncp .env.example .env.local   # preencha as variáveis\nnpm run dev
```

## 📜 Scripts

| Script | Ação |\n|---|---|\n| `npm run dev` | desenvolvimento |\n| `npm run build` | build de produção |\n| `npm run start` | sobe o build |\n| `npm run lint` | lint |

## 🛡️ Segurança

- Autenticação e isolamento de dados por conta (RLS no Supabase).\n- Webhooks de pagamento assinados; chave `service_role` restrita ao servidor.\n- 2FA quando disponível e boas práticas de headers/CSP.

## 🗺️ Roadmap

- Lembretes automáticos de horário
- Pagamento no agendamento
- Comissão por profissional
- Marketing e campanhas de fidelidade

## 📄 Licença

Projeto proprietário. Todos os direitos reservados ao autor.

---

<div align="center">
Feito com ❤ · <a href="https://smart-agenda-micro-saas.vercel.app">smart-agenda-micro-saas.vercel.app</a>
</div>
