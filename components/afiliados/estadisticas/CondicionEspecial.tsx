"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  CartesianGrid,
  Rectangle,
} from "recharts";
import { useMemo, useState, useEffect } from "react";
import type { Afiliado } from "../esquemas";
import TablaCalorEstadisticas, {
  type FilaTablaCalor,
} from "./TablaCalorEstadisticas";

interface Props {
  afiliados: Afiliado[];
}

export default function CondicionEspecial({ afiliados }: Props) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const datosRaw = useMemo(() => {
    const conteo: Record<string, number> = {};
    afiliados.forEach((afiliado) => {
      const condicion = afiliado.condicion_especial || "Sin Especificar";
      conteo[condicion] = (conteo[condicion] || 0) + 1;
    });
    return Object.entries(conteo)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [afiliados]);

  const datos =
    datosRaw.length > 0
      ? datosRaw
      : [{ name: "Sin registros", value: 1 }];

  const total = afiliados.length;

  const filasCalor = useMemo((): FilaTablaCalor[] => {
    if (datosRaw.length === 0) return [];
    return datosRaw.map((d) => ({
      etiqueta: d.name,
      valor: d.value,
      porcentaje: total > 0 ? (d.value / total) * 100 : 0,
    }));
  }, [datosRaw, total]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      if (payload[0].payload.name === "Sin registros") return null;

      return (
        <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-xl text-xs md:text-sm z-50">
          <p className="font-bold text-gray-800 mb-2 border-b pb-1 uppercase">
            {label}
          </p>
          <p className="flex items-center gap-2">
            <span className="text-gray-600">Personas:</span>
            <strong className="text-[#0d9488] text-lg md:text-xl">
              {payload[0].value}
            </strong>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-full flex flex-col p-2">
      <div className="flex flex-col items-start mb-4 shrink-0">
        <h4 className="text-xl font-bold text-gray-800 uppercase">
          Condición Especial
        </h4>
        <p className="text-sm text-gray-500 italic">
          Distribución de condiciones especiales
        </p>
      </div>

      <div className="flex-1 w-full overflow-x-auto overflow-y-hidden pb-4 scrollbar-thin scrollbar-thumb-gray-300">
        <div
          className="w-full md:min-w-[550px]"
          style={{
            height: Math.max(
              datos.length * (isMobile ? 64 : 72) + 40,
              120,
            ),
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={datos}
              margin={{ top: 12, right: 24, left: 4, bottom: 12 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#e5e7eb"
              />
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                width={10}
                tick={false}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "#f3f4f6", radius: 8 }}
              />
              <Bar
                dataKey="value"
                barSize={isMobile ? 24 : 30}
                shape={(props: any) => {
                  const { x, y, width, height } = props;
                  return (
                    <Rectangle
                      x={x}
                      y={y - (isMobile ? 14 : 16)}
                      width={width}
                      height={height}
                      fill={datosRaw.length > 0 ? "#0d9488" : "#e5e7eb"}
                      radius={[0, 8, 8, 0]}
                    />
                  );
                }}
              >
                <LabelList
                  dataKey="name"
                  content={(props: any) => {
                    const { x, y, index } = props;
                    const item = datos[index];

                    if (!item) return null;

                    const hasData = datosRaw.length > 0;
                    const percent = total > 0 ? (item.value / total) * 100 : 0;
                    const fsCount = isMobile ? 14 : 17;
                    const fsPct = isMobile ? 12 : 14;
                    const fsName = isMobile ? 12 : 15;

                    return (
                      <text
                        x={x}
                        y={y + (isMobile ? 26 : 28)}
                        fill={hasData ? "#374151" : "#9ca3af"}
                        fontSize={fsName}
                        className="uppercase"
                        textAnchor="start"
                      >
                        {hasData && (
                          <>
                            <tspan
                              fontSize={fsCount}
                              fontWeight="900"
                              fill="#0d9488"
                            >
                              ({item.value}
                            </tspan>
                            <tspan
                              fontWeight="600"
                              fontSize={fsPct}
                              fill="#64748b"
                            >
                              {" "}
                              | {percent.toFixed(0)}%)
                            </tspan>
                          </>
                        )}
                        <tspan dx={hasData ? 6 : 0} fontWeight="700">
                          {" "}
                          {item.name}
                        </tspan>
                      </text>
                    );
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <TablaCalorEstadisticas
        titulo="Tabla de calor · condición especial"
        descripcion="Intensidad por tipo de condición registrada"
        filas={filasCalor}
        colorRgbDefault="13, 148, 136"
      />
    </div>
  );
}
