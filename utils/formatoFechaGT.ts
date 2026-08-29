const TZ = "America/Guatemala";

export function obtenerFechaYFormatoGT() {
  const fecha = new Date();
  const formateada = fecha.toLocaleString("es-GT", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  return { fecha, formateada };
}

function capitalizar(texto: string): string {
  if (!texto) return texto;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const MESES_GT = [
  "ENE",
  "FEB",
  "MAR",
  "ABR",
  "MAY",
  "JUN",
  "JUL",
  "AGO",
  "SEP",
  "OCT",
  "NOV",
  "DIC",
] as const;

export type PartesFechaHoraMensaje = {
  weekday: string;
  day: string;
  mes: string;
  year: string;
  time: string;
};

export function partesFechaHoraMensaje(
  fecha: string | Date,
): PartesFechaHoraMensaje {
  const d = new Date(fecha);
  const weekday = capitalizar(
    d
      .toLocaleDateString("es-GT", { weekday: "short", timeZone: TZ })
      .replace(".", ""),
  );
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    day: "2-digit",
    month: "numeric",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(d);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  const mesNum = Number(get("month"));
  const period = get("dayPeriod").toUpperCase();
  const ampm = period.includes("A") ? "A.M." : "P.M.";
  return {
    weekday,
    day: get("day").padStart(2, "0"),
    mes: MESES_GT[mesNum - 1] ?? "",
    year: get("year"),
    time: `${get("hour").padStart(2, "0")}:${get("minute")} ${ampm}`,
  };
}

export function formatearFechaHoraMensaje(fecha: string | Date): string {
  const p = partesFechaHoraMensaje(fecha);
  return `${p.weekday} ${p.day}${p.mes}${p.year} | ${p.time}`;
}

export type PeriodoMensajes = "todos" | "semana" | "mes" | "anio";

export function anioGuatemala(fecha: string | Date): number {
  return ymdGuatemala(fecha).y;
}

export function anioMesGuatemala(fecha: string | Date): { y: number; m: number } {
  const { y, m } = ymdGuatemala(fecha);
  return { y, m };
}

function ymdGuatemala(fecha: string | Date) {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(d);
  const n = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { y: n("year"), m: n("month"), d: n("day") };
}

function civilUtc(y: number, m: number, d: number) {
  return Date.UTC(y, m - 1, d);
}

export function rangoPeriodoGT(
  periodo: PeriodoMensajes,
  desfase: number,
  ahora = new Date(),
): { inicio: number; fin: number } | null {
  if (periodo === "todos") return null;
  const { y, m, d } = ymdGuatemala(ahora);
  if (periodo === "anio") {
    const year = y + desfase;
    return { inicio: civilUtc(year, 1, 1), fin: civilUtc(year + 1, 1, 1) };
  }
  if (periodo === "mes") {
    const total = y * 12 + (m - 1) + desfase;
    const yy = Math.floor(total / 12);
    const mm = ((total % 12) + 12) % 12;
    return { inicio: civilUtc(yy, mm + 1, 1), fin: civilUtc(yy, mm + 2, 1) };
  }
  const dow = new Date(civilUtc(y, m, d)).getUTCDay();
  const fromMon = (dow + 6) % 7;
  const monday =
    civilUtc(y, m, d) - fromMon * 86_400_000 + desfase * 7 * 86_400_000;
  return { inicio: monday, fin: monday + 7 * 86_400_000 };
}

export function mensajeEnPeriodo(
  createdAt: string,
  periodo: PeriodoMensajes,
  desfase: number,
): boolean {
  const rango = rangoPeriodoGT(periodo, desfase);
  if (!rango) return true;
  const { y, m, d } = ymdGuatemala(createdAt);
  const t = civilUtc(y, m, d);
  return t >= rango.inicio && t < rango.fin;
}

export const MESES_LARGOS_GT = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export function partesPeriodoGT(
  periodo: PeriodoMensajes,
  desfase: number,
): { year: number; month: number } {
  const tipo = periodo === "anio" ? "anio" : "mes";
  const rango = rangoPeriodoGT(tipo, desfase);
  if (!rango) {
    const n = ymdGuatemala(new Date());
    return { year: n.y, month: n.m };
  }
  const a = new Date(rango.inicio);
  return { year: a.getUTCFullYear(), month: a.getUTCMonth() + 1 };
}

export function desfaseMesDesde(
  year: number,
  month: number,
  ahora = new Date(),
): number {
  const { y, m } = ymdGuatemala(ahora);
  return year * 12 + (month - 1) - (y * 12 + (m - 1));
}

export function desfaseAnioDesde(year: number, ahora = new Date()): number {
  return year - ymdGuatemala(ahora).y;
}

export function aniosPeriodoOpciones(ahora = new Date()): number[] {
  const { y } = ymdGuatemala(ahora);
  return Array.from({ length: 12 }, (_, i) => y - 10 + i);
}

export function etiquetaPeriodoGT(
  periodo: PeriodoMensajes,
  desfase: number,
): string {
  if (periodo === "todos") return "Todos";
  const rango = rangoPeriodoGT(periodo, desfase);
  if (!rango) return "";
  const a = new Date(rango.inicio);
  if (periodo === "anio") return String(a.getUTCFullYear());
  if (periodo === "mes") {
    const mes = a.toLocaleDateString("es-GT", {
      month: "long",
      timeZone: "UTC",
    });
    return `${mes.charAt(0).toUpperCase()}${mes.slice(1)} ${a.getUTCFullYear()}`;
  }
  const b = new Date(rango.fin - 86_400_000);
  const fmt = (x: Date) =>
    x.toLocaleDateString("es-GT", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  return `${fmt(a)} – ${fmt(b)}`;
}

export function formatearFechaHoraMensajeLargo(fecha: string | Date): string {
  const d = new Date(fecha);
  const weekday = d
    .toLocaleDateString("es-ES", { weekday: "short", timeZone: TZ })
    .replace(".", "");
  const date = d.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    timeZone: TZ,
  });
  const time = d.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: TZ,
  });
  return `${capitalizar(weekday)} ${date} a las ${time}`;
}
