"use client";

import { useState, Fragment, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { obtenerConfiguracionAction } from "../dashboard/actions/configuracion";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Eye,
  ChevronDown,
  Lock,
  User,
  Heart,
} from "lucide-react";
import { MorphIcon } from "morphicons/react";
import { EllipsisVertical, GripVertical } from "lucide";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { eliminar } from "./acciones";
import {
  obtenerTotalAfiliadosAction,
} from "./actions/afiliados";
import Swal from "sweetalert2";

export interface Lider {
  id: string;
  email: string;
  nombres: string;
  apellidos: string;
  rol: string;
  rol_id?: number;
  conteoAfiliados?: number;
  conteoTitulares?: number;
  conteoFamiliares?: number;
}

type MetaProgresoTier = {
  fill: string;
  badge: string;
  numero: string;
  icon: string;
  iconShadow: string;
};

const GIFS_AFILIADOS = [
  "/gif/afiliados/calculando.gif",
  "/gif/afiliados/fire.gif",
  "/gif/afiliados/gif0.gif",
  "/gif/afiliados/gif1.gif",
  "/gif/afiliados/gif3.gif",
  "/gif/afiliados/gif4.gif",
  "/gif/afiliados/gif5.gif",
  "/gif/afiliados/pensando.gif",
  "/gif/afiliados/risa.gif",
] as const;

function gifMetaProgreso(pct: number, total: number): string {
  if (total <= 0 || pct <= 0) return "/gif/afiliados/gif1.gif";
  if (pct <= 25) return "/gif/afiliados/gif1.gif";
  if (pct <= 50) return "/gif/afiliados/gif0.gif";
  if (pct < 100) return "/gif/afiliados/gif3.gif";
  return "/gif/afiliados/gif5.gif";
}

function gifSiguiente(actual: string, vistos: string[]): string {
  const pendientes = GIFS_AFILIADOS.filter(
    (g) => g !== actual && !vistos.includes(g),
  );
  const pool =
    pendientes.length > 0
      ? pendientes
      : GIFS_AFILIADOS.filter((g) => g !== actual);
  return pool[Math.floor(Math.random() * pool.length)] ?? actual;
}

function tierMetaProgreso(pct: number, total: number): MetaProgresoTier {
  if (total <= 0 || pct <= 0) {
    return {
      fill: "bg-gradient-to-r from-slate-400 to-slate-500",
      badge: "bg-slate-100 text-slate-600 ring-slate-200",
      numero: "text-slate-500",
      icon: "bg-gradient-to-br from-slate-500 via-slate-400 to-slate-500",
      iconShadow: "shadow-slate-500/25",
    };
  }
  if (pct <= 25) {
    return {
      fill: "bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500",
      badge: "bg-blue-50 text-blue-700 ring-blue-100",
      numero: "text-blue-600",
      icon: "bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500",
      iconShadow: "shadow-blue-500/25",
    };
  }
  if (pct <= 50) {
    return {
      fill: "bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-400",
      badge: "bg-amber-50 text-amber-800 ring-amber-100",
      numero: "text-amber-600",
      icon: "bg-gradient-to-br from-amber-600 via-yellow-500 to-amber-400",
      iconShadow: "shadow-amber-500/25",
    };
  }
  if (pct < 100) {
    return {
      fill: "bg-gradient-to-r from-purple-700 via-purple-600 to-violet-500",
      badge: "bg-purple-50 text-purple-700 ring-purple-100",
      numero: "text-purple-600",
      icon: "bg-gradient-to-br from-purple-700 via-purple-600 to-violet-500",
      iconShadow: "shadow-purple-500/25",
    };
  }
  return {
    fill: "bg-gradient-to-r from-green-600 via-emerald-500 to-green-400",
    badge: "bg-green-50 text-green-700 ring-green-100",
    numero: "text-green-600",
    icon: "bg-gradient-to-br from-green-600 via-emerald-500 to-green-400",
    iconShadow: "shadow-green-500/25",
  };
}

interface Props {
  lideres: Lider[];
  onVerCelula: (lider: Lider) => void;
  onEditar: (lider: Lider) => void;
  rolUsuarioSesion: string;
  onDataChange: () => void;
  searchTerm: string;
  idUsuarioSesion: string;
  isLoading?: boolean;
  hideMeta?: boolean;
  showRole?: boolean;
}

function LiderAccionesDropdown({
  lider,
  tieneAfiliados,
  onEditar,
  onDataChange,
}: {
  lider: Lider;
  tieneAfiliados: boolean;
  onEditar: (lider: Lider) => void;
  onDataChange: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleEliminar = () => {
    if (tieneAfiliados) {
      Swal.fire({
        icon: "error",
        title: "No se puede eliminar",
        text: "No se puede eliminar porque hay afiliados en el sistema asignados a esta célula.",
        confirmButtonColor: "#2563eb",
      });
      return;
    }
    eliminar(lider, onDataChange);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Opciones del líder"
          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-transparent transition-all ${
            open
              ? "bg-blue-50 text-blue-600"
              : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"
          }`}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <MorphIcon
            icon={open || hovered ? GripVertical : EllipsisVertical}
            size={20}
            strokeWidth={2.25}
            spring="snappy"
            className="shrink-0"
            aria-hidden
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-48 rounded-xl border-gray-200 p-1.5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenuItem
          className="cursor-pointer gap-2.5 rounded-lg px-3 py-2.5 text-sm font-bold text-blue-600 focus:bg-blue-50 focus:text-blue-700"
          onClick={(e) => {
            e.stopPropagation();
            onEditar(lider);
          }}
        >
          <Pencil className="h-4 w-4 shrink-0" />
          Editar líder
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer gap-2.5 rounded-lg px-3 py-2.5 text-sm font-bold text-red-600 focus:bg-red-50 focus:text-red-700"
          onClick={(e) => {
            e.stopPropagation();
            handleEliminar();
          }}
        >
          <Trash2 className="h-4 w-4 shrink-0" />
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Lideres({
  lideres,
  onVerCelula,
  onEditar,
  rolUsuarioSesion,
  onDataChange,
  searchTerm,
  idUsuarioSesion,
  isLoading = false,
  hideMeta = false,
  showRole = false,
}: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number | "all">(10);
  const [liderAbiertoId, setLiderAbiertoId] = useState<string | null>(null);
  const [gifActual, setGifActual] = useState<string | null>(null);
  const [gifsVistos, setGifsVistos] = useState<string[]>([]);

  const isLider = rolUsuarioSesion === "LIDER";
  const esAdminOSuper =
    rolUsuarioSesion === "ADMINISTRADOR" || rolUsuarioSesion === "SUPER" || rolUsuarioSesion === "ADMIN";
  
  const { data: config } = useQuery({
    queryKey: ["config_sistema"],
    queryFn: () => obtenerConfiguracionAction(),
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
  });

  const { data: totalAfiliadosGeneral = 0 } = useQuery({
    queryKey: ["total_afiliados"],
    queryFn: () => obtenerTotalAfiliadosAction(),
    staleTime: 60 * 1000,
    refetchOnMount: false,
  });

  const OBJETIVO_GENERAL = config?.objetivo_total || 0;
  const META_POR_LIDER = config?.meta_por_lider || 0;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const progresoGeneral = useMemo(() =>
    OBJETIVO_GENERAL > 0 ? Math.min((totalAfiliadosGeneral / OBJETIVO_GENERAL) * 100, 100) : 0
  , [totalAfiliadosGeneral, OBJETIVO_GENERAL]);

  const tierMeta = useMemo(
    () => tierMetaProgreso(progresoGeneral, totalAfiliadosGeneral),
    [progresoGeneral, totalAfiliadosGeneral],
  );

  const gifBase = useMemo(
    () => gifMetaProgreso(progresoGeneral, totalAfiliadosGeneral),
    [progresoGeneral, totalAfiliadosGeneral],
  );
  const gifMostrado = gifActual ?? gifBase;

  const cambiarGif = () => {
    setGifActual((prev) => {
      const actual = prev ?? gifBase;
      const siguiente = gifSiguiente(actual, gifsVistos);
      setGifsVistos((vistos) => {
        const pool = GIFS_AFILIADOS.filter((g) => g !== actual && !vistos.includes(g));
        if (pool.length <= 1) return [siguiente];
        return [...vistos, siguiente];
      });
      return siguiente;
    });
  };

  const sortedLideres = useMemo(() =>
    [...lideres].sort((a, b) => {
      if (a.id === idUsuarioSesion) return -1;
      if (b.id === idUsuarioSesion) return 1;
      return (b.conteoAfiliados || 0) - (a.conteoAfiliados || 0);
    })
  , [lideres, idUsuarioSesion]);

  const filteredLideres = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return sortedLideres.filter((lider) => {
      const fullName = `${lider.nombres} ${lider.apellidos}`.toLowerCase();
      const email = lider.email.toLowerCase();
      return fullName.includes(term) || email.includes(term);
    });
  }, [sortedLideres, searchTerm]);

  const effectiveItemsPerPage = useMemo(() =>
    itemsPerPage === "all" ? filteredLideres.length : itemsPerPage
  , [itemsPerPage, filteredLideres.length]);

  const totalPages = useMemo(() =>
    Math.ceil(filteredLideres.length / (effectiveItemsPerPage || 1))
  , [filteredLideres.length, effectiveItemsPerPage]);

  const startIndex = (currentPage - 1) * (effectiveItemsPerPage as number);

  const lideresPaginados = useMemo(() =>
    itemsPerPage === "all"
      ? filteredLideres
      : filteredLideres.slice(
          startIndex,
          startIndex + (effectiveItemsPerPage as number),
        )
  , [filteredLideres, startIndex, effectiveItemsPerPage, itemsPerPage]);

  if (isLoading) return null;

  const getRowClass = (lider: Lider) => {
    if (lider.id === idUsuarioSesion) {
      return "bg-blue-50/50 border-blue-200 ring-1 ring-blue-500 shadow-md transform scale-[1.01]";
    }
    return "bg-white border-gray-200 hover:border-blue-300 hover:shadow-lg";
  };

  return (
    <>
      {!hideMeta && (
        <div
          className="mb-6 cursor-pointer rounded-2xl bg-slate-100/95 p-1.5 shadow-sm ring-1 ring-slate-200/90"
          onMouseEnter={cambiarGif}
          onClick={cambiarGif}
        >
          <div className="rounded-xl bg-white p-4 shadow-sm md:p-5">
            <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 md:flex md:flex-row md:justify-between md:gap-4">
              <p className="col-span-2 text-center text-[10px] font-black uppercase tracking-wider text-slate-400 md:hidden">
                Meta general de afiliación
              </p>
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-200">
                  <AnimatePresence initial={false} mode="sync">
                    <motion.div
                      key={gifMostrado}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Image
                        src={gifMostrado}
                        alt="Progreso de meta"
                        width={56}
                        height={36}
                        unoptimized
                        className="h-9 w-auto object-contain"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="hidden min-w-0 md:block">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Meta general de afiliación
                  </p>
                  <p className="text-xs font-bold text-slate-600 md:text-base">
                    Progreso territorial del municipio de San Jorge
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-end justify-end gap-x-3 gap-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span
                    className={`text-base font-black tabular-nums leading-none xl:text-3xl ${tierMeta.numero}`}
                  >
                    {totalAfiliadosGeneral.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-slate-400 xl:text-base">
                    / {OBJETIVO_GENERAL.toLocaleString()}
                  </span>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-black ring-1 md:text-sm ${tierMeta.badge}`}
                >
                  {progresoGeneral.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="relative mt-4 h-3 overflow-hidden rounded-full ring-1 ring-slate-200/80 md:h-4">
              <div className="absolute inset-0 flex">
                <div className="h-full w-1/4 bg-blue-100" />
                <div className="h-full w-1/4 bg-amber-100" />
                <div className="h-full w-1/4 bg-purple-100" />
                <div className="h-full w-1/4 bg-green-100" />
              </div>
              {[25, 50, 75].map((marca) => (
                <div
                  key={marca}
                  className="absolute inset-y-0 z-[1] w-px bg-white/80"
                  style={{ left: `${marca}%` }}
                  aria-hidden
                />
              ))}
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progresoGeneral}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="absolute inset-y-0 left-0 z-[2] overflow-hidden rounded-full"
              >
                <div
                  className={`absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] ${tierMeta.fill}`}
                />
                <div className="meta-bar-flow absolute inset-0 opacity-90" aria-hidden />
              </motion.div>
            </div>
            <div className="mt-1.5 hidden justify-between text-[9px] font-black uppercase tracking-wider text-slate-400 sm:flex">
              <span className="text-blue-600/80">0–25%</span>
              <span className="text-amber-600/80">25–50%</span>
              <span className="text-purple-600/80">50–75%</span>
              <span className="text-green-600/80">75–100%</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-start mb-2 px-2">
        <span className="text-xs md:text-xl font-black text-blue-800 uppercase tracking-tight">
          Líderes registrados: <span className="text-blue-600">{lideres.length}</span>
        </span>
      </div>

      {/* Lista de Tarjetas en una sola columna */}
      <div className="flex flex-col gap-3">
        {lideresPaginados.map((lider, index) => {
          const totalEnGrupo = lider.conteoAfiliados || 0;
          const progreso = META_POR_LIDER > 0 ? Math.min((totalEnGrupo / META_POR_LIDER) * 100, 100) : 0;
          const tieneAfiliados = totalEnGrupo > 0;

          return (
            <div
              key={lider.id}
              className={`flex flex-col md:flex-row items-stretch md:items-center border rounded-lg overflow-hidden shadow-sm transition-all duration-300 ${getRowClass(lider)}`}
            >
              {/* Contenedor Principal */}
              <div 
                className={`flex-1 p-4 flex flex-col md:flex-row md:items-center gap-4 ${isLider && lider.id !== idUsuarioSesion ? "cursor-default" : "cursor-pointer"}`}
                onClick={() => {
                  if (rolUsuarioSesion === "LIDER" && lider.id !== idUsuarioSesion) return;
                  if (window.innerWidth < 768 && rolUsuarioSesion !== "LIDER") {
                    setLiderAbiertoId(liderAbiertoId === lider.id ? null : lider.id);
                  } else {
                    onVerCelula(lider);
                  }
                }}
              >
                {/* No. y Nombre */}
                <div className="flex items-center gap-3 min-w-0 md:w-1/3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-xs font-black text-blue-600 border border-blue-100 shrink-0">
                    {startIndex + index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className={`font-black text-xs md:text-base leading-tight line-clamp-2 break-words ${lider.id === idUsuarioSesion ? "text-blue-900" : "text-gray-900"}`}>
                      {lider.nombres} {lider.apellidos}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[10px] md:text-xs text-gray-500 italic lowercase truncate">
                        {lider.email}
                      </p>
                      {showRole && (
                        <span className="text-[8px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full font-bold uppercase shrink-0">
                          {lider.rol}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Meta / Progreso */}
                <div className="flex-1 md:max-w-none w-full">
                   <div className="flex justify-between items-end mb-1">
                      <span className="text-xs font-black text-gray-400 uppercase">Progreso de Célula</span>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 bg-blue-50 px-2 py-1 rounded-md border border-blue-100 shadow-sm" title="Titulares">
                          <User className="w-3.5 h-3.5 text-blue-600" />
                          <span className="hidden md:inline text-[10px] font-black text-blue-600 uppercase">Titulares</span>
                          <span className="text-xs font-black text-blue-700">{lider.conteoTitulares || 0}</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-purple-50 px-2 py-1 rounded-md border border-purple-100 shadow-sm" title="Familiares">
                          <Heart className="w-3.5 h-3.5 text-purple-600" />
                          <span className="hidden md:inline text-[10px] font-black text-purple-600 uppercase">Familiares</span>
                          <span className="text-xs font-black text-purple-700">{lider.conteoFamiliares || 0}</span>
                        </div>
                        <span className="text-xs md:text-sm font-black text-gray-500 ml-1 whitespace-nowrap">
                          Total <span className="text-blue-700 font-black">{totalEnGrupo}</span> de <span className="text-gray-400 font-bold">{META_POR_LIDER}</span>
                        </span>
                      </div>
                   </div>
                   <div className="w-full bg-gray-100 rounded-full h-4 border overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progreso}%` }}
                        className="bg-blue-600 h-full rounded-full shadow-sm"
                      />
                   </div>
                </div>

                {/* Flecha solo en Móvil */}
                <div className="md:hidden flex justify-center pt-2">
                  <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${liderAbiertoId === lider.id ? "rotate-180" : ""}`} />
                </div>
              </div>

              {/* Botones de Acción - Siempre a la Derecha en Desktop */}
              {rolUsuarioSesion !== "LIDER" && (
                <div className="hidden md:flex items-center justify-center px-3 py-2 border-l border-gray-100 bg-gray-50/30">
                  <LiderAccionesDropdown
                    lider={lider}
                    tieneAfiliados={tieneAfiliados}
                    onEditar={onEditar}
                    onDataChange={onDataChange}
                  />
                </div>
              )}

              {/* Acordeón Móvil */}
              <AnimatePresence>
                {liderAbiertoId === lider.id && rolUsuarioSesion !== "LIDER" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="md:hidden border-t border-gray-100 bg-gray-50 flex divide-x"
                  >
                    <Button
                      variant="ghost"
                      className="flex-1 text-gray-700 py-4 font-bold uppercase text-[10px] rounded-none"
                      onClick={(e) => { e.stopPropagation(); onVerCelula(lider); }}
                    >
                      <Eye className="h-4 w-4 mr-2" /> Ver
                    </Button>
                    <Button
                      variant="ghost"
                      className="flex-1 text-blue-600 py-4 font-bold uppercase text-[10px] rounded-none"
                      onClick={(e) => { e.stopPropagation(); onEditar(lider); }}
                    >
                      <Pencil className="h-4 w-4 mr-2" /> Editar Líder
                    </Button>
                    <Button
                      variant="ghost"
                      className="flex-1 py-4 font-bold uppercase text-[10px] rounded-none text-red-500"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        if (tieneAfiliados) {
                          Swal.fire({
                            icon: "error",
                            title: "No se puede eliminar",
                            text: "No se puede eliminar porque hay afiliados en el sistema asignados a esta célula.",
                            confirmButtonColor: "#2563eb"
                          });
                        } else {
                          eliminar(lider, onDataChange);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Borrar
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Paginación */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 mt-8 pb-2">
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            className="w-10 h-10 rounded-lg border-gray-200 hover:bg-blue-50 text-blue-600 transition-all shadow-sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1 || itemsPerPage === "all"}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm min-w-[120px] text-center">
            <span className="text-xs font-black text-gray-900 md:text-sm">{currentPage} / {totalPages || 1}</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="w-10 h-10 rounded-lg border-gray-200 hover:bg-blue-50 text-blue-600 transition-all shadow-sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || itemsPerPage === "all"}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
          <select
            value={itemsPerPage}
            onChange={(e) => {
              const val = e.target.value;
              setItemsPerPage(val === "all" ? "all" : parseInt(val));
            }}
            className="text-xs font-black outline-none bg-transparent cursor-pointer uppercase text-blue-600 focus:ring-0 md:text-sm"
          >
            <option value={10}>10</option>
            <option value={50}>50</option>
            <option value="all">Todos</option>
          </select>
        </div>
      </div>
    </>
  );
}
