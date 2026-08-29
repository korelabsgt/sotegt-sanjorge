"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Dialog, DialogPanel } from "@headlessui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { MorphIcon } from "morphicons/react";
import { Send } from "lucide";
import {
  Check,
  Globe2,
  Megaphone,
  Radio,
  Search,
  UserRoundSearch,
  Users,
  X,
} from "lucide-react";
import {
  enviarMensajeAction,
  type UsuarioDestino,
} from "@/components/dashboard/actions/mensajes";
import MensajesEnviados from "./MensajesEnviados";
import useUserData from "@/hooks/sesion/useUserData";

type UsuarioDifusion = UsuarioDestino & { rol?: string };

type Props = {
  usuarios: UsuarioDifusion[];
  searchTerm: string;
};

type PublicoObjetivo = "Todos" | "Usuarios Específicos";

const ROLES_DIFUSION = new Set([
  "LIDER",
  "ADMIN",
  "SUPER",
  "ADMINISTRADOR",
]);

function rolPermitido(rol?: string): boolean {
  return ROLES_DIFUSION.has((rol ?? "").toUpperCase());
}

function etiquetaRol(rol?: string): string {
  const r = (rol ?? "").toUpperCase();
  if (r === "LIDER") return "Líder";
  if (r === "SUPER") return "Super";
  if (r === "ADMIN" || r === "ADMINISTRADOR") return "Admin";
  return rol ?? "";
}

function visibleParaSesion(usuarioRol: string | undefined, sesionRol: string): boolean {
  if (!rolPermitido(usuarioRol)) return false;
  if ((usuarioRol ?? "").toUpperCase() === "SUPER") {
    return sesionRol.toUpperCase() === "SUPER";
  }
  return true;
}

export default function Difusion({ usuarios, searchTerm }: Props) {
  const queryClient = useQueryClient();
  const { rol: rolSesion } = useUserData();
  const [abierto, setAbierto] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [publico, setPublico] = useState<PublicoObjetivo>("Todos");
  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const [busquedaUsuarios, setBusquedaUsuarios] = useState("");
  const [hoveredEnviar, setHoveredEnviar] = useState(false);

  const usuariosElegibles = useMemo(
    () =>
      usuarios.filter((u) => visibleParaSesion(u.rol, rolSesion ?? "")),
    [usuarios, rolSesion],
  );

  const especificos = publico === "Usuarios Específicos";

  const resultados = useMemo(() => {
    const t = busquedaUsuarios.trim().toLowerCase();
    if (!t) return [];
    return usuariosElegibles
      .filter((u) => {
        const nombre = `${u.nombres ?? ""} ${u.apellidos ?? ""}`.toLowerCase();
        const email = (u.email ?? "").toLowerCase();
        return nombre.includes(t) || email.includes(t);
      })
      .sort((a, b) =>
        `${a.nombres} ${a.apellidos}`.localeCompare(
          `${b.nombres} ${b.apellidos}`,
          "es",
        ),
      );
  }, [usuariosElegibles, busquedaUsuarios]);

  const usuariosSeleccionados = useMemo(
    () => usuariosElegibles.filter((u) => seleccionados.includes(u.id)),
    [usuariosElegibles, seleccionados],
  );

  const idsResultados = resultados.map((u) => u.id);
  const todosResultadosSeleccionados =
    idsResultados.length > 0 &&
    idsResultados.every((id) => seleccionados.includes(id));

  const resetForm = () => {
    setTitulo("");
    setMensaje("");
    setPublico("Todos");
    setSeleccionados([]);
    setBusquedaUsuarios("");
  };

  const mutation = useMutation({
    mutationFn: enviarMensajeAction,
    onSuccess: (res) => {
      const n = res.push.enviadas;
      if (n > 0) {
        toast.success(
          `Difusión enviada. Notificación push a ${n} dispositivo(s).`,
        );
      } else {
        toast.success(
          "Difusión enviada. (Ningún destinatario tiene notificaciones activas en este momento)",
        );
      }
      void queryClient.invalidateQueries({ queryKey: ["historial-mensajes"] });
      resetForm();
      setAbierto(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "No se pudo enviar la difusión");
    },
  });

  const enviar = () => {
    if (!mensaje.trim()) {
      toast.warning("Escribe un mensaje para enviar");
      return;
    }
    if (especificos && seleccionados.length === 0) {
      toast.warning("Selecciona al menos un destinatario");
      return;
    }
    mutation.mutate({
      titulo,
      mensaje,
      publico_objetivo: publico,
      usuarios_especificos: especificos ? seleccionados : [],
      ruta: "/",
    });
  };

  const toggleUsuario = (id: string) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleResultados = () => {
    if (todosResultadosSeleccionados) {
      setSeleccionados((prev) =>
        prev.filter((id) => !idsResultados.includes(id)),
      );
      return;
    }
    setSeleccionados((prev) => Array.from(new Set([...prev, ...idsResultados])));
  };

  const cambiarPublico = (valor: PublicoObjetivo) => {
    setPublico(valor);
    if (valor === "Todos") {
      setSeleccionados([]);
      setBusquedaUsuarios("");
    }
  };

  return (
    <>
      <div className="mt-4 mb-2 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-black text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-green-600 to-emerald-400 shadow-md shadow-green-500/25">
              <Megaphone className="h-4 w-4 text-white" />
            </span>
            Difusión
          </h3>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Avisos e instrucciones para líderes y administradores
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-bold text-white shadow-md shadow-green-500/25 transition-all hover:bg-green-700 hover:shadow-lg"
        >
          <Megaphone className="h-4 w-4" />
          Nueva Difusión
        </button>
      </div>

      <MensajesEnviados usuarios={usuarios} searchTerm={searchTerm} />

      <Dialog
        open={abierto}
        onClose={() => {
          if (!mutation.isPending) setAbierto(false);
        }}
        className="relative z-[150]"
      >
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          aria-hidden="true"
        />
        <div className="fixed inset-0 flex items-center justify-center p-0 md:p-4">
          <DialogPanel className="flex h-screen w-screen flex-col overflow-hidden bg-white dark:bg-neutral-900 md:h-auto md:max-h-[90vh] md:max-w-2xl md:rounded-3xl md:shadow-2xl md:ring-1 md:ring-slate-200/90 lg:max-w-3xl">
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-white via-green-50/30 to-white px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-green-600 to-emerald-400 shadow-md shadow-green-500/25 ring-2 ring-white">
                  <Radio className="h-5 w-5 text-white" />
                </span>
                <div>
                  <h3 className="text-lg font-black tracking-tight text-slate-900">
                    Nueva Difusión
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    Notificación push a líderes y administradores
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <div className="rounded-2xl bg-slate-100/95 p-1.5 shadow-sm ring-1 ring-slate-200/90">
                <label className="px-2 pt-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Título de la notificación
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ej. Reunión de líderes"
                  className="mt-1 h-11 w-full rounded-xl border-0 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-green-200"
                />
              </div>

              <div className="rounded-2xl bg-slate-100/95 p-1.5 shadow-sm ring-1 ring-slate-200/90">
                <label className="px-2 pt-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Mensaje
                </label>
                <textarea
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Escribe el contenido del aviso…"
                  className="mt-1 min-h-[120px] w-full resize-y rounded-xl border-0 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-green-200"
                />
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Público objetivo
                </p>
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100/95 p-1.5 shadow-sm ring-1 ring-slate-200/90">
                  <button
                    type="button"
                    onClick={() => cambiarPublico("Todos")}
                    className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all ${
                      publico === "Todos"
                        ? "bg-white text-green-700 shadow-sm ring-1 ring-green-200"
                        : "text-slate-500 hover:bg-white/70 hover:text-slate-700"
                    }`}
                  >
                    <Globe2 className="h-4 w-4 shrink-0" />
                    Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => cambiarPublico("Usuarios Específicos")}
                    className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all ${
                      especificos
                        ? "bg-white text-green-700 shadow-sm ring-1 ring-green-200"
                        : "text-slate-500 hover:bg-white/70 hover:text-slate-700"
                    }`}
                  >
                    <UserRoundSearch className="h-4 w-4 shrink-0" />
                    Específicos
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {especificos ? (
                  <motion.div
                    key="especificos"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-2xl bg-slate-100/95 p-1.5 shadow-sm ring-1 ring-slate-200/90"
                  >
                    <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-sm">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                        <Users className="h-4 w-4 text-green-600" />
                        Destinatarios
                      </span>
                      <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-black uppercase text-green-700">
                        {seleccionados.length}
                      </span>
                    </div>

                    <div className="mt-1.5 space-y-2 p-1">
                      {usuariosSeleccionados.length > 0 ? (
                        <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl bg-white p-2 shadow-sm">
                          {usuariosSeleccionados.map((u) => (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => toggleUsuario(u.id)}
                              className="flex w-full items-center justify-between rounded-lg bg-green-50/80 px-2.5 py-2 text-left transition-colors hover:bg-green-100/80"
                            >
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-slate-900">
                                  {u.nombres} {u.apellidos}
                                </span>
                                <span className="block text-[10px] font-bold uppercase text-green-700">
                                  {etiquetaRol(u.rol)}
                                </span>
                              </span>
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-green-600 bg-green-600">
                                <Check className="h-3 w-3 text-white" />
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : null}

                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Buscar líder o administrador…"
                          value={busquedaUsuarios}
                          onChange={(e) => setBusquedaUsuarios(e.target.value)}
                          className="h-10 w-full rounded-xl border-0 bg-white pl-9 pr-3 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-green-200"
                        />
                      </div>

                      {!busquedaUsuarios.trim() ? (
                        <p className="py-6 text-center text-xs font-medium text-slate-400">
                          Busca por nombre o correo
                        </p>
                      ) : resultados.length === 0 ? (
                        <p className="py-6 text-center text-xs font-medium text-slate-400">
                          Sin resultados
                        </p>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={toggleResultados}
                            className="text-xs font-bold text-green-700 hover:underline"
                          >
                            {todosResultadosSeleccionados
                              ? "Quitar resultados"
                              : "Seleccionar todos los resultados"}
                          </button>
                          <div className="max-h-52 space-y-1 overflow-y-auto rounded-xl bg-white p-2 shadow-sm">
                            {resultados.map((u) => {
                              const sel = seleccionados.includes(u.id);
                              return (
                                <button
                                  key={u.id}
                                  type="button"
                                  onClick={() => toggleUsuario(u.id)}
                                  className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors ${
                                    sel
                                      ? "bg-green-50/80"
                                      : "hover:bg-slate-50"
                                  }`}
                                >
                                  <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                      sel
                                        ? "border-green-600 bg-green-600"
                                        : "border-slate-300 bg-white"
                                    }`}
                                  >
                                    {sel ? (
                                      <Check className="h-3 w-3 text-white" />
                                    ) : null}
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-semibold text-slate-900">
                                      {u.nombres} {u.apellidos}
                                    </span>
                                    <span className="block text-[10px] font-bold uppercase text-slate-400">
                                      {etiquetaRol(u.rol)}
                                    </span>
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.p
                    key="todos-hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-xl border border-dashed border-green-200 bg-green-50/50 px-4 py-3 text-xs font-medium text-green-800"
                  >
                    Se enviará a todos los líderes y administradores del sistema.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4">
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="h-10 rounded-xl px-4 text-sm font-bold text-slate-500 transition-colors hover:bg-white hover:text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={enviar}
                disabled={!mensaje.trim() || mutation.isPending}
                onPointerEnter={() => setHoveredEnviar(true)}
                onPointerLeave={() => setHoveredEnviar(false)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-bold text-white shadow-md shadow-green-500/25 transition-all hover:bg-green-700 hover:shadow-lg disabled:opacity-50"
              >
                <MorphIcon
                  icon={Send}
                  size={18}
                  strokeWidth={2.25}
                  spring="snappy"
                  className={`shrink-0 text-current ${hoveredEnviar && !mutation.isPending ? "scale-110" : ""}`}
                  aria-hidden
                />
                {mutation.isPending ? "Enviando…" : "Enviar Difusión"}
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
