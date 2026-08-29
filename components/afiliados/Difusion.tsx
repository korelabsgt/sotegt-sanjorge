"use client";

import { useMemo, useState } from "react";
import { Dialog, DialogPanel } from "@headlessui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { MorphIcon } from "morphicons/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe2,
  Megaphone,
  Radio,
  ScanSearch,
  Search,
  Send,
  UserRoundSearch,
  Users,
  X,
} from "lucide";
import {
  enviarMensajeAction,
  type UsuarioDestino,
} from "@/components/dashboard/actions/mensajes";
import MensajesEnviados from "./MensajesEnviados";
import EditorMensaje, { BarraFormato } from "./EditorMensaje";
import useUserData from "@/hooks/sesion/useUserData";
import { mensajeVacio } from "@/lib/mensaje-html";
import { type PeriodoMensajes } from "@/utils/formatoFechaGT";
import SelectorMesAnio from "./SelectorMesAnio";

const PERIODOS: { id: PeriodoMensajes; label: string }[] = [
  { id: "mes", label: "Mes" },
  { id: "anio", label: "Año" },
];

type UsuarioDifusion = UsuarioDestino & { rol?: string };

type Props = {
  usuarios: UsuarioDifusion[];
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

export default function Difusion({ usuarios }: Props) {
  const queryClient = useQueryClient();
  const { rol: rolSesion } = useUserData();
  const [abierto, setAbierto] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [publico, setPublico] = useState<PublicoObjetivo>("Todos");
  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const [busquedaUsuarios, setBusquedaUsuarios] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [hoveredEnviar, setHoveredEnviar] = useState(false);
  const [hoveredHeader, setHoveredHeader] = useState<"titulo" | "nuevo" | null>(
    null,
  );
  const [paso, setPaso] = useState<1 | 2>(1);
  const [periodo, setPeriodo] = useState<PeriodoMensajes>("mes");
  const [desfase, setDesfase] = useState(0);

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
    setPaso(1);
  };

  const publicoListo = !especificos || seleccionados.length > 0;
  const mensajeListo = !mensajeVacio(mensaje);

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
    if (mensajeVacio(mensaje)) {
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
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/90">
        <div className="flex flex-col gap-2 border-b border-green-100 bg-green-50 p-2 md:gap-3 md:p-3 xl:gap-4 xl:px-4 xl:py-3.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div
              className="flex shrink-0 items-center"
              onMouseEnter={() => setHoveredHeader("titulo")}
              onMouseLeave={() => setHoveredHeader(null)}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 md:h-9 md:w-9 md:rounded-xl xl:h-11 xl:w-11">
                <MorphIcon
                  icon={hoveredHeader === "titulo" ? Radio : Megaphone}
                  size={14}
                  strokeWidth={2.25}
                  spring="snappy"
                  className="shrink-0 text-white"
                  aria-hidden
                />
              </span>
            </div>
            <div className="relative min-w-0 flex-1">
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 md:left-3">
                <MorphIcon
                  icon={searchFocused || searchTerm ? ScanSearch : Search}
                  size={14}
                  strokeWidth={2.25}
                  spring="snappy"
                  className="shrink-0"
                  aria-hidden
                />
              </span>
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Buscar por título, mensaje o destinatario"
                className="h-8 w-full rounded-lg border border-green-200 bg-white pl-8 pr-2.5 text-xs font-medium text-slate-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20 md:h-11 md:rounded-xl md:pl-10 md:pr-3 xl:h-12 xl:text-xl"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setPaso(1);
                setAbierto(true);
              }}
              onMouseEnter={() => setHoveredHeader("nuevo")}
              onMouseLeave={() => setHoveredHeader(null)}
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 text-xs font-bold text-white shadow-md shadow-green-500/25 transition-all hover:bg-green-700 hover:shadow-lg md:h-11 md:gap-2 md:rounded-xl md:px-4 xl:h-12 xl:text-xl"
            >
              <MorphIcon
                icon={hoveredHeader === "nuevo" ? Radio : Megaphone}
                size={18}
                strokeWidth={2.25}
                spring="snappy"
                className="shrink-0 text-white"
                aria-hidden
              />
              Nueva Difusión
            </button>
          </div>
          <div className="flex w-full flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid w-full grid-cols-2 gap-1 rounded-lg bg-white p-0.5 ring-1 ring-green-200 sm:w-auto sm:min-w-[10rem]">
              {PERIODOS.map((p) => {
                const activo = periodo === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPeriodo(p.id);
                      setDesfase(0);
                    }}
                    className={`h-7 rounded-md px-1.5 text-[10px] font-bold transition-colors md:h-8 md:text-xs ${
                      activo
                        ? "bg-green-600 text-white shadow-sm"
                        : "text-green-800 hover:bg-green-50"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <SelectorMesAnio
              periodo={periodo}
              desfase={desfase}
              onChange={setDesfase}
            />
          </div>
        </div>
        <MensajesEnviados
          usuarios={usuarios}
          searchTerm={searchTerm}
          periodo={periodo}
          desfase={desfase}
          embedded
        />
      </div>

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
          <DialogPanel className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100 md:h-[min(88vh,680px)] md:max-w-2xl md:rounded-3xl md:shadow-2xl md:ring-1 md:ring-slate-900/10 lg:max-w-3xl">
            <div className="flex shrink-0 items-start justify-between gap-3 bg-green-600 px-4 py-3 md:px-5 md:py-4">
              <div className="flex items-start gap-2 md:gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 md:h-11 md:w-11 md:rounded-xl">
                  <MorphIcon
                    icon={Radio}
                    size={16}
                    strokeWidth={2.25}
                    spring="snappy"
                    className="shrink-0 text-white"
                    aria-hidden
                  />
                </span>
                <div>
                  <h3 className="text-base font-black tracking-tight text-white">
                    Nueva Difusión
                  </h3>
                  <p className="mt-1 text-xs font-bold text-green-100">
                    Paso {paso} de 2 · {paso === 1 ? "Público objetivo" : "Mensaje"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!mutation.isPending) setAbierto(false);
                }}
                className="rounded-xl p-2 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <MorphIcon
                  icon={X}
                  size={20}
                  strokeWidth={2.25}
                  spring="snappy"
                  className="shrink-0"
                  aria-hidden
                />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
              {paso === 1 ? (
                <div className="flex h-full min-h-0 flex-col gap-4">
                  <div className="shrink-0 rounded-2xl border border-slate-300 bg-white p-4 shadow-sm">
                    <p className="text-xs font-black uppercase tracking-wider text-slate-600">
                      Público objetivo
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => cambiarPublico("Todos")}
                        className={`flex h-9 items-center justify-center gap-2 rounded-xl text-xs font-bold transition-all md:h-11 ${
                          publico === "Todos"
                            ? "bg-green-600 text-white shadow-md shadow-green-600/25"
                            : "border border-slate-300 bg-slate-50 text-slate-600 hover:border-slate-400 hover:bg-white"
                        }`}
                      >
                        <MorphIcon
                          icon={Globe2}
                          size={16}
                          strokeWidth={2.25}
                          spring="snappy"
                          className="shrink-0"
                          aria-hidden
                        />
                        Todos
                      </button>
                      <button
                        type="button"
                        onClick={() => cambiarPublico("Usuarios Específicos")}
                        className={`flex h-9 items-center justify-center gap-2 rounded-xl text-xs font-bold transition-all md:h-11 ${
                          especificos
                            ? "bg-green-600 text-white shadow-md shadow-green-600/25"
                            : "border border-slate-300 bg-slate-50 text-slate-600 hover:border-slate-400 hover:bg-white"
                        }`}
                      >
                        <MorphIcon
                          icon={UserRoundSearch}
                          size={16}
                          strokeWidth={2.25}
                          spring="snappy"
                          className="shrink-0"
                          aria-hidden
                        />
                        Específicos
                      </button>
                    </div>
                  </div>

                  {especificos ? (
                    <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-slate-300 bg-white p-3 shadow-sm">
                      <div className="flex shrink-0 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                          <MorphIcon
                            icon={Users}
                            size={16}
                            strokeWidth={2.25}
                            spring="snappy"
                            className="shrink-0 text-green-600"
                            aria-hidden
                          />
                          Destinatarios
                        </span>
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-black uppercase text-green-700">
                          {seleccionados.length}
                        </span>
                      </div>
                      <div className="mt-1.5 min-h-0 flex-1 space-y-2 overflow-y-auto p-1">
                        {usuariosSeleccionados.length > 0 ? (
                          <div className="space-y-1 rounded-xl bg-slate-50 p-2">
                            {usuariosSeleccionados.map((u) => (
                              <button
                                key={u.id}
                                type="button"
                                onClick={() => toggleUsuario(u.id)}
                                className="flex w-full items-center justify-between rounded-lg bg-green-50 px-2.5 py-2 text-left transition-colors hover:bg-green-100"
                              >
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-semibold text-slate-900">
                                    {u.nombres} {u.apellidos}
                                  </span>
                                  <span className="block text-[10px] font-bold uppercase text-green-700">
                                    {etiquetaRol(u.rol)}
                                  </span>
                                </span>
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-green-600 bg-green-600">
                                  <MorphIcon
                                    icon={Check}
                                    size={12}
                                    strokeWidth={2.5}
                                    spring="snappy"
                                    className="shrink-0 text-white"
                                    aria-hidden
                                  />
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : null}
                        <div className="relative">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                            <MorphIcon
                              icon={Search}
                              size={16}
                              strokeWidth={2.25}
                              spring="snappy"
                              className="shrink-0"
                              aria-hidden
                            />
                          </span>
                          <input
                            type="text"
                            placeholder="Buscar líder o administrador…"
                            value={busquedaUsuarios}
                            onChange={(e) => setBusquedaUsuarios(e.target.value)}
                            className="h-8 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs outline-none placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 md:h-10"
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
                            <div className="space-y-1 rounded-xl bg-slate-50 p-2">
                              {resultados.map((u) => {
                                const sel = seleccionados.includes(u.id);
                                return (
                                  <button
                                    key={u.id}
                                    type="button"
                                    onClick={() => toggleUsuario(u.id)}
                                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors ${
                                      sel
                                        ? "bg-green-50"
                                        : "bg-white hover:bg-slate-100"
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
                                        <MorphIcon
                                          icon={Check}
                                          size={12}
                                          strokeWidth={2.5}
                                          spring="snappy"
                                          className="shrink-0 text-white"
                                          aria-hidden
                                        />
                                      ) : null}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate text-xs font-semibold text-slate-900">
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
                    </div>
                  ) : (
                    <p className="rounded-xl border border-green-300 bg-green-100 px-4 py-3 text-xs font-bold text-green-800">
                      Se enviará a todos los líderes y administradores del sistema.
                    </p>
                  )}
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
                  <BarraFormato />
                  <div className="space-y-4 bg-white px-4 py-4">
                    <div>
                      <label className="text-xs font-black uppercase tracking-wider text-slate-600">
                        Título de la notificación
                      </label>
                      <div className="mt-1.5 rounded-xl border border-slate-300 bg-white">
                        <EditorMensaje
                          variant="titulo"
                          value={titulo}
                          onChange={setTitulo}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-black uppercase tracking-wider text-slate-600">
                        Mensaje
                      </label>
                      <div className="mt-1.5 rounded-xl border border-slate-300 bg-white">
                        <EditorMensaje
                          variant="mensaje"
                          value={mensaje}
                          onChange={setMensaje}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-300 bg-white px-4 py-3 md:px-5 md:py-4">
              <button
                type="button"
                onClick={() => {
                  if (paso === 2) {
                    setPaso(1);
                    return;
                  }
                  if (!mutation.isPending) setAbierto(false);
                }}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-300 px-3 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 md:h-10 md:px-4"
              >
                {paso === 2 ? (
                  <MorphIcon
                    icon={ArrowLeft}
                    size={16}
                    strokeWidth={2.25}
                    spring="snappy"
                    className="shrink-0"
                    aria-hidden
                  />
                ) : null}
                {paso === 2 ? "Atrás" : "Cancelar"}
              </button>
              {paso === 1 ? (
                <button
                  type="button"
                  disabled={!publicoListo}
                  onClick={() => setPaso(2)}
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-green-600 px-3 text-xs font-bold text-white shadow-md shadow-green-500/25 transition-all hover:bg-green-700 disabled:opacity-50 md:h-10 md:px-4"
                >
                  Continuar
                  <MorphIcon
                    icon={ArrowRight}
                    size={16}
                    strokeWidth={2.25}
                    spring="snappy"
                    className="shrink-0"
                    aria-hidden
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={enviar}
                  disabled={!mensajeListo || mutation.isPending}
                  onPointerEnter={() => setHoveredEnviar(true)}
                  onPointerLeave={() => setHoveredEnviar(false)}
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-green-600 px-3 text-xs font-bold text-white shadow-md shadow-green-500/25 transition-all hover:bg-green-700 hover:shadow-lg disabled:opacity-50 md:h-10 md:px-4"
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
              )}
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
