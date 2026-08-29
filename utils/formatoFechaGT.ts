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

export function formatearFechaHoraMensaje(fecha: string | Date): string {
  const d = new Date(fecha);
  const weekday = d
    .toLocaleDateString("es-GT", { weekday: "short", timeZone: TZ })
    .replace(".", "");
  const date = d.toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    timeZone: TZ,
  });
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: TZ,
  });
  return `${capitalizar(weekday)} ${date} | ${time}`;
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
