"use client";

import { useMemo } from "react";
import type { Afiliado } from "../esquemas";
import GraficaDonaEstadisticas from "./GraficaDonaEstadisticas";

const COLOR_POR_ESTADO: Record<string, string> = {
  "Soltero(a)": "#3b82f6",
  "Casado(a)": "#8b5cf6",
  "Sin especificar": "#94a3b8",
};

const COLORES_EXTRA = ["#10b981", "#f59e0b", "#ec4899"];

interface Props {
  afiliados: Afiliado[];
}

export default function EstadoCivil({ afiliados }: Props) {
  const datosEstadoCivil = useMemo(() => {
    const conteo: Record<string, number> = {};
    afiliados.forEach((afiliado) => {
      const estado = afiliado.estado_civil || "Sin especificar";
      conteo[estado] = (conteo[estado] || 0) + 1;
    });

    return Object.entries(conteo)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], index) => ({
        name,
        value,
        color:
          COLOR_POR_ESTADO[name] ?? COLORES_EXTRA[index % COLORES_EXTRA.length],
      }));
  }, [afiliados]);

  return (
    <GraficaDonaEstadisticas
      titulo="Estadística de Estado Civil"
      subtitulo="Distribución porcentual del grupo"
      datos={datosEstadoCivil}
      totalRegistros={afiliados.length}
      tituloTablaCalor="Tabla de calor · estado civil"
      descripcionTablaCalor="Intensidad por estado civil registrado"
      colorRgbDefault="99, 102, 241"
    />
  );
}
