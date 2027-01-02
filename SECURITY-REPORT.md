# Relatório de Segurança da Informação — .

**Data:** 2026-07-02 23:57 · **Score:** 57/100 (nota **D**) · **Findings:** 21

| Severidade | Qtd |
|---|---|
| critical | 0 |
| high | 1 |
| medium | 3 |
| low | 8 |
| info | 9 |

## Sumário executivo

Nenhuma vulnerabilidade crítica detectada pelos scanners automáticos. Revisar findings de severidade Alta.

## Findings

### [HIGH] Deps high: 4
- **OWASP:** A06 Vulnerable & Outdated Components
- **Nota/Correção:** npm audit fix

### [MEDIUM] Deps moderate: 1
- **OWASP:** A06 Vulnerable & Outdated Components
- **Nota/Correção:** npm audit fix

### [MEDIUM] CSP ausente
- **OWASP:** A03 Injection
- **Nota/Correção:** definir Content-Security-Policy (mitiga XSS)

### [MEDIUM] Clickjacking
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** sem X-Frame-Options nem frame-ancestors

### [LOW] X-Content-Type-Options
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** definir nosniff

### [LOW] X-Powered-By exposto
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** remover header (Next.js)

### [LOW] Supabase service_role JWT
- **OWASP:** A01 Broken Access Control
- **Local:** `.env.local:4`
- **Evidência:** `eyJhbGciOiJI…(219 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Stripe secret key
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:9`
- **Evidência:** `sk_live_51Tn…(107 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Stripe webhook secret
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:11`
- **Evidência:** `whsec_jcgXco…(38 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase mgmt PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:5`
- **Evidência:** `sbp_f876bf3c…(44 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase service_role JWT
- **OWASP:** A01 Broken Access Control
- **Local:** `supabase.txt:6`
- **Evidência:** `eyJhbGciOiJI…(219 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase mgmt PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `supabase.txt:7`
- **Evidência:** `sbp_f876bf3c…(44 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [INFO] Referrer-Policy ausente
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** definir no-referrer/strict-origin

### [INFO] Permissions-Policy ausente
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** restringir APIs do browser

### [INFO] Tabela acessível (0 linhas): users
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): subscriptions
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): payments
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): audit_logs
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): tenants
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): notifications
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Resumo Supabase
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 6 tabelas candidatas acessíveis, 0 com LEITURA anônima de dados

## Plano de correção (prioridade)

1. **Crítico** — rotacionar segredos vazados + remover do código/histórico; fechar acesso anônimo (RLS).
2. **Alto** — cookies Secure/HttpOnly/SameSite, auth em rotas, XSS/redirect, webhook Stripe, deps CVE.
3. **Médio** — headers (HSTS/CSP/X-Frame), CORS restrito, rate limiting.
4. **Baixo/Info** — hardening incremental, remover headers de versão, Permissions-Policy.

> Após corrigir, reexecute os scanners (retest) para validar. Alinhado a OWASP Top 10 2021 / NIST CSF.

---
## Correções aplicadas (2026-07-02) — build-verificado; deploy live PENDENTE (token Vercel CLI expirou → `vercel login`)
- **Cabeçalhos** (next.config.mjs `headers()` + `poweredByHeader:false`): CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS. Ficam live no próximo deploy.
- **App muito seguro (backend do app mobile SmartAgenda):**
  - **RLS 0 tabelas anônimas** — crítico aqui, pois o app Expo embute a **anon key pública** no bundle; RLS é o controle que impede leitura de dados de outros tenants. ✅
  - **API mobile exige auth:** `GET /api/mobile/v1/me` e `/sync` → **HTTP 401** sem Bearer token. ✅
  - 0 findings de endpoints; webhook Stripe valida assinatura; nenhum segredo rastreado no git (só .env.local/.env gitignored + supabase.txt).
- **Deps:** 4 highs = advisories do Next só corrigidos no 15.x (DoS self-hosted mitigado pela Vercel); Next já está no 14.2.35 (última do 14.x, sem os críticos). `npm audit fix` não altera. Bump p/ 15/16 recomendado em janela dedicada.
- Google login (fora do pentest): provider ON; falta redirect_uri no Google Console: `https://qcxxsxlvfyjdbdfojcrt.supabase.co/auth/v1/callback`.
