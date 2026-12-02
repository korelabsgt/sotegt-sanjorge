"use client";

import { useMemo } from "react";
import type { Afiliado } from "../esquemas";
import GraficaDonaEstadisticas from "./GraficaDonaEstadisticas";

const COLORES = [
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#6366f1",
];

interface Props {
  afiliados: Afiliado[];
}

export default function Religiones({ afiliados }: Props) {
  const datosPadron = useMemo(() => {
    const conteo: Record<string, number> = {};
    afiliados.forEach((afiliado) => {
      const rel = afiliado.religion || "Sin especificar";
      conteo[rel] = (conteo[rel] || 0) + 1;
    });
    return Object.entries(conteo)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], index) => ({
        name,
        value,
        color: COLORES[index % COLORES.length],
      }));
  }, [afiliados]);

  return (
    <GraficaDonaEstadisticas
      titulo="Estadística de Religión"
      subtitulo="Distribución porcentual del grupo"
      datos={datosPadron}
      totalRegistros={afiliados.length}
      tituloTablaCalor="Tabla de calor · religión"
      descripcionTablaCalor="Intensidad por religión declarada"
      colorRgbDefault="99, 102, 241"
    />
  );
}
