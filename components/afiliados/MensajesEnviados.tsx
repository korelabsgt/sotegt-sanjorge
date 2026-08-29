"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogPanel } from "@headlessui/react";
import { MorphIcon } from "morphicons/react";
import {
  Calendar,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Megaphone,
  MessageSquareText,
  Radio,
  ScanSearch,
  Search,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide";
import {
  obtenerHistorialMensajesAction,
  type MensajeHistorial,
  type UsuarioDestino,
} from "@/components/dashboard/actions/mensajes";
import { mensajeEnPeriodo, type PeriodoMensajes } from "@/utils/formatoFechaGT";
import { stripHtml } from "@/lib/mensaje-html";
import MensajeHtml from "./MensajeHtml";
import FechaHoraMensaje from "./FechaHoraMensaje";

type HoverDetalle =
  | "cerrar"
  | "titulo"
  | "fecha"
  | "publico"
  | "vistas"
  | null;

type Props = {
  usuarios: UsuarioDestino[];
  searchTerm: string;
  embedded?: boolean;
  periodo?: PeriodoMensajes;
  desfase?: number;
};

function nombreUsuario(usuarios: UsuarioDestino[], uid: string): string {
  const u = usuarios.find((l) => l.id === uid);
  if (!u) return "Usuario Desconocido";
  const nombre = `${u.nombres ?? ""} ${u.apellidos ?? ""}`.trim();
  return nombre || u.nombres || "Usuario Desconocido";
}

function coincideBusqueda(
  m: MensajeHistorial,
  term: string,
  usuarios: UsuarioDestino[],
): boolean {
  const t = term.trim().toLowerCase();
  if (!t) return true;
  if (stripHtml(m.mensaje).toLowerCase().includes(t)) return true;
  if (stripHtml(m.titulo ?? "").toLowerCase().includes(t)) return true;
  if (m.publico_objetivo.toLowerCase().includes(t)) return true;
  return (m.usuarios_especificos ?? []).some((uid) =>
    nombreUsuario(usuarios, uid).toLowerCase().includes(t),
  );
}

function etiquetaPublico(publico: string): string {
  if (publico === "Usuarios Específicos") return "Específicos";
  return publico;
}

function filasLectura(m: MensajeHistorial) {
  if (m.publico_objetivo === "Usuarios Específicos") {
    return (m.usuarios_especificos ?? []).map((uid) => ({
      uid,
      lectura: m.sis_mensajes_lecturas.find((l) => l.user_id === uid),
    }));
  }
  return m.sis_mensajes_lecturas.map((l) => ({
    uid: l.user_id,
    lectura: l,
  }));
}

export default function MensajesEnviados({
  usuarios,
  searchTerm,
  embedded = false,
  periodo = "mes",
  desfase = 0,
}: Props) {
  const [seleccionado, setSeleccionado] = useState<MensajeHistorial | null>(
    null,
  );
  const [busquedaLecturas, setBusquedaLecturas] = useState("");
  const [hover, setHover] = useState<HoverDetalle>(null);
  const [searchFocus, setSearchFocus] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState<number | "all">(15);
  const [currentPage, setCurrentPage] = useState(1);

  const { data: historial = [], isPending } = useQuery({
    queryKey: ["historial-mensajes"],
    queryFn: obtenerHistorialMensajesAction,
  });

  const filtrados = useMemo(
    () =>
      historial.filter(
        (m) =>
          coincideBusqueda(m, searchTerm, usuarios) &&
          mensajeEnPeriodo(m.created_at, periodo, desfase),
      ),
    [historial, searchTerm, usuarios, periodo, desfase],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, periodo, desfase, itemsPerPage]);

  const porPagina = itemsPerPage === "all" ? filtrados.length : itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(filtrados.length / (porPagina || 1)));
  const pagina = Math.min(currentPage, totalPages);
  const paginados =
    itemsPerPage === "all"
      ? filtrados
      : filtrados.slice((pagina - 1) * porPagina, pagina * porPagina);

  const filas = seleccionado ? filasLectura(seleccionado) : [];
  const vistasDetalle = filas.filter((f) => f.lectura).length;
  const totalDetalle = filas.length;
  const terminoLectura = busquedaLecturas.trim().toLowerCase();
  const filasFiltradas = terminoLectura
    ? filas.filter((f) =>
        nombreUsuario(usuarios, f.uid).toLowerCase().includes(terminoLectura),
      )
    : filas;

  const cerrarDetalle = () => {
    setSeleccionado(null);
    setBusquedaLecturas("");
    setHover(null);
    setSearchFocus(false);
  };

  if (isPending) {
    return (
      <div className={embedded ? "overflow-x-auto" : "overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/90"}>
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-black uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Mensaje</th>
              <th className="px-4 py-3">Público</th>
              <th className="px-4 py-3 text-right">Vistas</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="animate-pulse border-b border-slate-50 last:border-0">
                <td className="px-4 py-3.5">
                  <div className="h-5 w-14 rounded-full bg-slate-200" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-36 rounded bg-slate-200" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-24 rounded bg-slate-200" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-40 rounded bg-slate-200" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-5 w-20 rounded-full bg-slate-200" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="ml-auto h-4 w-8 rounded bg-slate-200" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (filtrados.length === 0) {
    return (
      <div
        className={
          embedded
            ? "px-6 py-12 text-center text-xs font-semibold text-slate-400 xl:text-xl"
            : "rounded-2xl border border-dashed border-slate-200 px-6 py-12 text-center text-sm font-semibold text-slate-400"
        }
      >
        {historial.length === 0
          ? "No hay mensajes enviados."
          : "Sin coincidencias."}
      </div>
    );
  }

  return (
    <>
      <div
        className={
          embedded
            ? "overflow-x-auto"
            : "overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/90"
        }
      >
        <div className={embedded ? undefined : "overflow-x-auto"}>
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-black uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Título</th>
                <th className="px-4 py-3">Mensaje</th>
                <th className="px-4 py-3">Público</th>
                <th className="px-4 py-3 text-right">Vistas</th>
              </tr>
            </thead>
            <tbody>
              {paginados.map((m) => {
                const vistas = m.sis_mensajes_lecturas?.length ?? 0;
                return (
                  <tr
                    key={m.id}
                    onClick={() => {
                      setBusquedaLecturas("");
                      setSeleccionado(m);
                    }}
                    className="cursor-pointer border-b border-slate-50 last:border-0 transition-colors hover:bg-green-50/40"
                  >
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${
                          m.activo
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {m.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold text-slate-500">
                      <FechaHoraMensaje fecha={m.created_at} />
                    </td>
                    <td className="max-w-[180px] truncate px-4 py-3.5 text-sm font-bold text-slate-900">
                      {stripHtml(m.titulo ?? "") || "Sin título"}
                    </td>
                    <td className="max-w-[280px] truncate px-4 py-3.5 text-sm text-slate-600">
                      {stripHtml(m.mensaje)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-slate-600">
                        {etiquetaPublico(m.publico_objetivo)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="inline-flex items-center justify-end gap-1 text-xs font-bold text-slate-600">
                        <MorphIcon
                          icon={Eye}
                          size={14}
                          strokeWidth={2.25}
                          spring="snappy"
                          className="shrink-0 text-green-600"
                          aria-hidden
                        />
                        {vistas}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-center gap-3 px-3 py-3 md:flex-row md:gap-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={pagina === 1 || itemsPerPage === "all"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-green-200 text-green-700 disabled:opacity-40"
              aria-label="Página anterior"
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
            <span className="min-w-[4.5rem] text-center text-xs font-black text-slate-800">
              {pagina} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={pagina === totalPages || itemsPerPage === "all"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-green-200 text-green-700 disabled:opacity-40"
              aria-label="Página siguiente"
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
          <select
            value={itemsPerPage}
            onChange={(e) => {
              const v = e.target.value;
              setItemsPerPage(v === "all" ? "all" : Number(v));
            }}
            className="h-8 rounded-lg border border-green-200 bg-white px-2 text-xs font-black uppercase text-green-700 outline-none"
          >
            <option value={15}>15</option>
            <option value={30}>30</option>
            <option value={45}>45</option>
            <option value="all">Todos</option>
          </select>
        </div>
      </div>

      <Dialog
        open={!!seleccionado}
        onClose={cerrarDetalle}
        className="relative z-[200]"
      >
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
          aria-hidden="true"
        />
        <div className="fixed inset-0 flex items-stretch justify-center p-0 md:items-center md:p-6">
          <DialogPanel className="flex h-dvh w-full max-w-none flex-col overflow-hidden rounded-none bg-white shadow-2xl shadow-slate-950/30 ring-1 ring-slate-900/10 md:h-auto md:max-h-[min(92vh,860px)] md:max-w-5xl md:rounded-3xl xl:max-w-6xl">
            {seleccionado ? (
              <>
                <div className="flex w-full shrink-0 items-center justify-between gap-3 bg-green-600 px-4 py-3 xl:px-6 xl:py-4">
                  <div
                    className="flex min-w-0 flex-1 items-center gap-2"
                    onMouseEnter={() => setHover("titulo")}
                    onMouseLeave={() => setHover(null)}
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 xl:h-11 xl:w-11">
                      <MorphIcon
                        icon={hover === "titulo" ? Radio : Megaphone}
                        size={20}
                        strokeWidth={2.25}
                        spring="snappy"
                        className="shrink-0 text-white"
                        aria-hidden
                      />
                    </span>
                    <p className="truncate text-xs font-black uppercase tracking-wide text-white xl:text-xl">
                      Detalle de difusión
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={cerrarDetalle}
                    onMouseEnter={() => setHover("cerrar")}
                    onMouseLeave={() => setHover(null)}
                    className="shrink-0 rounded-xl p-1.5 text-white transition-colors hover:bg-white/15 xl:p-2"
                    aria-label="Cerrar"
                  >
                    <MorphIcon
                      icon={hover === "cerrar" ? XCircle : X}
                      size={22}
                      strokeWidth={2.25}
                      spring="snappy"
                      className="shrink-0"
                      aria-hidden
                    />
                  </button>
                </div>
                <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-2">
                  <div className="min-h-0 space-y-4 overflow-y-auto border-b border-slate-200 bg-white px-4 py-4 md:border-b-0 md:border-r xl:space-y-6 xl:px-6 xl:py-6">
                    <div>
                      <h3 className="text-xs font-black tracking-tight text-slate-900 xl:text-xl">
                        <MensajeHtml
                          html={seleccionado.titulo?.trim() || "Sin título"}
                          className="text-xs font-black xl:text-xl"
                        />
                      </h3>
                      <p
                        className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 xl:mt-3 xl:text-xl"
                        onMouseEnter={() => setHover("fecha")}
                        onMouseLeave={() => setHover(null)}
                      >
                        <MorphIcon
                          icon={hover === "fecha" ? CalendarClock : Calendar}
                          size={18}
                          strokeWidth={2.25}
                          spring="snappy"
                          className="shrink-0 text-green-600"
                          aria-hidden
                        />
                        <FechaHoraMensaje fecha={seleccionado.created_at} />
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 xl:gap-3">
                      <div
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 xl:px-4 xl:py-3.5"
                        onMouseEnter={() => setHover("publico")}
                        onMouseLeave={() => setHover(null)}
                      >
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 xl:text-xl">
                          <MorphIcon
                            icon={hover === "publico" ? UserCheck : Users}
                            size={18}
                            strokeWidth={2.25}
                            spring="snappy"
                            className="shrink-0 text-green-600"
                            aria-hidden
                          />
                          Público
                        </div>
                        <p className="mt-1 text-xs font-black text-slate-900 xl:mt-1.5 xl:text-xl">
                          {etiquetaPublico(seleccionado.publico_objetivo)}
                        </p>
                      </div>
                      <div
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 xl:px-4 xl:py-3.5"
                        onMouseEnter={() => setHover("vistas")}
                        onMouseLeave={() => setHover(null)}
                      >
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 xl:text-xl">
                          <MorphIcon
                            icon={hover === "vistas" ? EyeOff : Eye}
                            size={18}
                            strokeWidth={2.25}
                            spring="snappy"
                            className="shrink-0 text-green-600"
                            aria-hidden
                          />
                          Vistas
                        </div>
                        <p className="mt-1 text-xs font-black text-green-700 xl:mt-1.5 xl:text-xl">
                          {totalDetalle > 0
                            ? `${vistasDetalle} de ${totalDetalle}`
                            : vistasDetalle}
                        </p>
                      </div>
                    </div>
                    <section>
                      <p className="mb-2 inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-slate-500 xl:mb-3 xl:text-xl">
                        <MorphIcon
                          icon={MessageSquareText}
                          size={18}
                          strokeWidth={2.25}
                          spring="snappy"
                          className="shrink-0 text-green-600"
                          aria-hidden
                        />
                        Mensaje
                      </p>
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 xl:px-5 xl:py-4">
                        <MensajeHtml
                          html={seleccionado.mensaje}
                          className="text-xs leading-relaxed text-slate-800 xl:text-xl"
                        />
                      </div>
                    </section>
                  </div>
                  <div className="flex min-h-0 flex-col bg-slate-100">
                    <div className="flex shrink-0 flex-col gap-2 border-b border-slate-200 px-3 py-2.5 sm:flex-row sm:items-center xl:gap-3 xl:px-4 xl:py-3">
                      <p className="shrink-0 text-xs font-black uppercase tracking-[0.14em] text-slate-600 xl:text-xl">
                        Lecturas
                        {totalDetalle > 0 ? (
                          <span className="ml-2 font-bold normal-case tracking-normal text-slate-500">
                            {vistasDetalle}/{totalDetalle}
                          </span>
                        ) : null}
                      </p>
                      <label className="relative min-w-0 flex-1">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <MorphIcon
                            icon={
                              searchFocus || busquedaLecturas
                                ? ScanSearch
                                : Search
                            }
                            size={18}
                            strokeWidth={2.25}
                            spring="snappy"
                            className="shrink-0"
                            aria-hidden
                          />
                        </span>
                        <input
                          type="search"
                          value={busquedaLecturas}
                          onChange={(e) => setBusquedaLecturas(e.target.value)}
                          onFocus={() => setSearchFocus(true)}
                          onBlur={() => setSearchFocus(false)}
                          placeholder="Buscar destinatario"
                          className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-xs font-medium text-slate-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20 xl:h-11 xl:text-xl"
                        />
                      </label>
                    </div>
                    <div className="min-h-0 flex-1 overflow-auto">
                      {filas.length === 0 ? (
                        <p className="px-4 py-8 text-center text-xs font-semibold text-slate-400 xl:px-6 xl:py-10 xl:text-xl">
                          Nadie ha visto este mensaje aún.
                        </p>
                      ) : filasFiltradas.length === 0 ? (
                        <p className="px-4 py-8 text-center text-xs font-semibold text-slate-400 xl:px-6 xl:py-10 xl:text-xl">
                          Sin coincidencias.
                        </p>
                      ) : (
                        <table className="w-full min-w-[320px] text-left">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-400 xl:text-xl">
                              <th className="px-3 py-2.5 xl:px-4 xl:py-3">
                                Destinatario
                              </th>
                              <th className="px-3 py-2.5 xl:px-4 xl:py-3">
                                Estado
                              </th>
                              <th className="px-3 py-2.5 xl:px-4 xl:py-3">
                                Fecha
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {filasFiltradas.map(({ uid, lectura }) => (
                              <tr
                                key={uid}
                                className="border-b border-slate-100 bg-white last:border-0"
                              >
                                <td className="max-w-[160px] truncate px-3 py-2.5 text-xs font-bold text-slate-900 xl:px-4 xl:py-3 xl:text-xl">
                                  {nombreUsuario(usuarios, uid)}
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5 text-xs font-semibold xl:px-4 xl:py-3 xl:text-xl">
                                  {lectura ? (
                                    <span className="text-green-700">Visto</span>
                                  ) : (
                                    <span className="text-slate-500">
                                      Pendiente
                                    </span>
                                  )}
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5 text-xs font-semibold text-slate-500 xl:px-4 xl:py-3 xl:text-xl">
                                  {lectura ? (
                                    <FechaHoraMensaje fecha={lectura.leido_en} />
                                  ) : (
                                    "—"
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 md:hidden">
                  <button
                    type="button"
                    onClick={cerrarDetalle}
                    className="flex h-11 w-full items-center justify-center rounded-xl bg-green-600 text-xs font-bold text-white"
                  >
                    Salir
                  </button>
                </div>
              </>
            ) : null}
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
