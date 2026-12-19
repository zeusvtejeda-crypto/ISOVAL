# Arquitectura

```
iPhone (PWA / Atajos / Siri) ──Tailscale (WireGuard)──► iMac
                                                         ├─ gateway :8787 (127.0.0.1) cola SQLite + bitácora + auth Bearer
                                                         ├─ worker  → OpenCode (código) / FFmpeg (video) / borradores
                                                         ├─ n8n :5678 (127.0.0.1) automatizaciones 06:30–23:00 America/Mazatlan
                                                         └─ PostgreSQL :5432 (127.0.0.1) finanzas/inventario por empresa
```
- **Acceso remoto:** Tailscale en iMac y iPhone y `tailscale serve --https=443 localhost:8787` (HTTPS con certificado real, sin abrir puertos). Alternativa: Cloudflare Tunnel + Access. **Nunca** exponer 5432/5678/terminal.
- **Si el iMac está apagado:** la PWA guarda los comandos en una cola local y los reenvía al reconectar; el gateway los guarda hasta que el worker los tome.
- **Aprobación humana:** todo movimiento financiero queda `awaiting_approval`; el worker solo recibe trabajos `queued`.
- **Presupuesto $0:** todo es local/gratuito; ningún handler gasta créditos (Flow, APIs) sin tu aprobación.

## Puesta en marcha en el iMac (≈10 min)
```bash
git clone <repo> && cd ISOVAL/villeda-ai-os
cp infra/.env.example infra/.env     # rellena con: openssl rand -hex 32
cd infra && docker compose --env-file .env up -d          # postgres + n8n
cd ../gateway && set -a && . ../infra/.env && set +a
node server.mjs &                    # Node ≥ 22.5
node worker.mjs &                    # opcional: requiere `opencode` instalado
# n8n (http://localhost:5678) → Import workflow → workflows/daily-automations.json → activar
```
Respaldos (23:00): `pg_dump` + copia de `gateway/data/` a iCloud/disco externo (pendiente de programar: ver PROGRESS.md).
