"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useState, useEffect, useMemo } from "react";
import type { Afiliado } from "../esquemas";
import TablaCalorEstadisticas, {
  type FilaTablaCalor,
} from "./TablaCalorEstadisticas";

const COLORES = [
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#6366f1",
];

function hexARgb(hex: string): string {
  const h = hex.replace("#", "");
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `${r}, ${g}, ${b}`;
}

interface Props {
  afiliados: Afiliado[];
}

export default function Religiones({ afiliados }: Props) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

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

  const datosGrafica =
    afiliados.length === 0
      ? [{ name: "Sin registros", value: 1, color: "#e5e7eb" }]
      : datosPadron.filter((d) => d.value > 0);

  const filasCalor = useMemo((): FilaTablaCalor[] => {
    const total = afiliados.length;
    if (total === 0) return [];
    return datosPadron.map((d) => ({
      etiqueta: d.name,
      valor: d.value,
      porcentaje: (d.value / total) * 100,
      colorRgb: hexARgb(d.color),
    }));
  }, [afiliados.length, datosPadron]);

  const renderLabelPie = (props: any) => {
    const { cx, cy, midAngle, outerRadius, percent, name, fill, value } =
      props;

    if (name === "Sin registros") return null;

    const RADIAN = Math.PI / 180;
    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);

    const offset = isMobile ? 8 : 14;
    const sx = cx + (outerRadius + 2) * cos;
    const sy = cy + (outerRadius + 2) * sin;
    const mx = cx + (outerRadius + offset) * cos;
    const my = cy + (outerRadius + offset) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 8;
    const ey = my;
    const textAnchor = cos >= 0 ? "start" : "end";

    if (percent === undefined || percent <= 0) return null;

    const fsVal = isMobile ? 11 : 15;
    const fsName = isMobile ? 10 : 13;

    const words = name.split(" ");
    let lines = [name];
    if (name.length > 14) {
      lines = [];
      let currentLine = "";
      words.forEach((word: string) => {
        if ((currentLine + word).length > 14) {
          lines.push(currentLine.trim());
          currentLine = `${word} `;
        } else {
          currentLine += `${word} `;
        }
      });
      lines.push(currentLine.trim());
    }

    return (
      <g>
        <path
          d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`}
          stroke={fill}
          fill="none"
          strokeWidth={1.5}
        />
        <circle cx={ex} cy={ey} r={2.5} fill={fill} stroke="none" />
        <text
          x={ex + (cos >= 0 ? 1 : -1) * 6}
          y={ey}
          textAnchor={textAnchor}
          dominantBaseline="central"
          className="uppercase"
        >
          <tspan
            x={ex + (cos >= 0 ? 1 : -1) * 6}
            dy="-0.5em"
            fontSize={fsVal}
          >
            <tspan fontWeight="900" fill={fill}>
              {value}
            </tspan>
            <tspan fontWeight="600" fill="#64748b">
              {" "}
              | {(percent * 100).toFixed(0)}%
            </tspan>
          </tspan>
          {lines.slice(0, 3).map((line, i) => (
            <tspan
              key={i}
              x={ex + (cos >= 0 ? 1 : -1) * 6}
              dy="1.25em"
              fontSize={fsName}
              fontWeight="700"
              fill="#475569"
            >
              {line}
            </tspan>
          ))}
        </text>
      </g>
    );
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      if (payload[0].name === "Sin registros") return null;

      return (
        <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-xl text-xs md:text-sm z-50">
          <p className="font-bold text-gray-800 mb-2 border-b pb-1 uppercase">
            {payload[0].name}
          </p>
          <p className="flex items-center gap-2 mb-1">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: payload[0].payload.color }}
            />
            <span className="text-gray-600">Total:</span>
            <strong className="text-gray-900 text-lg md:text-xl">
              {payload[0].value}
            </strong>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full flex flex-col p-2">
      <div className="flex flex-col items-start mb-4 shrink-0">
        <h4 className="text-base md:text-xl font-bold text-gray-800 uppercase">
          Estadística de Religión
        </h4>
        <p className="text-sm text-gray-500 italic">
          Distribución porcentual del grupo
        </p>
      </div>

      <div className="min-h-[280px] w-full relative md:min-h-[360px]">
        <ResponsiveContainer width="100%" height={isMobile ? 300 : 380}>
          <PieChart>
            <Pie
              data={datosGrafica}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderLabelPie}
              innerRadius={isMobile ? "32%" : "42%"}
              outerRadius={isMobile ? "58%" : "72%"}
              fill="#8884d8"
              paddingAngle={4}
              dataKey="value"
            >
              {datosGrafica.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  strokeWidth={2}
                  stroke="#fff"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-center text-xs font-bold uppercase text-slate-600 md:text-sm">
        Total de registros: {afiliados.length.toLocaleString()}
      </p>

      <TablaCalorEstadisticas
        titulo="Tabla de calor · religión"
        descripcion="Intensidad por religión declarada"
        filas={filasCalor}
        colorRgbDefault="99, 102, 241"
      />
    </div>
  );
}
