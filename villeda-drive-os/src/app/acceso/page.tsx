import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Acceso", robots: { index: false } };
export default function Acceso() {
  return (<main className="mx-auto max-w-md px-4 py-24"><div className="glass p-6"><h1 className="text-2xl font-semibold">Acceso</h1>
    <p className="mut mt-2 text-sm">La autenticación real (correo verificado, MFA, passkeys, sesiones revocables) se activa en la Fase 2 con Supabase Auth + RLS. No existe acceso por contraseña maestra.</p>
    <Link href="/demo" className="btn btn-p mt-4">Entrar al entorno de demostración</Link></div></main>);
}
