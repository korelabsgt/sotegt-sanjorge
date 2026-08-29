"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Mail } from "lucide-react";
import {
  contarMensajesPendientesAction,
  marcarLeidoAction,
  obtenerMensajesUsuarioAction,
  type MensajeUsuario,
} from "@/components/dashboard/actions/mensajes";
import { TEMA_MENSAJES } from "./temaPestana";
import { formatearFechaHoraMensaje } from "@/utils/formatoFechaGT";
import useUserData from "@/hooks/sesion/useUserData";

type Props = {
  userId: string;
};

const PAGE_SIZES = [15, 30, 45] as const;

function TextoConLinks({ texto }: { texto: string }) {
  const partes = texto.split(/(https?:\/\/[^\s]+)/g);
  return (
    <>
      {partes.map((parte, i) =>
        /^https?:\/\//.test(parte) ? (
          <a
            key={`${parte}-${i}`}
            href={parte}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-blue-600 underline break-all"
          >
            {parte}
          </a>
        ) : (
          <span key={`${parte}-${i}`}>{parte}</span>
        ),
      )}
    </>
  );
}

export default function MensajesUsuario({ userId }: Props) {
  const queryClient = useQueryClient();
  const { userId: sessionId } = useUserData();
  const esPropio = sessionId === userId;
  const [pageSize, setPageSize] = useState<number | "todos">(15);
  const [page, setPage] = useState(0);
  const marcadosRef = useRef<Set<string>>(new Set());
  const tema = TEMA_MENSAJES;

  const { data: mensajes = [], isPending } = useQuery({
    queryKey: ["mensajes-usuario", userId],
    queryFn: () => obtenerMensajesUsuarioAction(userId),
    enabled: !!userId,
  });

  const { data: pendientes = 0 } = useQuery({
    queryKey: ["mensajes-pendientes", userId],
    queryFn: () => contarMensajesPendientesAction(userId),
    enabled: !!userId,
  });

  const totalPages =
    pageSize === "todos" ? 1 : Math.max(1, Math.ceil(mensajes.length / pageSize));

  const paginaActual = useMemo(() => {
    if (pageSize === "todos") return mensajes;
    const start = page * pageSize;
    return mensajes.slice(start, start + pageSize);
  }, [mensajes, page, pageSize]);

  useEffect(() => {
    setPage(0);
  }, [pageSize, userId]);

  useEffect(() => {
    if (!esPropio || paginaActual.length === 0) return;
    const ids = paginaActual.filter((m) => !m.leido).map((m) => m.id);
    const pendientesDeMarcar = ids.filter((id) => !marcadosRef.current.has(id));
    if (pendientesDeMarcar.length === 0) return;

    pendientesDeMarcar.forEach((id) => marcadosRef.current.add(id));
    const ahora = new Date().toISOString();

    queryClient.setQueryData<MensajeUsuario[]>(
      ["mensajes-usuario", userId],
      (old) =>
        (old ?? []).map((m) =>
          pendientesDeMarcar.includes(m.id)
            ? { ...m, leido: true, leido_en: ahora }
            : m,
        ),
    );

    void Promise.all(
      pendientesDeMarcar.map((id) => marcarLeidoAction(id, userId)),
    ).then(() => {
      void queryClient.invalidateQueries({
        queryKey: ["mensajes-pendientes", userId],
      });
      void queryClient.invalidateQueries({ queryKey: ["historial-mensajes"] });
    });
  }, [esPropio, paginaActual, queryClient, userId]);

  if (isPending) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  if (mensajes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3">
        <Mail className="h-10 w-10" />
        <p className="text-sm font-semibold">No tienes mensajes por ahora.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-4">
      {pendientes > 0 ? (
        <div
          className={`rounded-lg px-3 py-2 text-[10px] font-black uppercase tracking-wider ${tema.badgeBg} ${tema.badgeText}`}
        >
          {pendientes} sin leer
        </div>
      ) : null}

      <div className="space-y-3">
        {paginaActual.map((m) => (
          <article
            key={m.id}
            className={`rounded-xl border p-4 ${
              m.leido ? "border-gray-200 dark:border-neutral-800" : tema.cardBorder
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <h4 className="text-sm font-black uppercase">
                {m.titulo?.trim() || "Mensaje"}
              </h4>
              <div className="text-[10px] text-right shrink-0">
                <p className="text-gray-400">
                  Entregado: {formatearFechaHoraMensaje(m.created_at)}
                </p>
                {m.leido && m.leido_en ? (
                  <p className={tema.btnText}>
                    Leído: {formatearFechaHoraMensaje(m.leido_en)}
                  </p>
                ) : null}
              </div>
            </div>
            <p className="text-sm whitespace-pre-wrap text-gray-700 dark:text-gray-200">
              <TextoConLinks texto={m.mensaje} />
            </p>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          {PAGE_SIZES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPageSize(n)}
              className={`h-8 min-w-8 rounded-md px-2 text-xs font-bold ${
                pageSize === n
                  ? `${tema.btnBg} text-white`
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPageSize("todos")}
            className={`h-8 rounded-md px-2 text-xs font-bold ${
              pageSize === "todos"
                ? `${tema.btnBg} text-white`
                : "bg-gray-100 text-gray-500"
            }`}
          >
            Todos
          </button>
        </div>
        {pageSize !== "todos" && totalPages > 1 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className={`p-1 disabled:opacity-30 ${tema.chevron}`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="text-xs font-bold text-gray-500">
              {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className={`p-1 disabled:opacity-30 ${tema.chevron}`}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
