"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogPanel } from "@headlessui/react";
import { toast } from "react-toastify";
import { Mail } from "lucide-react";
import {
  marcarLeidoAction,
  obtenerMensajesUsuarioAction,
} from "@/components/dashboard/actions/mensajes";
import { formatearFechaHoraMensajeLargo } from "@/utils/formatoFechaGT";

type Props = {
  userId: string;
};

export default function ModalBienvenida({ userId }: Props) {
  const queryClient = useQueryClient();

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

  return (
    <Dialog open onClose={() => {}} className="relative z-[100]">
      <div className="fixed inset-0 bg-black/90" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel className="w-full max-w-lg rounded-2xl bg-white dark:bg-neutral-900 p-6 shadow-2xl">
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-black uppercase">
                {actual.titulo?.trim() || "Mensaje"}
              </h3>
              {pendientes.length > 1 ? (
                <p className="text-[11px] text-gray-500">
                  Tienes {pendientes.length} mensajes sin leer · del más reciente
                  al más antiguo
                </p>
              ) : null}
            </div>
          </div>
          <p className="whitespace-pre-wrap text-base text-gray-800 dark:text-gray-100 mb-6">
            {actual.mensaje}
          </p>
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(actual.id)}
            className="w-full rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold py-3"
          >
            Entendido, Continuar
          </button>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
