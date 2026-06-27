# 💰 Plano de Preços — SmartAgenda

Plataforma SaaS multi-tenant de gestão para barbearias, salões, clínicas de estética, spas e franquias.
Web + App mobile integrados. **Moeda:** BRL · **Trial:** 14 dias com todos os recursos · **Reembolso:** 7 dias.
Cobrança via Stripe (conta 3). Anual com 2 meses grátis.

## Tabela de planos

| Recurso | Free | Starter | Professional | Business | Enterprise |
|---|---|---|---|---|---|
| **Preço mensal** | R$0 | **R$49** | **R$97** | R$197 | R$397 |
| **Preço anual (mês)** | R$0 | R$41 | R$81 | R$164 | R$331 |
| Sistema Web | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Aplicativo Mobile** | — | — | ✅ | ✅ | ✅ |
| Agenda online (link público) | — | ✅ | ✅ | ✅ | ✅ |
| Profissionais | 1 | Ilimitados | Ilimitados | Ilimitados | Ilimitados |
| Clientes | 50 | Ilimitados | Ilimitados | Ilimitados | Ilimitados |
| Agendamentos/mês | 100 | Ilimitados | Ilimitados | Ilimitados | Ilimitados |
| Sincronização em tempo real | — | — | ✅ | ✅ | ✅ |
| Push notifications | — | — | ✅ | ✅ | ✅ |
| Financeiro e comissões | — | — | ✅ | ✅ | ✅ |
| Fidelidade e cashback | — | — | ✅ | ✅ | ✅ |
| IA (insights/previsões) | 10/mês | 50/mês | 1.000/mês | Ilimitada | Ilimitada |
| Múltiplas unidades | — | — | — | ✅ (até 10) | Ilimitadas |
| Marketing (WhatsApp/SMS/Email) | — | — | — | ✅ | ✅ |
| BI avançado | Básico | Básico | ✅ | ✅ | ✅ |
| Franquias e redes | — | — | — | — | ✅ |
| API REST + Webhooks | — | — | — | ✅ | ✅ |
| Integrações (Zapier/Make/n8n) | — | — | — | — | ✅ |
| White Label | — | — | — | — | ✅ |
| Suporte | Comunidade | E-mail | Prioritário | Prioritário | SLA dedicado |

## Estratégia de monetização

- **App mobile é o gancho do upgrade**: Free e Starter rodam só na Web. O **aplicativo, a sincronização
  em tempo real, o push e a IA avançada** só liberam a partir do **Professional (R$97)** — o plano-âncora,
  marcado como "Mais popular". É o que separa "ter um sistema" de "ter o negócio no bolso".
- **Trial de 14 dias no Professional**: todo novo tenant experimenta Web + App + IA. Sem assinar, cai para
  os limites do Free (sem app, 10 ações de IA/mês, 50 clientes).
- **Expansão por unidade/rede**: Business (múltiplas unidades + marketing) e Enterprise (franquias + API +
  white label) crescem com o cliente.
- **Web e Mobile, mesmo backend**: zero divergência de regras. O app consome as APIs do SaaS
  (`/api/mobile/v1/me` e `/sync`) e respeita o gating de plano — quem não é Professional+ não acessa o app.
- **Anual com 2 meses grátis** melhora LTV. **Reembolso de 7 dias** remove atrito.

### Posicionamento competitivo
- vs **Fresha** (comissão por agendamento) e **Booksy** (mensalidade + add-ons): SmartAgenda é preço fixo
  previsível em BRL, com app próprio incluso no Pro e IA nativa.
- vs **agenda no caderno/WhatsApp**: tudo integrado, com lembretes automáticos e BI.

## Add-ons (roadmap)
- **Pacotes extras de IA**, **unidades adicionais** no Business, **SMS avulso**, **white label** standalone.
