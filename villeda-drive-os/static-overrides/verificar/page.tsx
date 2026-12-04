"use client";
import { useEffect, useState } from "react";
import { certFolioWeb } from "@/lib/signing-web";
export default function V() {
  const [r, setR] = useState<string | null | undefined>(undefined);
  useEffect(() => { certFolioWeb(decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() ?? "")).then(setR); }, []);
  return (<main className="mx-auto max-w-md px-4 py-24"><div className="glass p-6"><h1 className="text-2xl font-semibold">Verificación de constancia</h1>
    {r === undefined ? <p className="mut mt-3">Verificando…</p> : r ? <><p className="mt-3 text-green-400">✓ Código auténtico · folio {r} (CONSTANCIA DE DEMOSTRACIÓN)</p><p className="mut mt-2 text-sm">Constancia privada de la academia; no es un documento oficial ni licencia de conducir.</p></> : <p className="mt-3 text-red-400">✗ Código no válido.</p>}</div></main>);
}
