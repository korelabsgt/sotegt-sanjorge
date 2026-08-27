"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Cell,
} from "recharts";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Afiliado } from "../esquemas";
import { obtenerPoliticasConSubsAction } from "../forms/afiliados/catalogos";
import TablaCalorEstadisticas, {
  type FilaTablaCalor,
} from "./TablaCalorEstadisticas";

const COLORES_SUB = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#06b6d4",
  "#f97316",
  "#84cc16",
  "#ef4444",
  "#14b8a6",
];

interface Props {
  afiliados: Afiliado[];
}

type CatalogoPolitica = { politica: string; subs: string[] };

type DatosPolitica = {
  datos: { name: string; value: number; color: string }[];
  total: number;
  tieneSubs: boolean;
};

function MiniPolitica({
  titulo,
  datos,
  total,
  tieneSubs,
}: {
  titulo: string;
  datos: { name: string; value: number; color: string }[];
  total: number;
  tieneSubs: boolean;
}) {
  const filasCalor = useMemo((): FilaTablaCalor[] => {
    if (total <= 0) return [];
    return datos
      .filter((d) => d.value > 0)
      .map((d) => ({
        etiqueta: d.name,
        valor: d.value,
        porcentaje: (d.value / total) * 100,
      }));
  }, [datos, total]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-xl text-xs md:text-sm z-50">
          <p className="font-black text-gray-800 mb-1 uppercase text-sm">
            {payload[0].payload.name}
          </p>
          <p className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: payload[0].payload.color }}
            />
            <strong className="text-lg text-gray-900 md:text-xl">
              {payload[0].value}
            </strong>
            <span className="text-gray-500">
              ({total > 0 ? ((payload[0].value / total) * 100).toFixed(0) : 0}%)
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border rounded-xl p-5 shadow-sm flex flex-col w-full">
      <h5 className="text-sm font-black text-gray-700 uppercase mb-1 md:text-base">
        {titulo}
      </h5>
      <p className="text-xs text-gray-500 font-bold mb-3 md:text-sm">
        Total: {total.toLocaleString()}
        {!tieneSubs ? " · sin subprogramas" : ""}
      </p>

      <div className="w-full h-[200px] md:h-[360px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={datos}
            margin={{ top: 24, right: 10, left: -20, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f0f0f0"
            />
            <XAxis
              dataKey="name"
              tick={false}
              axisLine={false}
              tickLine={false}
              interval={0}
              height={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              allowDecimals={false}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "#f9fafb", radius: 6 }}
            />
            <Bar dataKey="value" barSize={32} radius={[6, 6, 0, 0]}>
              {datos.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                fontSize={13}
                fontWeight="900"
                fill="#374151"
                formatter={(v: number) => (v > 0 ? v : "")}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 border-t pt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {datos.map((d, i) => (
          <div key={i} className="flex items-center gap-2 text-xs md:text-sm">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: d.color }}
            />
            <span className="text-gray-600 flex-1 leading-tight">{d.name}</span>
            <span className="font-black text-gray-800 tabular-nums">
              {d.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      {tieneSubs && (
        <TablaCalorEstadisticas
          titulo={`Tabla de calor · ${titulo}`}
          descripcion="Intensidad por subprograma de interés"
          filas={filasCalor}
          colorRgbDefault="99, 102, 241"
        />
      )}
    </div>
  );
}

export default function Politicas({ afiliados }: Props) {
  const { data: catalogo = [], isPending } = useQuery({
    queryKey: ["politicas-con-subs"],
    queryFn: () => obtenerPoliticasConSubsAction(),
    staleTime: 5 * 60_000,
  });

  const { chartDataMap, sinDefinir, politicasOrdenadas, filasCalorPoliticas } =
    useMemo(() => {
      const conteo: Record<string, Record<string, number>> = {};
      let sinDefinir = 0;

      afiliados.forEach((af) => {
        const politica = af.politica || null;
        if (!politica) {
          sinDefinir += 1;
          return;
        }
        const sub = af.sub_politica || "Sin subprograma";
        if (!conteo[politica]) conteo[politica] = {};
        conteo[politica][sub] = (conteo[politica][sub] || 0) + 1;
      });

      const extras: CatalogoPolitica[] = Object.keys(conteo)
        .filter((p) => !catalogo.some((c) => c.politica === p))
        .map((p) => ({ politica: p, subs: Object.keys(conteo[p]) }));

      const catalogoCompleto: CatalogoPolitica[] = [...catalogo, ...extras];

      const chartDataMap: Record<string, DatosPolitica> = {};

      catalogoCompleto.forEach((pol) => {
        const tieneSubs = pol.subs.length > 0;
        const subsFromDB = tieneSubs ? pol.subs : ["Sin subprograma"];
        const conteoForPol = conteo[pol.politica] || {};
        const extraSubs = Object.keys(conteoForPol).filter(
          (s) => !subsFromDB.includes(s),
        );
        const allSubs = [...subsFromDB, ...extraSubs];

        let total = 0;
        const datos = allSubs.map((sub, i) => {
          const value = conteoForPol[sub] || 0;
          total += value;
          return {
            name: sub,
            value,
            color: COLORES_SUB[i % COLORES_SUB.length],
          };
        });

        chartDataMap[pol.politica] = { datos, total, tieneSubs };
      });

      const politicasOrdenadas = catalogoCompleto
        .map((c) => c.politica)
        .sort((a, b) => (chartDataMap[b]?.total ?? 0) - (chartDataMap[a]?.total ?? 0));

      const totalConPolitica = afiliados.length - sinDefinir;
      const filasCalorPoliticas: FilaTablaCalor[] = politicasOrdenadas
        .map((nombre) => ({
          etiqueta: nombre,
          valor: chartDataMap[nombre]?.total ?? 0,
          porcentaje:
            totalConPolitica > 0
              ? ((chartDataMap[nombre]?.total ?? 0) / afiliados.length) * 100
              : 0,
        }))
        .filter((f) => f.valor > 0);

      if (sinDefinir > 0) {
        filasCalorPoliticas.push({
          etiqueta: "Sin programa seleccionado",
          valor: sinDefinir,
          porcentaje:
            afiliados.length > 0 ? (sinDefinir / afiliados.length) * 100 : 0,
        });
      }

      return {
        chartDataMap,
        sinDefinir,
        politicasOrdenadas,
        filasCalorPoliticas,
      };
    }, [afiliados, catalogo]);

  return (
    <div className="w-full flex flex-col gap-6 p-2">
      <div className="flex flex-col items-start shrink-0">
        <h4 className="text-xl font-bold text-gray-800 uppercase">
          Intereses del grupo
        </h4>
        <p className="text-sm text-gray-500 italic">
          Programas de interés y subprogramas cuando existen
        </p>
      </div>

      {isPending ? (
        <div className="flex items-center justify-center py-16">
          <p className="text-sm text-gray-400 font-bold uppercase">
            Cargando catálogos...
          </p>
        </div>
      ) : (
        <>
          <TablaCalorEstadisticas
            titulo="Tabla de calor · programas de interés"
            descripcion="Intensidad por política respecto al total de afiliados"
            filas={filasCalorPoliticas}
            colorRgbDefault="99, 102, 241"
          />

          <div className="grid grid-cols-1 gap-6 w-full">
            {politicasOrdenadas.map((key) => {
              const data = chartDataMap[key] || {
                datos: [],
                total: 0,
                tieneSubs: false,
              };
              return (
                <MiniPolitica
                  key={key}
                  titulo={key}
                  datos={data.datos}
                  total={data.total}
                  tieneSubs={data.tieneSubs}
                />
              );
            })}
          </div>
        </>
      )}

      <div className="text-center text-xs text-gray-500 uppercase font-bold border-t border-gray-100 pt-3 md:text-sm">
        <p className="mb-1">
          Total de registros evaluados: {afiliados.length.toLocaleString()}
        </p>
        {sinDefinir > 0 && (
          <span>(Sin programa seleccionado: {sinDefinir.toLocaleString()})</span>
        )}
      </div>
    </div>
  );
}
