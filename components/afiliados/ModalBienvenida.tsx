"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogPanel } from "@headlessui/react";
import { toast } from "react-toastify";
import { MorphIcon } from "morphicons/react";
import { Mail, MailOpen, Check, Loader2 } from "lucide";
import {
  marcarLeidoAction,
  obtenerMensajesUsuarioAction,
} from "@/components/dashboard/actions/mensajes";
import { formatearFechaHoraMensajeLargo } from "@/utils/formatoFechaGT";
import MensajeHtml from "./MensajeHtml";
import FechaHoraMensaje from "./FechaHoraMensaje";

type Props = {
  userId: string;
};

export default function ModalBienvenida({ userId }: Props) {
  const queryClient = useQueryClient();
  const [hovered, setHovered] = useState(false);

  const { data: mensajes = [], isPending } = useQuery({
    queryKey: ["mensajes-usuario", userId],
    queryFn: () => obtenerMensajesUsuarioAction(userId),
    enabled: !!userId,
  });

  const pendientes = mensajes.filter((m) => !m.leido);
  const actual = pendientes[0] ?? null;

  const mutation = useMutation({
    mutationFn: (mensajeId: string) => marcarLeidoAction(mensajeId, userId),
    onSuccess: () => {
      toast.success(
        `Se guardó la lectura del mensaje el ${formatearFechaHoraMensajeLargo(new Date())}`,
      );
      void queryClient.invalidateQueries({
        queryKey: ["mensajes-usuario", userId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["mensajes-pendientes", userId],
      });
      void queryClient.invalidateQueries({ queryKey: ["historial-mensajes"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "No se pudo marcar el mensaje");
    },
  });

  if (isPending || !actual) return null;

  const resto = pendientes.length - 1;

  return (
    <Dialog open onClose={() => {}} className="relative z-[100]">
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
        aria-hidden="true"
      />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-950/20 ring-1 ring-slate-200/90">
          <div className="relative overflow-hidden border-b border-green-100/80 bg-gradient-to-br from-green-50 via-white to-emerald-50/40 px-6 pb-5 pt-6">
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-green-400/10" />
            <div className="absolute -bottom-10 right-10 h-20 w-20 rounded-full bg-emerald-300/10" />
            <div className="relative flex items-start gap-3.5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-green-600 via-emerald-500 to-green-400 shadow-md shadow-green-500/30 ring-2 ring-white">
                <MorphIcon
                  icon={hovered ? MailOpen : Mail}
                  size={22}
                  strokeWidth={2.25}
                  spring="snappy"
                  className="shrink-0 text-white"
                  aria-hidden
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-green-600">
                  Mensaje del sistema
                </p>
                <h3 className="mt-0.5 text-xl font-black tracking-tight text-slate-900">
                  <MensajeHtml
                    html={actual.titulo?.trim() || "Aviso"}
                    className="text-xl font-black"
                  />
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  <FechaHoraMensaje fecha={actual.created_at} />
                </p>
              </div>
              {pendientes.length > 1 ? (
                <span className="shrink-0 rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-green-700 ring-1 ring-green-200">
                  {pendientes.length} sin leer
                </span>
              ) : null}
            </div>
          </div>

          <div className="px-6 py-5">
            <div className="rounded-2xl bg-slate-50/90 p-4 ring-1 ring-slate-100">
              <MensajeHtml
                html={actual.mensaje}
                className="text-[15px] text-slate-700"
              />
            </div>
            {resto > 0 ? (
              <p className="mt-3 text-center text-[11px] font-semibold text-slate-400">
                Quedan {resto} más · del más reciente al más antiguo
              </p>
            ) : null}
          </div>

          <div className="px-6 pb-6">
            <button
              type="button"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate(actual.id)}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-500 text-sm font-black text-white shadow-md shadow-green-500/25 transition-all hover:from-green-700 hover:to-emerald-600 hover:shadow-lg disabled:opacity-60"
            >
              {mutation.isPending ? (
                <MorphIcon
                  icon={Loader2}
                  size={18}
                  strokeWidth={2.5}
                  spring="snappy"
                  className="shrink-0 animate-spin text-white"
                  aria-hidden
                />
              ) : (
                <MorphIcon
                  icon={hovered ? Check : MailOpen}
                  size={18}
                  strokeWidth={2.5}
                  spring="snappy"
                  className="shrink-0 text-white"
                  aria-hidden
                />
              )}
              Entendido, Continuar
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
