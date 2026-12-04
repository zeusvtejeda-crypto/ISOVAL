const RFC_M = /^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/, RFC_F = /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/;
export interface FacturaReq { rfc: string; nombre: string; cp: string; regimen: string; usoCfdi: string; formaPago: string; metodoPago: "PUE" | "PPD"; monto: number }
/** Valida SOLO formato de la solicitud. No timbra ni genera UUID fiscal: eso lo hace un PAC autorizado. */
export function validarSolicitud(r: FacturaReq): string[] {
  const e: string[] = []; const rfc = r.rfc.trim().toUpperCase();
  if (!(RFC_M.test(rfc) || RFC_F.test(rfc))) e.push("RFC con formato inválido");
  if (r.nombre.trim().length < 3) e.push("Nombre o razón social requerido");
  if (!/^\d{5}$/.test(r.cp)) e.push("Código postal fiscal de 5 dígitos");
  if (!/^\d{3}$/.test(r.regimen)) e.push("Régimen fiscal (clave de 3 dígitos del catálogo SAT vigente)");
  if (!/^[A-Z]\d{2}$/.test(r.usoCfdi)) e.push("Uso de CFDI (p. ej. G03) del catálogo SAT vigente");
  if (!(r.monto > 0)) e.push("Monto inválido");
  return e;
}
