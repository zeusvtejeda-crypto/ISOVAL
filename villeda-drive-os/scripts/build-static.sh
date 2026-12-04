#!/usr/bin/env bash
# Demo estática (sin servidor) para Cloudflare Workers. Quita rutas de servidor (API, proxy) que no aplican a la demo.
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"; B="${1:-/tmp/drive-static}"
rm -rf "$B"; mkdir -p "$B"
tar -C "$SRC" --exclude=node_modules --exclude=.next --exclude=out -cf - . | tar -C "$B" -xf -
cd "$B"; cp -al "$SRC/node_modules" node_modules
rm -rf src/app/api src/proxy.ts "src/app/verificar/[code]"; mkdir -p src/app/verificar; cp static-overrides/verificar/page.tsx src/app/verificar/page.tsx
cat > next.config.ts <<'EOT'
import type { NextConfig } from "next";
const config: NextConfig = { output: "export", poweredByHeader: false, images: { unoptimized: true } };
export default config;
EOT
npx next build
node scripts/make-worker.mjs out worker.js
echo "worker: $B/worker.js"
