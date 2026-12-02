import type { Afiliado, Lider } from "../esquemas";
import { sanitizarNombreArchivo, sanitizarNombreHoja } from "./descargarExcel";

export type GrupoExcelMiembros = {
  lider: Lider | null;
  afiliados: Afiliado[];
};

type TipoFila = "lider" | "familiar" | "miembro";

type FilaOrdenada = {
  tipo: TipoFila;
  afiliado: Afiliado;
};

const ENCABEZADOS = [
  "No.",
  "Tipo",
  "Nombres",
  "Apellidos",
  "DPI",
  "Padrón",
  "Teléfono",
  "Teléfono 2",
  "Teléfono 3",
  "Edad",
  "Sexo",
  "Estado civil",
  "Empadronado",
  "Ubicación",
  "Sector",
  "Religión",
  "Condición especial",
  "Fecha de registro",
] as const;

const ANCHOS = [8, 14, 22, 22, 16, 14, 14, 14, 14, 12, 14, 16, 14, 24, 22, 18, 22, 18];

const COLOR_TITULO = "FF0F172A";
const COLOR_CABECERA = "FF0F172A";
const COLOR_GRUPO = "FF1D4ED8";
const COLOR_LIDER = "FFFFF7ED";
const COLOR_FAMILIAR = "FFFAF5FF";
const COLOR_MIEMBRO = "FFEFF6FF";
const COLOR_BORDE = "FFE2E8F0";
const COLOR_TEXTO_LIDER = "FF9A3412";
const COLOR_TEXTO_FAMILIAR = "FF6B21A8";
const COLOR_TEXTO_MIEMBRO = "FF1E40AF";

function timestampArchivo(): string {
  const ts = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${ts.getFullYear()}${pad(ts.getMonth() + 1)}${pad(ts.getDate())}-${pad(ts.getHours())}${pad(ts.getMinutes())}`;
}

function calcularEdad(fechaNacimiento: string): string {
  if (!fechaNacimiento) return "—";
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mes = hoy.getMonth() - nacimiento.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad -= 1;
  return Number.isFinite(edad) ? String(edad) : "—";
}

function etiquetaTipo(tipo: TipoFila): string {
  if (tipo === "lider") return "Líder";
  if (tipo === "familiar") return "Familiar";
  return "Titular";
}

function nombreCelula(lider: Lider | null): string {
  return lider ? `${lider.nombres} ${lider.apellidos}`.trim() : "Sin líder asignado";
}

function ordenarGrupo(list: Afiliado[]): FilaOrdenada[] {
  const liderRow = list.find((a) => !!a.es_lider) ?? list[0];
  const titulares = list.filter((a) => !a.familiar_de && a.id !== liderRow?.id);
  const familiaresPorTitular = new Map<string, Afiliado[]>();
  list.forEach((a) => {
    if (!a.familiar_de) return;
    const actuales = familiaresPorTitular.get(a.familiar_de) ?? [];
    actuales.push(a);
    familiaresPorTitular.set(a.familiar_de, actuales);
  });
  const out: FilaOrdenada[] = [];
  const visitados = new Set<string>();
  const agregarFamiliares = (parentId: string) => {
    (familiaresPorTitular.get(parentId) ?? []).forEach((f) => {
      if (visitados.has(f.id)) return;
      visitados.add(f.id);
      out.push({ tipo: "familiar", afiliado: f });
      agregarFamiliares(f.id);
    });
  };
  if (liderRow) {
    visitados.add(liderRow.id);
    out.push({ tipo: "lider", afiliado: liderRow });
    agregarFamiliares(liderRow.id);
  }
  titulares.forEach((t) => {
    if (visitados.has(t.id)) return;
    visitados.add(t.id);
    out.push({ tipo: "miembro", afiliado: t });
    agregarFamiliares(t.id);
  });
  return out;
}

function valoresFila(
  fila: FilaOrdenada,
  index: number,
): (string | number)[] {
  const a = fila.afiliado;
  return [
    index,
    etiquetaTipo(fila.tipo),
    a.nombres,
    a.apellidos,
    a.dpi || "—",
    a.no_padron || "—",
    a.telefono || "—",
    a.telefono2 || "—",
    a.telefono3 || "—",
    calcularEdad(a.nacimiento),
    a.sexo === "M" ? "Masculino" : "Femenino",
    a.estado_civil || "—",
    a.empadronado ? "Sí" : "No",
    a.lugar_nombre || "—",
    a.sector_nombre || "—",
    a.religion || "—",
    a.condicion_especial || "—",
    a.created_at ? new Date(a.created_at).toLocaleDateString("es-GT") : "—",
  ];
}

function estiloBorde() {
  return {
    top: { style: "thin" as const, color: { argb: COLOR_BORDE } },
    left: { style: "thin" as const, color: { argb: COLOR_BORDE } },
    bottom: { style: "thin" as const, color: { argb: COLOR_BORDE } },
    right: { style: "thin" as const, color: { argb: COLOR_BORDE } },
  };
}

function aplicarAnchos(ws: { getColumn: (i: number) => { width?: number } }) {
  ANCHOS.forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });
}

function nombreHojaUnico(base: string, usados: Set<string>): string {
  let n = sanitizarNombreHoja(base);
  if (!usados.has(n.toLowerCase())) {
    usados.add(n.toLowerCase());
    return n;
  }
  let i = 2;
  while (true) {
    const candidato = sanitizarNombreHoja(`${n.slice(0, 27)} ${i}`);
    if (!usados.has(candidato.toLowerCase())) {
      usados.add(candidato.toLowerCase());
      return candidato;
    }
    i += 1;
  }
}

async function descargarBuffer(buffer: ArrayBuffer, nombreArchivo: string) {
  const blob = new Blob([buffer as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(url);
}

export async function descargarExcelGeneralMiembros(
  grupos: GrupoExcelMiembros[],
): Promise<void> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "SOTEGT";
  wb.created = new Date();

  const totalMiembros = grupos.reduce((acc, g) => acc + g.afiliados.length, 0);
  const fecha = new Date().toLocaleString("es-GT");

  const wsTodos = wb.addWorksheet("Todos", {
    views: [{ state: "frozen", ySplit: 4, showGridLines: false }],
    properties: { defaultRowHeight: 18 },
  });
  aplicarAnchos(wsTodos);
  wsTodos.mergeCells(1, 1, 1, ENCABEZADOS.length);
  const titulo = wsTodos.getRow(1);
  titulo.getCell(1).value = "Miembros · reporte general";
  titulo.getCell(1).font = {
    name: "Calibri",
    bold: true,
    size: 16,
    color: { argb: COLOR_TITULO },
  };
  titulo.getCell(1).alignment = { vertical: "middle", horizontal: "left" };
  titulo.height = 26;

  wsTodos.mergeCells(2, 1, 2, ENCABEZADOS.length);
  const meta = wsTodos.getRow(2);
  meta.getCell(1).value =
    `${grupos.length} células · ${totalMiembros.toLocaleString()} registros · generado ${fecha}`;
  meta.getCell(1).font = {
    name: "Calibri",
    size: 10,
    italic: true,
    color: { argb: "FF64748B" },
  };

  const headerTodos = wsTodos.getRow(4);
  ENCABEZADOS.forEach((h, i) => {
    const cell = headerTodos.getCell(i + 1);
    cell.value = h;
    cell.font = {
      name: "Calibri",
      bold: true,
      size: 10,
      color: { argb: "FFFFFFFF" },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_CABECERA },
    };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = estiloBorde();
  });
  headerTodos.height = 22;

  let filaActual = 5;
  grupos.forEach((grupo) => {
    const nombre = nombreCelula(grupo.lider);
    const banner = wsTodos.getRow(filaActual);
    wsTodos.mergeCells(filaActual, 1, filaActual, ENCABEZADOS.length);
    banner.getCell(1).value = `CÉLULA · ${nombre} · ${grupo.afiliados.length} miembros`;
    banner.getCell(1).font = {
      name: "Calibri",
      bold: true,
      size: 11,
      color: { argb: "FFFFFFFF" },
    };
    banner.getCell(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_GRUPO },
    };
    banner.getCell(1).alignment = { vertical: "middle", horizontal: "left" };
    banner.height = 22;
    filaActual += 1;

    const ordenados = ordenarGrupo(grupo.afiliados);
    ordenados.forEach((item, idx) => {
      const row = wsTodos.getRow(filaActual);
      const valores = valoresFila(item, idx + 1);
      const fondo =
        item.tipo === "lider"
          ? COLOR_LIDER
          : item.tipo === "familiar"
            ? COLOR_FAMILIAR
            : COLOR_MIEMBRO;
      const tinta =
        item.tipo === "lider"
          ? COLOR_TEXTO_LIDER
          : item.tipo === "familiar"
            ? COLOR_TEXTO_FAMILIAR
            : COLOR_TEXTO_MIEMBRO;
      valores.forEach((v, col) => {
        const cell = row.getCell(col + 1);
        cell.value = v;
        cell.font = {
          name: "Calibri",
          size: 10,
          bold: col === 1,
          color: { argb: col === 1 ? tinta : "FF0F172A" },
        };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: fondo },
        };
        cell.border = estiloBorde();
        cell.alignment = {
          vertical: "middle",
          horizontal: col === 0 ? "center" : "left",
        };
        if (col === 4 || col === 5 || col === 6 || col === 7 || col === 8) {
          cell.numFmt = "@";
        }
      });
      filaActual += 1;
    });
    filaActual += 1;
  });

  const usados = new Set<string>(["todos"]);
  grupos.forEach((grupo) => {
    const nombre = nombreHojaUnico(nombreCelula(grupo.lider), usados);
    pintarHojaCelula(wb, nombre, grupo);
  });

  const buffer = await wb.xlsx.writeBuffer();
  await descargarBuffer(
    buffer as ArrayBuffer,
    `${sanitizarNombreArchivo("miembros-general")}-${timestampArchivo()}.xlsx`,
  );
}

function pintarHojaCelula(
  wb: import("exceljs").Workbook,
  nombreHoja: string,
  grupo: GrupoExcelMiembros,
) {
  const ws = wb.addWorksheet(nombreHoja, {
    views: [{ state: "frozen", ySplit: 4, showGridLines: false }],
    properties: { defaultRowHeight: 18 },
  });
  aplicarAnchos(ws);
  const nombre = nombreCelula(grupo.lider);
  ws.mergeCells(1, 1, 1, ENCABEZADOS.length);
  const titulo = ws.getRow(1);
  titulo.getCell(1).value = `Célula · ${nombre}`;
  titulo.getCell(1).font = {
    name: "Calibri",
    bold: true,
    size: 16,
    color: { argb: COLOR_TITULO },
  };
  titulo.getCell(1).alignment = { vertical: "middle" };
  titulo.height = 26;

  ws.mergeCells(2, 1, 2, ENCABEZADOS.length);
  const meta = ws.getRow(2);
  meta.getCell(1).value = `${grupo.afiliados.length.toLocaleString()} miembros · ${new Date().toLocaleString("es-GT")}`;
  meta.getCell(1).font = {
    name: "Calibri",
    size: 10,
    italic: true,
    color: { argb: "FF64748B" },
  };

  const header = ws.getRow(4);
  ENCABEZADOS.forEach((h, i) => {
    const cell = header.getCell(i + 1);
    cell.value = h;
    cell.font = {
      name: "Calibri",
      bold: true,
      size: 10,
      color: { argb: "FFFFFFFF" },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_CABECERA },
    };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = estiloBorde();
  });
  header.height = 22;

  const ordenados = ordenarGrupo(grupo.afiliados);
  ordenados.forEach((item, idx) => {
    const row = ws.getRow(5 + idx);
    const valores = valoresFila(item, idx + 1);
    const fondo =
      item.tipo === "lider"
        ? COLOR_LIDER
        : item.tipo === "familiar"
          ? COLOR_FAMILIAR
          : COLOR_MIEMBRO;
    const tinta =
      item.tipo === "lider"
        ? COLOR_TEXTO_LIDER
        : item.tipo === "familiar"
          ? COLOR_TEXTO_FAMILIAR
          : COLOR_TEXTO_MIEMBRO;
    valores.forEach((v, col) => {
      const cell = row.getCell(col + 1);
      cell.value = v;
      cell.font = {
        name: "Calibri",
        size: 10,
        bold: col === 1,
        color: { argb: col === 1 ? tinta : "FF0F172A" },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: fondo },
      };
      cell.border = estiloBorde();
      cell.alignment = {
        vertical: "middle",
        horizontal: col === 0 ? "center" : "left",
      };
      if (col === 4 || col === 5 || col === 6 || col === 7 || col === 8) {
        cell.numFmt = "@";
      }
    });
  });

  ws.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4 + Math.max(ordenados.length, 1), column: ENCABEZADOS.length },
  };
}

export async function descargarExcelCelulaMiembros(
  grupo: GrupoExcelMiembros,
): Promise<void> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "SOTEGT";
  wb.created = new Date();
  const nombre = nombreCelula(grupo.lider);
  pintarHojaCelula(wb, sanitizarNombreHoja(nombre), grupo);
  const buffer = await wb.xlsx.writeBuffer();
  const base = grupo.lider
    ? `celula-${grupo.lider.nombres}`
    : "celula-sin-lider";
  await descargarBuffer(
    buffer as ArrayBuffer,
    `${sanitizarNombreArchivo(base)}-${timestampArchivo()}.xlsx`,
  );
}
