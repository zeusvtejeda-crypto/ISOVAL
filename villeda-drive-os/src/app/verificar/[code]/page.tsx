import type { Metadata } from "next";
import { isDemo } from "@/lib/server";
import { certFolio } from "@/lib/signing";
export const metadata: Metadata = { title: "Verificación de constancia", robots: { index: false } };
export default async function V({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const secret = process.env.CERT_SECRET ?? (isDemo() ? "demo-cert-secret" : "");
  const folio = certFolio(decodeURIComponent(code), secret);
  return (<main className="mx-auto max-w-md px-4 py-24"><div className="glass p-6">
    <h1 className="text-2xl font-semibold">Verificación de constancia</h1>
    {folio ? <><p className="mt-3 text-green-400">✓ Código auténtico · folio {folio}{isDemo() && " (CONSTANCIA DE DEMOSTRACIÓN)"}</p><p className="mut mt-2 text-sm">Constancia privada de la academia; no es un documento oficial ni licencia de conducir. El estado de vigencia/revocación se consulta en la base de datos (Fase 2 conectada).</p></>
      : <p className="mt-3 text-red-400">✗ Código no válido o verificación no configurada.</p>}
  </div></main>);
}
