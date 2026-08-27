"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { useState, useEffect, useMemo } from "react";
import type { Afiliado } from "../esquemas";

interface Props {
  afiliados: Afiliado[];
}

type RangoEdad = {
  name: string;
  corto: string;
  min: number;
  max: number;
  hombres: number;
  mujeres: number;
};

function opacidadCalor(valor: number, maximo: number): number {
  if (maximo <= 0 || valor <= 0) return 0;
  return 0.12 + (valor / maximo) * 0.88;
}

function colorTextoCalor(opacidad: number): string {
  return opacidad >= 0.55 ? "#ffffff" : "#1e293b";
}

export default function Edades({ afiliados }: Props) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const rangos = useMemo((): RangoEdad[] => {
    const base: RangoEdad[] = [
      { name: "Jóvenes (18-30)", corto: "Jóvenes", min: 18, max: 30, hombres: 0, mujeres: 0 },
      { name: "Adultos (31-60)", corto: "Adultos", min: 31, max: 60, hombres: 0, mujeres: 0 },
      { name: "Mayores (61+)", corto: "Mayores", min: 61, max: 150, hombres: 0, mujeres: 0 },
    ];

    afiliados.forEach((af) => {
      const nacimiento = new Date(af.nacimiento);
      const edad = new Date().getFullYear() - nacimiento.getFullYear();
      const rango = base.find((r) => edad >= r.min && edad <= r.max);
      if (!rango) return;
      if (af.sexo === "M") rango.hombres += 1;
      else rango.mujeres += 1;
    });

    return base;
  }, [afiliados]);

  const totalesGenero = useMemo(() => {
    let hombres = 0;
    let mujeres = 0;
    rangos.forEach((r) => {
      hombres += r.hombres;
      mujeres += r.mujeres;
    });
    return { hombres, mujeres };
  }, [rangos]);

  const filasHorizontales = useMemo(
    () => [
      {
        name: "Total",
        corto: "Total",
        hombres: totalesGenero.hombres,
        mujeres: totalesGenero.mujeres,
      },
      ...rangos.map((r) => ({
        name: r.name,
        corto: r.corto,
        hombres: r.hombres,
        mujeres: r.mujeres,
      })),
    ],
    [rangos, totalesGenero],
  );

  const filasCalor = useMemo(
    () => [
      ...rangos.map((r) => ({
        etiqueta: r.name,
        hombres: r.hombres,
        mujeres: r.mujeres,
        total: r.hombres + r.mujeres,
      })),
      {
        etiqueta: "Total",
        hombres: totalesGenero.hombres,
        mujeres: totalesGenero.mujeres,
        total: totalesGenero.hombres + totalesGenero.mujeres,
      },
    ],
    [rangos, totalesGenero],
  );

  const maximoCalor = useMemo(() => {
    let max = 0;
    filasCalor.forEach((f) => {
      max = Math.max(max, f.hombres, f.mujeres, f.total);
    });
    return max;
  }, [filasCalor]);

  return (
    <div className="w-full flex flex-col gap-6 p-2">
      <div className="shrink-0">
        <h4 className="text-xs md:text-lg font-bold text-gray-800 uppercase text-center md:text-left">
          Demografía del Grupo
        </h4>
        <p className="text-sm text-gray-500 text-center md:text-left">
          Distribución por rangos de edad y género
        </p>
      </div>

      <div className="h-[320px] w-full shrink-0 overflow-x-auto overflow-y-hidden pb-2 scrollbar-thin scrollbar-thumb-gray-300 md:h-[360px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rangos}
            margin={{ top: 20, right: 10, left: -20, bottom: 20 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f0f0f0"
            />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 9, fontWeight: 700, fill: "#374151" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 9, fill: "#9ca3af" }}
            />
            <Tooltip cursor={{ fill: "#f9fafb", radius: 8 }} />
            <Legend
              verticalAlign="top"
              height={40}
              iconType="circle"
              wrapperStyle={{ fontSize: "9px" }}
            />
            <Bar
              dataKey="hombres"
              name="Hombres"
              fill="#3b82f6"
              radius={[6, 6, 0, 0]}
              barSize={isMobile ? 20 : 40}
            >
              <LabelList
                dataKey="hombres"
                position="top"
                fill="#1e40af"
                fontSize={9}
                fontWeight="900"
              />
            </Bar>
            <Bar
              dataKey="mujeres"
              name="Mujeres"
              fill="#ec4899"
              radius={[6, 6, 0, 0]}
              barSize={isMobile ? 20 : 40}
            >
              <LabelList
                dataKey="mujeres"
                position="top"
                fill="#9d174d"
                fontSize={9}
                fontWeight="900"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="shrink-0 border-t border-gray-100 pt-4">
        <h5 className="mb-1 text-[10px] font-black uppercase tracking-wide text-gray-600 md:text-xs">
          Comparativa horizontal · género
        </h5>
        <p className="mb-3 text-[11px] text-gray-500">
          Una barra por fila: hombres a la izquierda, mujeres a la derecha
        </p>
        <div className="mb-4 flex items-center justify-center gap-6 text-xs font-black uppercase md:text-sm">
          <span className="flex items-center gap-2 text-blue-700">
            <span className="h-3.5 w-3.5 rounded-sm bg-blue-500 md:h-4 md:w-4" />
            Hombres
          </span>
          <span className="flex items-center gap-2 text-pink-700">
            <span className="h-3.5 w-3.5 rounded-sm bg-pink-500 md:h-4 md:w-4" />
            Mujeres
          </span>
        </div>
        <div className="flex flex-col gap-4 md:gap-5">
          {filasHorizontales.map((fila) => {
            const total = fila.hombres + fila.mujeres;
            const pctHombresBar = total > 0 ? (fila.hombres / total) * 100 : 50;
            const pctMujeresBar = total > 0 ? (fila.mujeres / total) * 100 : 50;
            const pctHombres =
              total > 0 ? Math.round((fila.hombres / total) * 100) : 0;
            const pctMujeres =
              total > 0 ? Math.round((fila.mujeres / total) * 100) : 0;
            const esTotal = fila.corto === "Total";

            return (
              <div key={fila.corto} className="w-full">
                <div className="mb-1.5">
                  {esTotal ? (
                    <p className="text-xs font-black uppercase tracking-wide text-slate-800 md:text-sm">
                      Total:{" "}
                      <span className="tabular-nums text-slate-900">
                        {total.toLocaleString()} Reg
                      </span>
                    </p>
                  ) : (
                    <p className="text-xs font-black uppercase tracking-wide text-slate-800 md:text-sm">
                      {fila.name}
                    </p>
                  )}
                </div>
                <div className="flex h-5 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-100 shadow-inner md:h-6">
                  <div
                    className="bg-blue-500 transition-all"
                    style={{ width: `${pctHombresBar}%` }}
                    title={`Hombres: ${fila.hombres} (${pctHombres}%)`}
                  />
                  <div
                    className="bg-pink-500 transition-all"
                    style={{ width: `${pctMujeresBar}%` }}
                    title={`Mujeres: ${fila.mujeres} (${pctMujeres}%)`}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-4">
                  <p className="text-xs font-black tabular-nums text-blue-700 md:text-sm">
                    <span className="mr-1.5 text-[10px] font-bold uppercase text-blue-600 md:text-xs">
                      Hombres
                    </span>
                    {fila.hombres.toLocaleString()}{" "}
                    <span className="font-bold text-blue-600/90">
                      ({pctHombres}%)
                    </span>
                  </p>
                  <p className="text-xs font-black tabular-nums text-pink-700 md:text-sm">
                    <span className="mr-1.5 text-[10px] font-bold uppercase text-pink-600 md:text-xs">
                      Mujeres
                    </span>
                    {fila.mujeres.toLocaleString()}{" "}
                    <span className="font-bold text-pink-600/90">
                      ({pctMujeres}%)
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 border-t border-gray-100 pt-4">
          <h5 className="mb-1 text-[10px] font-black uppercase tracking-wide text-gray-600 md:text-xs">
            Tabla de calor
          </h5>
          <p className="mb-3 text-[11px] text-gray-500">
            Intensidad por cantidad en cada rango y género
          </p>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full min-w-[320px] border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-slate-50">
                  <th className="px-3 py-2.5 text-left text-[10px] font-black uppercase tracking-wide text-slate-600 md:text-xs">
                    Rango
                  </th>
                  <th className="px-3 py-2.5 text-center text-[10px] font-black uppercase tracking-wide text-blue-700 md:text-xs">
                    Hombres
                  </th>
                  <th className="px-3 py-2.5 text-center text-[10px] font-black uppercase tracking-wide text-pink-700 md:text-xs">
                    Mujeres
                  </th>
                  <th className="px-3 py-2.5 text-center text-[10px] font-black uppercase tracking-wide text-slate-700 md:text-xs">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {filasCalor.map((fila) => {
                  const opH = opacidadCalor(fila.hombres, maximoCalor);
                  const opM = opacidadCalor(fila.mujeres, maximoCalor);
                  const opT = opacidadCalor(fila.total, maximoCalor);
                  const esTotal = fila.etiqueta === "Total";

                  return (
                    <tr
                      key={fila.etiqueta}
                      className={
                        esTotal
                          ? "border-t-2 border-slate-300 font-black"
                          : "border-b border-gray-100"
                      }
                    >
                      <td className="px-3 py-2.5 text-left font-bold uppercase text-slate-800">
                        {fila.etiqueta}
                      </td>
                      <td
                        className="px-3 py-2.5 text-center font-black tabular-nums transition-colors"
                        style={{
                          backgroundColor: `rgba(59, 130, 246, ${opH})`,
                          color: colorTextoCalor(opH),
                        }}
                      >
                        {fila.hombres.toLocaleString()}
                      </td>
                      <td
                        className="px-3 py-2.5 text-center font-black tabular-nums transition-colors"
                        style={{
                          backgroundColor: `rgba(236, 72, 153, ${opM})`,
                          color: colorTextoCalor(opM),
                        }}
                      >
                        {fila.mujeres.toLocaleString()}
                      </td>
                      <td
                        className="px-3 py-2.5 text-center font-black tabular-nums transition-colors"
                        style={{
                          backgroundColor: `rgba(100, 116, 139, ${opT})`,
                          color: colorTextoCalor(opT),
                        }}
                      >
                        {fila.total.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
