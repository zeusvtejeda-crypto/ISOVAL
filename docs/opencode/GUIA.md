# Guía rápida — OpenCode en Mac y celular

## 1. Instalar en la Mac
```bash
brew install anomalyco/tap/opencode-v2
```
Alternativa (V1, también compatible con esta configuración):
```bash
npm i -g opencode-ai
```
```bash
cd ~/ruta/a/ISOVAL && git pull
```
```bash
opencode
```
Dentro: `/connect` (conecta OpenAI y/o Anthropic) → `/models` → pega `docs/opencode/PROMPT_MAESTRO.md`.

## 2. Uso diario (comandos)
| Comando | Qué hace |
|---|---|
| `/auditoria business-os` | Auditoría + plan por etapas |
| `/anuncio beautyskin promo labios` | Paquete de anuncios listo para aprobar |
| `/nuevo-cliente "Estudio X" pilates` | Plan para sitio/sistema de cliente nuevo |
| `/revisar` | QA + seguridad de los cambios actuales |
| `/pendientes` | Resumen corto (ideal para celular) |

`Tab` cambia de agente (Plan ↔ Build ↔ arquitecto ↔ marketing).

## 3. Control desde el celular (sin Mac prendida)
Workflow ya incluido: `.github/workflows/opencode.yml`.

Configuración única:
1. Consigue una API key en console.anthropic.com (se cobra aparte de tu suscripción de Claude; pon límite de gasto mensual).
2. GitHub → repo ISOVAL → Settings → Secrets and variables → Actions → New secret → `ANTHROPIC_API_KEY`.
3. Instala la app GitHub en el iPhone/iPad.

Uso: crea un issue o comenta en un PR:
```
/oc agrega una sección de testimonios a beautyskin con los datos de data.js
```
OpenCode crea rama + PR. Vercel genera vista previa → la revisas en el cel → apruebas/merge.

Solo tú y colaboradores pueden activarlo (protegido en el workflow).

## 4. Alternativa: OpenCode de la Mac desde el cel
Con la Mac prendida: `opencode serve` + Tailscale (red privada gratuita) en Mac y celular. Revisa `opencode --help` para las opciones de tu versión.

## 5. Publicidad
- Primer paquete listo: `marketing/isoval/2026-12-03-captacion-proyectos.md`.
- OpenCode prepara copys, guiones y calendario (`/anuncio`) en `marketing/`.
- Creación de imágenes/video y lanzamiento en Meta: con los conectores de Claude (Canva, Meta Ads, VBIZ, Pletor), siempre con tu aprobación antes de gastar.
