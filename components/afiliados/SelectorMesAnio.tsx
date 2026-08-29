"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MorphIcon } from "morphicons/react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide";
import { obtenerHistorialMensajesAction } from "@/components/dashboard/actions/mensajes";
import {
  anioMesGuatemala,
  desfaseAnioDesde,
  desfaseMesDesde,
  MESES_LARGOS_GT,
  partesPeriodoGT,
  type PeriodoMensajes,
} from "@/utils/formatoFechaGT";

type Props = {
  periodo: PeriodoMensajes;
  desfase: number;
  onChange: (desfase: number) => void;
};

export default function SelectorMesAnio({
  periodo,
  desfase,
  onChange,
}: Props) {
  const [abierto, setAbierto] = useState(false);
  const sel = partesPeriodoGT(periodo, desfase);
  const actual = partesPeriodoGT("mes", 0);
  const [vistaAnio, setVistaAnio] = useState(sel.year);
  const root = useRef<HTMLDivElement>(null);

  const { data: historial = [] } = useQuery({
    queryKey: ["historial-mensajes"],
    queryFn: obtenerHistorialMensajesAction,
  });

  const primer = useMemo(() => {
    if (historial.length === 0) {
      return { y: actual.year, m: actual.month };
    }
    return historial.reduce(
      (min, m) => {
        const p = anioMesGuatemala(m.created_at);
        if (p.y < min.y || (p.y === min.y && p.m < min.m)) return p;
        return min;
      },
      { y: actual.year, m: actual.month },
    );
  }, [historial, actual.year, actual.month]);

  const anioMin = primer.y;

  useEffect(() => {
    if (abierto) setVistaAnio(sel.year);
  }, [abierto, sel.year]);

  useEffect(() => {
    const cerrar = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("mousedown", cerrar);
    return () => document.removeEventListener("mousedown", cerrar);
  }, []);

  const esFuturo = (y: number, m: number) =>
    y > actual.year || (y === actual.year && m > actual.month);

  const esAntesDelPrimero = (y: number, m: number) =>
    y < primer.y || (y === primer.y && m < primer.m);

  const aplicar = (y: number, m: number) => {
    if (esAntesDelPrimero(y, m) || esFuturo(y, m)) return;
    if (periodo === "anio") {
      onChange(Math.min(0, desfaseAnioDesde(y)));
    } else {
      onChange(Math.min(0, desfaseMesDesde(y, m)));
    }
    setAbierto(false);
  };

  const desfaseMin =
    periodo === "anio"
      ? desfaseAnioDesde(anioMin)
      : desfaseMesDesde(primer.y, primer.m);

  const atras = () => {
    if (desfase <= desfaseMin) return;
    onChange(desfase - 1);
  };
  const adelante = () => {
    if (desfase >= 0) return;
    onChange(Math.min(0, desfase + 1));
  };

  const etiqueta =
    periodo === "anio"
      ? String(sel.year)
      : `${MESES_LARGOS_GT[sel.month - 1]} ${sel.year}`;

  const anios = Array.from(
    { length: Math.max(0, actual.year - anioMin + 1) },
    (_, i) => anioMin + i,
  );

  return (
    <div ref={root} className="relative w-full sm:w-auto">
      <div className="flex w-full items-center gap-1">
        <button
          type="button"
          onClick={atras}
          disabled={desfase <= desfaseMin}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-green-800 hover:bg-white disabled:opacity-30"
          aria-label="Periodo anterior"
        >
          <MorphIcon
            icon={ChevronLeft}
            size={16}
            strokeWidth={2.25}
            spring="snappy"
            className="shrink-0"
            aria-hidden
          />
        </button>
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white px-2.5 text-xs font-bold text-green-900 shadow-sm ring-1 ring-green-200 sm:min-w-[9.5rem] sm:flex-none"
        >
          <MorphIcon
            icon={CalendarDays}
            size={14}
            strokeWidth={2.25}
            spring="snappy"
            className="shrink-0 text-green-600"
            aria-hidden
          />
          {etiqueta}
        </button>
        <button
          type="button"
          onClick={adelante}
          disabled={desfase >= 0}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-green-800 hover:bg-white disabled:opacity-30"
          aria-label="Periodo siguiente"
        >
          <MorphIcon
            icon={ChevronRight}
            size={16}
            strokeWidth={2.25}
            spring="snappy"
            className="shrink-0"
            aria-hidden
          />
        </button>
      </div>
      {abierto ? (
        <div className="absolute inset-x-0 z-40 mt-1.5 w-full rounded-2xl bg-white p-3 shadow-xl ring-1 ring-green-100 sm:inset-x-auto sm:right-0 sm:w-64">
          {periodo === "anio" ? (
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {anios.map((y) => {
                const activo = y === sel.year;
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => aplicar(y, 1)}
                    className={`h-8 rounded-lg text-xs font-bold transition-colors ${
                      activo
                        ? "bg-green-600 text-white"
                        : "text-green-900 hover:bg-green-50"
                    }`}
                  >
                    {y}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setVistaAnio((y) => y - 1)}
                  disabled={vistaAnio <= anioMin}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-green-800 hover:bg-green-50 disabled:opacity-30"
                  aria-label="Año anterior"
                >
                  <MorphIcon
                    icon={ChevronLeft}
                    size={14}
                    strokeWidth={2.25}
                    spring="snappy"
                    className="shrink-0"
                    aria-hidden
                  />
                </button>
                <p className="text-xs font-black text-green-900">{vistaAnio}</p>
                <button
                  type="button"
                  onClick={() => setVistaAnio((y) => y + 1)}
                  disabled={vistaAnio >= actual.year}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-green-800 hover:bg-green-50 disabled:opacity-30"
                  aria-label="Año siguiente"
                >
                  <MorphIcon
                    icon={ChevronRight}
                    size={14}
                    strokeWidth={2.25}
                    spring="snappy"
                    className="shrink-0"
                    aria-hidden
                  />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {MESES_LARGOS_GT.map((nombre, i) => {
                  const m = i + 1;
                  const fuera =
                    esFuturo(vistaAnio, m) || esAntesDelPrimero(vistaAnio, m);
                  const activo = vistaAnio === sel.year && m === sel.month;
                  return (
                    <button
                      key={nombre}
                      type="button"
                      disabled={fuera}
                      onClick={() => aplicar(vistaAnio, m)}
                      className={`h-8 rounded-lg text-[10px] font-bold transition-colors ${
                        fuera
                          ? "cursor-not-allowed text-slate-300"
                          : activo
                            ? "bg-green-600 text-white"
                            : "text-green-900 hover:bg-green-50"
                      }`}
                    >
                      {nombre.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
