/** Matriz de permisos (mínimo privilegio). Se valida en servidor y en BD (RLS); el frontend solo oculta. */
export type Role = "superadmin_tecnico" | "propietario" | "socio" | "director" | "gerente" | "administrador" | "contador" | "recepcion" | "ventas" | "instructor" | "flotilla" | "alumno" | "tutor";
export type Action = "ver" | "crear" | "editar" | "autorizar" | "cancelar" | "exportar" | "descargar" | "administrar";
export type Resource = "dashboard" | "crm" | "alumnos" | "agenda" | "instructores" | "flotilla" | "cursos" | "finanzas" | "caja" | "cobranza" | "documentos" | "seguridad" | "configuracion" | "evaluaciones" | "datos_personales";
const ALL: Action[] = ["ver", "crear", "editar", "autorizar", "cancelar", "exportar", "descargar", "administrar"];
const OPS: Action[] = ["ver", "crear", "editar", "cancelar"];
const R = (...a: Action[]) => a;

const exec: Partial<Record<Resource, Action[]>> = Object.fromEntries((["dashboard", "crm", "alumnos", "agenda", "instructores", "flotilla", "cursos", "finanzas", "caja", "cobranza", "documentos", "seguridad", "configuracion", "evaluaciones", "datos_personales"] as Resource[]).map((r) => [r, ALL]));

export const MATRIX: Record<Role, Partial<Record<Resource, Action[]>>> = {
  // Sin acceso a datos personales/financieros salvo autorización legítima y registrada (se otorga por ticket, no por rol).
  superadmin_tecnico: { seguridad: R("ver", "administrar"), configuracion: R("ver", "administrar") },
  propietario: exec, socio: exec, director: exec,
  gerente: { dashboard: R("ver"), crm: OPS, alumnos: OPS, agenda: [...OPS, "autorizar"], instructores: R("ver", "editar", "autorizar"), flotilla: R("ver", "editar", "autorizar"), cursos: R("ver", "editar"), finanzas: R("ver"), caja: R("ver", "autorizar"), cobranza: OPS, evaluaciones: R("ver"), datos_personales: R("ver") },
  administrador: { dashboard: R("ver"), crm: OPS, alumnos: OPS, agenda: OPS, instructores: R("ver", "editar"), flotilla: R("ver", "editar"), cursos: R("ver", "editar"), caja: R("ver"), cobranza: OPS, documentos: R("ver", "crear", "editar"), datos_personales: R("ver") },
  contador: { dashboard: R("ver"), finanzas: R("ver", "exportar", "descargar"), caja: R("ver", "exportar"), cobranza: R("ver", "exportar"), documentos: R("ver", "descargar") },
  recepcion: { alumnos: R("ver", "crear", "editar"), agenda: R("ver", "crear", "editar", "cancelar"), caja: R("ver", "crear"), cobranza: R("ver", "crear"), crm: R("ver", "crear", "editar"), datos_personales: R("ver") },
  ventas: { crm: OPS, alumnos: R("ver", "crear"), cursos: R("ver") },
  instructor: { agenda: R("ver"), evaluaciones: R("ver", "crear", "editar"), alumnos: R("ver") /* solo los propios: RLS */, flotilla: R("ver", "crear") /* reporte de fallas */ },
  flotilla: { flotilla: [...OPS, "autorizar"], agenda: R("ver") },
  alumno: { agenda: R("ver", "crear", "cancelar"), evaluaciones: R("ver"), alumnos: R("ver") /* solo el propio */ },
  tutor: { agenda: R("ver", "crear", "cancelar"), evaluaciones: R("ver"), alumnos: R("ver") /* solo su tutelado */ },
};

export const can = (role: Role, resource: Resource, action: Action): boolean => MATRIX[role]?.[resource]?.includes(action) ?? false;

/** Acciones que exigen reautenticación/autorización adicional. */
export const SENSITIVE: [Resource, Action][] = [["finanzas", "exportar"], ["finanzas", "autorizar"], ["seguridad", "administrar"], ["datos_personales", "exportar"], ["caja", "autorizar"]];
export const needsStepUp = (r: Resource, a: Action) => SENSITIVE.some(([x, y]) => x === r && y === a);

export function assertCan(role: Role, resource: Resource, action: Action) {
  if (!can(role, resource, action)) throw Object.assign(new Error("Prohibido"), { status: 403 });
}
