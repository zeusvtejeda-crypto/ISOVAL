/** Utilidades de zona horaria por sucursal (Tepic = America/Mazatlan, UTC-7 sin horario de verano). */
export interface Local { date: string; minutes: number; weekday: number }

export function toLocal(iso: string | Date, tz: string): Local {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short",
  }).formatToParts(d);
  const g = (t: string) => parts.find((p) => p.type === t)!.value;
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday"));
  const hh = Number(g("hour")) % 24;
  return { date: `${g("year")}-${g("month")}-${g("day")}`, minutes: hh * 60 + Number(g("minute")), weekday: wd };
}

/** Construye instante UTC a partir de fecha local YYYY-MM-DD + minutos del día en `tz`. */
export function fromLocal(date: string, minutes: number, tz: string): Date {
  const guess = new Date(`${date}T00:00:00Z`);
  guess.setUTCMinutes(minutes);
  // corrige por el desfase real de la zona en ese instante (robusto aunque cambie la regla de DST)
  for (let i = 0; i < 2; i++) {
    const l = toLocal(guess, tz);
    const diff = (Date.parse(`${l.date}T00:00:00Z`) / 60000 + l.minutes) - (Date.parse(`${date}T00:00:00Z`) / 60000 + minutes);
    guess.setUTCMinutes(guess.getUTCMinutes() - diff);
  }
  return guess;
}

export const addMin = (iso: string, m: number) => new Date(Date.parse(iso) + m * 60000).toISOString();
export const overlaps = (aS: string, aE: string, bS: string, bE: string) => Date.parse(aS) < Date.parse(bE) && Date.parse(bS) < Date.parse(aE);
