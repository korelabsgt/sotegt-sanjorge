"use client";

import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogPanel } from "@headlessui/react";
import { CheckCircle2, Clock, X } from "lucide-react";
import {
  obtenerHistorialMensajesAction,
  type MensajeHistorial,
  type UsuarioDestino,
} from "@/components/dashboard/actions/mensajes";
import { formatearFechaHoraMensajeLargo } from "@/utils/formatoFechaGT";

type Props = {
  usuarios: UsuarioDestino[];
  searchTerm: string;
};

function nombreUsuario(
  usuarios: UsuarioDestino[],
  uid: string,
): string {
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
  if (m.mensaje.toLowerCase().includes(t)) return true;
  if ((m.titulo ?? "").toLowerCase().includes(t)) return true;
  if (m.publico_objetivo.toLowerCase().includes(t)) return true;
  return (m.usuarios_especificos ?? []).some((uid) =>
    nombreUsuario(usuarios, uid).toLowerCase().includes(t),
  );
}

export default function MensajesEnviados({ usuarios, searchTerm }: Props) {
  const [seleccionado, setSeleccionado] = useState<MensajeHistorial | null>(
    null,
  );

  const { data: historial = [], isPending } = useQuery({
    queryKey: ["historial-mensajes"],
    queryFn: obtenerHistorialMensajesAction,
  });

  const filtrados = useMemo(
    () => historial.filter((m) => coincideBusqueda(m, searchTerm, usuarios)),
    [historial, searchTerm, usuarios],
  );

  if (isPending) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  if (filtrados.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 dark:border-neutral-700 px-6 py-12 text-center text-sm font-semibold text-gray-500">
        No hay mensajes enviados.
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtrados.map((m) => {
          const vistas = m.sis_mensajes_lecturas?.length ?? 0;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSeleccionado(m)}
              className="rounded-2xl border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-md hover:scale-[1.01] p-5 text-left transition"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span
                  className={`text-[10px] uppercase tracking-wider font-black px-2 py-0.5 rounded-full ${
                    m.activo
                      ? "bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300"
                      : "bg-gray-100 text-gray-500 dark:bg-neutral-800"
                  }`}
                >
                  {m.activo ? "ACTIVO" : "INACTIVO"}
                </span>
                <span className="text-[11px] text-gray-400 font-medium">
                  {new Date(m.created_at).toLocaleDateString()}
                </span>
              </div>
              {m.titulo?.trim() ? (
                <p className="text-xs font-black uppercase text-gray-700 dark:text-gray-200 mb-1 truncate">
                  {m.titulo}
                </p>
              ) : null}
              <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3 mb-4">
                {m.mensaje}
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wide rounded-full bg-slate-100 dark:bg-neutral-800 px-2 py-1 text-slate-600">
                  {m.publico_objetivo}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  {vistas} Vistas
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <Dialog
        open={!!seleccionado}
        onClose={() => setSeleccionado(null)}
        className="relative z-[200]"
      >
        <div className="fixed inset-0 bg-black/80" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-0 md:p-4">
          <DialogPanel className="w-screen h-screen md:h-[90vh] md:max-w-4xl md:rounded-2xl bg-white dark:bg-neutral-900 overflow-hidden flex flex-col">
            {seleccionado ? (
              <Fragment>
                <div className="flex items-start justify-between gap-3 px-5 py-4 border-b shrink-0">
                  <div>
                    <h3 className="text-lg font-black">Detalles del Mensaje</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Enviado el{" "}
                      {formatearFechaHoraMensajeLargo(seleccionado.created_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSeleccionado(null)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
                  {seleccionado.titulo?.trim() ? (
                    <p className="text-sm font-black uppercase text-gray-800">
                      {seleccionado.titulo}
                    </p>
                  ) : null}
                  <p className="whitespace-pre-wrap text-lg md:text-xl text-gray-800 dark:text-gray-100">
                    {seleccionado.mensaje}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs font-bold rounded-full bg-blue-100 text-blue-700 px-3 py-1">
                      Público: {seleccionado.publico_objetivo}
                    </span>
                    <span className="text-xs font-bold rounded-full bg-green-100 text-green-700 px-3 py-1">
                      Vistas Totales:{" "}
                      {seleccionado.sis_mensajes_lecturas?.length ?? 0}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-black uppercase mb-3">
                      Reporte de Vistas
                    </h4>
                    {seleccionado.publico_objetivo === "Usuarios Específicos" ? (
                      <ul className="space-y-2">
                        {(seleccionado.usuarios_especificos ?? []).map((uid) => {
                          const lectura =
                            seleccionado.sis_mensajes_lecturas.find(
                              (l) => l.user_id === uid,
                            );
                          return (
                            <li
                              key={uid}
                              className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 dark:border-neutral-800 px-3 py-2.5"
                            >
                              <span className="text-sm font-semibold">
                                {nombreUsuario(usuarios, uid)}
                              </span>
                              {lectura ? (
                                <span className="text-xs font-bold text-green-700">
                                  Visto ·{" "}
                                  {formatearFechaHoraMensajeLargo(
                                    lectura.leido_en,
                                  )}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-400">
                                  <Clock className="h-3.5 w-3.5" />
                                  No visto aún
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : seleccionado.sis_mensajes_lecturas.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        Nadie ha visto este mensaje aún.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {seleccionado.sis_mensajes_lecturas.map((l) => (
                          <li
                            key={l.user_id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 dark:border-neutral-800 px-3 py-2.5"
                          >
                            <span className="text-sm font-semibold">
                              {nombreUsuario(usuarios, l.user_id)}
                            </span>
                            <span className="text-xs font-bold text-green-700">
                              Visto ·{" "}
                              {formatearFechaHoraMensajeLargo(l.leido_en)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </Fragment>
            ) : null}
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
