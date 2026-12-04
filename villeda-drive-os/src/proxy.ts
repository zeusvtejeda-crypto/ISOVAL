import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Puerta de acceso: en producción (DEMO_MODE=false) /app, /alumno e /instructor exigen sesión Supabase válida.
 *  Falla CERRADO: sin configuración o sin sesión → /acceso. La autorización fina vive en servidor/RLS, no aquí. */
export async function proxy(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "false") return NextResponse.next();
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  const deny = () => NextResponse.redirect(new URL("/acceso", req.url));
  if (!url || !key) return deny();
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(url, key, { cookies: { getAll: () => req.cookies.getAll(), setAll: (c) => { res = NextResponse.next({ request: req }); c.forEach(({ name, value, options }) => res.cookies.set(name, value, options)); } } });
  const { data } = await sb.auth.getUser(); // valida el JWT contra Auth (no solo decodifica)
  return data.user ? res : deny();
}
export const config = { matcher: ["/app/:path*", "/alumno/:path*", "/instructor/:path*"] };
