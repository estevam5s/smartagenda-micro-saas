# 🎨 Design System — SmartAgenda

Identidade visual única para **Web e Mobile**. Prioridade máxima. O usuário deve sentir que o site e o
app são o mesmo produto. A paleta espelha o app mobile (`apps/SmartAgenda/constants/colors.ts`).

## Marca & paleta
- **Primária (azul):** `#1E40AF` — ações, links, destaque de marca. Hover: `#1E3A8A`.
- **Secundária (verde):** `#10B981` — sucesso, confirmações, métricas positivas.
- **Acento (âmbar):** `#F59E0B` — avisos, badges, "em andamento".
- **Erro:** `#EF4444`. **Canvas:** `#F9FAFB`. **Superfície:** `#FFFFFF`. **Texto:** `#111827` / `#6B7280`.
- Modo escuro incluso (azul mais luminoso `#3B82F6`, superfícies escuras).

## Tipografia
- **Corpo:** Inter (`--font-sans`). **Display/títulos:** Sora (`--font-display`).
- Mobile usa a fonte do sistema; ambos compartilham o mesmo tom (limpo, moderno, alto contraste).

## Forma & elevação
- Raio: cards 16px (`rounded-xl`), inputs/botões 12px. Botões com `active:scale-[0.97]`.
- Sombras whisper-soft em camadas (`shadow-card`, `shadow-lift`, `shadow-glow`).
- Status de agendamento com cores semânticas (ver `APPOINTMENT_STATUS` em `lib/constants.ts`),
  idênticas no app e na web.

## Componentes
shadcn/ui adaptado: Button (primary/secondary/accent/ghost/soft/destructive), Input, Card, Dialog,
Dropdown, Tabs, Badge, Switch, Progress, Avatar, Sonner. Ícones **lucide** (web e mobile).

## Motion & experiência premium
framer-motion (scroll reveal, fade-up), glassmorphism na navbar, gradiente de marca animado, skeleton
shimmer, empty states premium. Respeita `prefers-reduced-motion`. Nunca compromete FPS.

## Princípio Web↔Mobile
Mesma paleta, mesmos status, mesmos ícones, mesmas regras (no backend). Nada deve parecer "dois produtos".
