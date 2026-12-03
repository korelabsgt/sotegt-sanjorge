"use client";

import { useState, useEffect, useMemo, Fragment } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import {
  X,
  BarChart3 as BarChart3Icon,
  Settings as SettingsIcon,
  FileBarChart,
} from "lucide-react";
import { MorphIcon } from "morphicons/react";
import {
  BarChart3,
  PieChart,
  Settings,
  SlidersHorizontal,
  UserPlus,
  UserRoundPlus,
  Search,
  ScanSearch,
  Crown,
  Medal,
  Users,
  UsersRound,
  ClipboardList,
  ListChecks,
  Shield,
  ShieldCheck,
  Mail,
  MailOpen,
} from "lucide";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import EstadisticasTabs from "./estadisticas/EstadisticasTabs";
import ConfiguracionSistema from "../dashboard/ConfiguracionSistema";

import Lideres from "./Lideres";
import AfiliadosGeneral from "./AfiliadosGeneral";
import Form from "./forms/afiliados/Afiliados";
import Celula from "./Celula";
import Padron from "./Padron";
import { SignupForm } from "@/components/admin/sign-up/SignForm";
import type { Afiliado, Lider } from "./esquemas";
import {
  Dialog,
  Transition,
  TransitionChild,
  DialogPanel,
} from "@headlessui/react";

import { obtenerAfiliadosAction, obtenerTotalAfiliadosAction } from "./actions/afiliados";
import { obtenerConfiguracionAction } from "@/components/dashboard/actions/configuracion";
import { loadAfiliacionVerDashboardAction } from "./actions/afiliacion-ver-dashboard";
import ReporteLideresClasificacion from "./reportes/ReporteLideresClasificacion";
import Difusion from "./Difusion";
import { useAppShellLoading } from "@/components/AppShell";
import useUserData from "@/hooks/sesion/useUserData";

type Lugar = {
  id: number;
  nombre: string;
  sector_id: number | null;
  sector_nombre: string | null;
};
type Tab = "Lideres" | "Afiliados" | "Padron" | "Administrativos" | "Mensajes";

type TabVerConfig = {
  id: Tab;
  label: string;
  icon: typeof Crown;
  iconHover: typeof Crown;
  activo: string;
  bordeActivo: string;
  inactivo: string;
};

export const AFILIACION_VER_QK = ["afiliacion-ver-dashboard"] as const;

export default function Ver() {
  const queryClient = useQueryClient();
  const { cargando: userCargando } = useUserData();

  const {
    data: dashboard,
    isPending: dashboardPending,
    isError: dashboardIsError,
    error: dashboardError,
  } = useQuery({
    queryKey: AFILIACION_VER_QK,
    queryFn: async () => {
      const res = await loadAfiliacionVerDashboardAction();
      if (res === null) {
        throw new Error("No autorizado");
      }
      return res;
    },
    staleTime: 60_000,
    gcTime: 15 * 60_000,
  });

  const rol = dashboard?.session.rol ?? null;
  const userId = dashboard?.session.id ?? "";
  const esAdminOSuper =
    rol === "ADMINISTRADOR" || rol === "SUPER" || rol === "ADMIN";
  const puedeVerReportesLideres =
    rol === "ADMIN" || rol === "SUPER";

  const { lideres, administrativos, lugares, allUsers } = useMemo(() => {
    if (!dashboard) {
      return {
        lideres: [] as Lider[],
        administrativos: [] as Lider[],
        lugares: [] as Lugar[],
        allUsers: [] as Lider[],
      };
    }

    const { session, todosUsuariosData, lugaresData } = dashboard;
    const rolVal = session.rol;
    if (!rolVal) {
      return {
        lideres: [] as Lider[],
        administrativos: [] as Lider[],
        lugares: [] as Lugar[],
        allUsers: [] as Lider[],
      };
    }

    const arrAdmins = ["ADMINISTRADOR", "SUPER", "ADMIN"];
    const allUsersList = (
      Array.isArray(todosUsuariosData)
        ? todosUsuariosData
        : (todosUsuariosData as { data?: Lider[] })?.data || []
    ) as Lider[];

    const allLideres = allUsersList.filter((u) => u.rol === "LIDER");
    const rolesVisibles =
      rolVal === "SUPER" ? arrAdmins : ["ADMIN", "ADMINISTRADOR"];
    const allAdmins = allUsersList.filter((u) => rolesVisibles.includes(u.rol));

    let lideresOrdered: Lider[];
    if (rolVal === "LIDER" && session.id) {
      const myLider = allLideres.find((l) => l.id === session.id);
      const otherLideres = allLideres.filter((l) => l.id !== session.id);
      lideresOrdered = myLider ? [myLider, ...otherLideres] : allLideres;
    } else {
      lideresOrdered = allLideres;
    }

    const lugaresNorm = (
      Array.isArray(lugaresData)
        ? lugaresData
        : (lugaresData as { data?: Lugar[] })?.data || []
    ) as Lugar[];

    return {
      lideres: lideresOrdered,
      administrativos: allAdmins,
      lugares: lugaresNorm,
      allUsers: allUsersList,
    };
  }, [dashboard]);

  const [activeTab, setActiveTab] = useState<Tab>("Lideres");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCelulaOpen, setIsCelulaOpen] = useState(false);
  const [isEstadisticasOpen, setIsEstadisticasOpen] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isReportesLideresOpen, setIsReportesLideresOpen] = useState(false);

  const [afiliadoParaEditar, setAfiliadoParaEditar] = useState<Afiliado | null>(
    null,
  );
  const [liderAEditar, setLiderAEditar] = useState<Lider | null>(null);
  const [liderParaCelula, setLiderParaCelula] = useState<Lider | null>(null);
  const [liderParaNuevoAfiliado, setLiderParaNuevoAfiliado] = useState<
    string | null
  >(null);
  const [familiarDeIdParaNuevo, setFamiliarDeIdParaNuevo] = useState<
    string | null
  >(null);

  const [isFirstMemberAddition, setIsFirstMemberAddition] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [hoveredToolbar, setHoveredToolbar] = useState<
    "stats" | "config" | "nuevo" | null
  >(null);
  const [hoveredTitle, setHoveredTitle] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [hoveredTab, setHoveredTab] = useState<Tab | null>(null);

  const { data: afiliados = [], isPending: isLoadingAfiliados } = useQuery({
    queryKey: ["afiliados-gl"],
    queryFn: () => obtenerAfiliadosAction(),
    enabled:
      isEstadisticasOpen ||
      activeTab === "Afiliados" ||
      (isReportesLideresOpen && puedeVerReportesLideres),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    refetchOnMount: false,
  });

  const { data: configSis, isPending: configPending } = useQuery({
    queryKey: ["config_sistema"],
    queryFn: () => obtenerConfiguracionAction(),
    staleTime: 5 * 60_000,
    refetchOnMount: false,
  });

  const { isPending: totalAfiliadosPending } = useQuery({
    queryKey: ["total_afiliados"],
    queryFn: () => obtenerTotalAfiliadosAction(),
    staleTime: 60_000,
    refetchOnMount: false,
  });

  const isInitialLoading =
    dashboardPending ||
    configPending ||
    totalAfiliadosPending ||
    userCargando;

  useAppShellLoading(isInitialLoading);

  const padronHabilitado = configSis?.padron === true;

  const tabsVer = useMemo((): TabVerConfig[] => {
    const base: TabVerConfig[] = [
      {
        id: "Lideres",
        label: "Líderes",
        icon: Crown,
        iconHover: Medal,
        activo: "text-orange-600 bg-orange-50/90",
        bordeActivo: "border-orange-500",
        inactivo: "hover:text-orange-600 hover:bg-orange-50/50",
      },
      {
        id: "Afiliados",
        label: "Miembros",
        icon: Users,
        iconHover: UsersRound,
        activo: "text-purple-700 bg-purple-50/90",
        bordeActivo: "border-purple-600",
        inactivo: "hover:text-purple-700 hover:bg-purple-50/50",
      },
    ];
    if (!esAdminOSuper) return base;
    if (padronHabilitado) {
      base.push({
        id: "Padron",
        label: "Padrón",
        icon: ClipboardList,
        iconHover: ListChecks,
        activo: "text-green-700 bg-green-50/90",
        bordeActivo: "border-green-600",
        inactivo: "hover:text-green-700 hover:bg-green-50/50",
      });
    }
    base.push({
      id: "Administrativos",
      label: "Administrativos",
      icon: Shield,
      iconHover: ShieldCheck,
      activo: "text-blue-700 bg-blue-50/90",
      bordeActivo: "border-blue-600",
      inactivo: "hover:text-blue-700 hover:bg-blue-50/50",
    });
    base.push({
      id: "Mensajes",
      label: "Mensajes",
      icon: Mail,
      iconHover: MailOpen,
      activo: "text-green-600 bg-green-50/90",
      bordeActivo: "border-green-500",
      inactivo: "hover:text-green-600 hover:bg-green-50/50",
    });
    return base;
  }, [esAdminOSuper, padronHabilitado]);

  const invalidateAfiliadosRelatedQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["afiliados-lider"] }),
      queryClient.invalidateQueries({ queryKey: ["afiliados-gl"] }),
      queryClient.invalidateQueries({ queryKey: ["conteo_padron"] }),
      queryClient.invalidateQueries({ queryKey: ["total_afiliados"] }),
    ]);
  };

  const fetchData = async () => {
    await queryClient.refetchQueries({ queryKey: AFILIACION_VER_QK });
  };

  const refreshAfterDeletion = () => {
    void invalidateAfiliadosRelatedQueries();
    void fetchData();
  };

  useEffect(() => {
    if (dashboardIsError) {
      toast.error("No autorizado o error al cargar.");
      console.error(dashboardError);
    }
  }, [dashboardIsError, dashboardError]);

  const handleOpenCreateLiderModal = () => {
    setLiderAEditar(null);
    setIsSignupModalOpen(true);
  };

  const handleOpenEditLiderModal = (lider: Lider) => {
    setLiderAEditar(lider);
    setIsSignupModalOpen(true);
  };

  const handleSignupSuccess = () => {
    setIsSignupModalOpen(false);
    setLiderAEditar(null);
    queryClient.invalidateQueries({ queryKey: ["lideres"] });
    queryClient.invalidateQueries({ queryKey: ["administrativos"] });
    void fetchData();
  };

  const handleCloseSignupModal = () => {
    setIsSignupModalOpen(false);
    setLiderAEditar(null);
  };

  const handleOpenAnadirAfiliadoModal = (
    liderId: string,
    isFirstMember = false,
    familiarDeId: string | null = null,
  ) => {
    setIsCelulaOpen(false);
    setAfiliadoParaEditar(null);
    setLiderParaNuevoAfiliado(liderId);
    setIsFirstMemberAddition(isFirstMember);
    setFamiliarDeIdParaNuevo(familiarDeId);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (afiliado: Afiliado) => {
    setIsCelulaOpen(false);
    setAfiliadoParaEditar(afiliado);
    setLiderParaNuevoAfiliado(null);
    setFamiliarDeIdParaNuevo(null);
    setIsFirstMemberAddition(false);
    setIsFormOpen(true);
  };

  const handleOpenCelulaModal = (lider: Lider) => {
    if (!lider) return;
    setLiderParaCelula(lider);
    setIsCelulaOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormOpen(false);
    if (liderParaCelula) setIsCelulaOpen(true);
  };

  const handleCloseCelulaModal = () => {
    setIsCelulaOpen(false);
    setLiderParaCelula(null);
  };

  const handleSaveAndCloseForm = async () => {
    await Promise.all([
      invalidateAfiliadosRelatedQueries(),
      fetchData(),
    ]);

    setIsFormOpen(false);

    if (liderParaCelula) {
      const updatedLider = lideres.find((l) => l.id === liderParaCelula.id);
      if (updatedLider) {
        setLiderParaCelula(updatedLider);
      }
      setIsCelulaOpen(true);
    }
  };

  if (isInitialLoading) {
    return null;
  }

  return (
    <>
      <div className="px-2 md:px-6 flex flex-col">
        <div className="mb-4 space-y-2 border-b border-slate-100 pb-3 md:mb-6 md:space-y-3 md:pb-5">
          <div className="flex flex-col gap-2 pt-1 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex w-full items-center justify-center gap-2 lg:w-auto lg:justify-start lg:gap-3">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#06c] via-blue-500 to-blue-400 shadow-md shadow-blue-500/25 ring-2 ring-white md:h-11 md:w-11 md:rounded-xl"
                onPointerEnter={() => setHoveredTitle(true)}
                onPointerLeave={() => setHoveredTitle(false)}
              >
                <MorphIcon
                  icon={hoveredTitle ? PieChart : BarChart3}
                  size={16}
                  strokeWidth={2.25}
                  spring="snappy"
                  className="shrink-0 text-white"
                  aria-hidden
                />
              </div>
              <div className="min-w-0 text-center lg:text-left">
                <h1 className="text-base font-black tracking-tight text-slate-900 md:text-xl">
                  Gestión de Datos
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  Afiliados, células y reportes
                </p>
              </div>
            </div>

            <div
              className={`grid gap-1 rounded-xl bg-slate-100/95 p-1 shadow-sm ring-1 ring-slate-200/90 sm:inline-flex sm:flex-wrap md:gap-1.5 md:rounded-2xl md:p-1.5 ${esAdminOSuper ? "grid-cols-2" : "grid-cols-1"}`}
            >
              <button
                type="button"
                onClick={() => {
                  queryClient.invalidateQueries({ queryKey: ["afiliados-gl"] });
                  setIsEstadisticasOpen(true);
                }}
                onPointerEnter={() => setHoveredToolbar("stats")}
                onPointerLeave={() => setHoveredToolbar(null)}
                className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-white px-2 text-xs font-bold text-[#06c] shadow-sm transition-all hover:bg-blue-50 hover:shadow-md md:h-10 md:gap-2 md:rounded-xl md:px-4"
              >
                <MorphIcon
                  icon={hoveredToolbar === "stats" ? PieChart : BarChart3}
                  size={14}
                  strokeWidth={2.25}
                  spring="snappy"
                  className="shrink-0 text-current"
                  aria-hidden
                />
                <span className="truncate">Estadísticas</span>
              </button>
              {esAdminOSuper && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsConfigOpen(true)}
                    onPointerEnter={() => setHoveredToolbar("config")}
                    onPointerLeave={() => setHoveredToolbar(null)}
                    className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-white px-2 text-xs font-bold text-[#06c] shadow-sm transition-all hover:bg-blue-50 hover:shadow-md md:h-10 md:gap-2 md:rounded-xl md:px-4"
                  >
                    <MorphIcon
                      icon={
                        hoveredToolbar === "config"
                          ? SlidersHorizontal
                          : Settings
                      }
                      size={14}
                      strokeWidth={2.25}
                      spring="snappy"
                      className="shrink-0 text-current"
                      aria-hidden
                    />
                    <span className="truncate">Configuración</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCreateLiderModal}
                    onPointerEnter={() => setHoveredToolbar("nuevo")}
                    onPointerLeave={() => setHoveredToolbar(null)}
                    className="col-span-2 flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#06c] px-2 text-xs font-bold text-white shadow-md shadow-blue-500/25 transition-all hover:bg-[#0056b3] hover:shadow-lg md:h-10 md:gap-2 md:rounded-xl md:px-4 sm:col-span-1"
                  >
                    <MorphIcon
                      icon={
                        hoveredToolbar === "nuevo" ? UserRoundPlus : UserPlus
                      }
                      size={14}
                      strokeWidth={2.25}
                      spring="snappy"
                      className="shrink-0 text-current"
                      aria-hidden
                    />
                    <span className="truncate">Nuevo Líder</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {activeTab !== "Mensajes" ? (
            <div className="rounded-xl bg-slate-100/95 p-1 shadow-sm ring-1 ring-slate-200/90 md:rounded-2xl md:p-1.5">
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 md:pl-3.5">
                  <MorphIcon
                    icon={searchFocused || searchTerm ? ScanSearch : Search}
                    size={14}
                    strokeWidth={2.25}
                    spring="snappy"
                    className="shrink-0 text-slate-400"
                    aria-hidden
                  />
                </div>
                <input
                  type="text"
                  placeholder="Buscar por nombre o DPI…"
                  className="h-8 w-full rounded-lg border-0 bg-white pl-8 pr-3 text-xs text-[#06c] shadow-sm outline-none ring-0 transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-blue-200 md:h-11 md:rounded-xl md:pl-10 md:pr-4 md:text-base"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="mb-4 grid grid-cols-2 gap-1.5 md:mb-6 md:flex md:gap-0.5 md:overflow-x-auto md:whitespace-nowrap md:border-b md:border-slate-200 md:no-scrollbar">
          {tabsVer.map((tab) => {
            const activo = activeTab === tab.id;
            const hovered = hoveredTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                onPointerEnter={() => setHoveredTab(tab.id)}
                onPointerLeave={() => setHoveredTab(null)}
                onFocus={() => setHoveredTab(tab.id)}
                onBlur={() => setHoveredTab(null)}
                className={`flex w-full items-center justify-center gap-1 rounded-lg border-b-4 px-2 py-2 text-center text-xs font-bold uppercase leading-snug tracking-wide transition-all whitespace-normal md:-mb-px md:min-w-0 md:flex-1 md:gap-2 md:rounded-t-lg md:px-4 md:py-2.5 md:text-base md:whitespace-nowrap ${
                  activo
                    ? `${tab.activo} ${tab.bordeActivo}`
                    : `text-slate-400 border-transparent ${tab.inactivo}`
                }`}
              >
                <MorphIcon
                  icon={hovered || activo ? tab.iconHover : tab.icon}
                  size={14}
                  strokeWidth={2.25}
                  spring="snappy"
                  className="shrink-0 text-current"
                  aria-hidden
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "Lideres" && (
          <Lideres
            lideres={lideres}
            onVerCelula={handleOpenCelulaModal}
            onEditar={handleOpenEditLiderModal}
            rolUsuarioSesion={rol ?? ""}
            onDataChange={refreshAfterDeletion}
            searchTerm={searchTerm}
            idUsuarioSesion={userId}
            isLoading={false}
          />
        )}
        {activeTab === "Afiliados" && (
          <AfiliadosGeneral
            afiliados={afiliados}
            lideres={lideres}
            onEditar={handleOpenEditModal}
            onDataChange={refreshAfterDeletion}
            searchTerm={searchTerm}
            isLoading={isLoadingAfiliados}
            idUsuarioSesion={userId}
            rolUsuarioSesion={rol ?? ""}
          />
        )}
        {activeTab === "Padron" && <Padron />}
        {activeTab === "Administrativos" && (
          <>
            {puedeVerReportesLideres && (
              <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 font-bold text-blue-900 border-blue-200 bg-blue-50/50 hover:bg-blue-100 text-sm md:text-base"
                  onClick={() => setIsReportesLideresOpen(true)}
                >
                  <FileBarChart className="w-4 h-4 md:w-5 md:h-5 shrink-0" />
                  Reportes
                </Button>
              </div>
            )}
            <Lideres
              lideres={administrativos}
              onVerCelula={handleOpenCelulaModal}
              onEditar={handleOpenEditLiderModal}
              rolUsuarioSesion={rol ?? ""}
              onDataChange={refreshAfterDeletion}
              searchTerm={searchTerm}
              idUsuarioSesion={userId}
              isLoading={false}
              hideMeta
              showRole={true}
            />
          </>
        )}
        {esAdminOSuper && activeTab === "Mensajes" && (
          <Difusion usuarios={allUsers} />
        )}

      </div>

      <Transition show={isEstadisticasOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setIsEstadisticasOpen(false)}
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="fixed inset-0 flex items-center justify-center p-0 md:p-4">
            <DialogPanel className="w-screen h-screen bg-white flex flex-col">
              <div className="flex justify-between items-center px-6 py-3 border-b shrink-0 bg-white z-10">
                <div className="flex flex-col">
                  <h3 className="text-xs font-bold uppercase flex items-center gap-2 md:text-xl">
                    Estadísticas Generales{" "}
                    <BarChart3Icon className="w-4 h-4 text-blue-600 md:h-5 md:w-5" />
                  </h3>
                  <p className="text-[9px] text-gray-500 font-bold uppercase mt-1">
                    Análisis global de {afiliados.length} registros
                  </p>
                </div>

                <Button
                  onClick={() => setIsEstadisticasOpen(false)}
                  variant="ghost"
                  size="icon"
                  className="rounded-full shrink-0 h-8 w-8"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto bg-gray-50/30 py-4 md:p-6">
                <div className="max-w-[1600px] mx-auto">
                  {isLoadingAfiliados ? (
                    <p className="py-16 text-center text-sm font-semibold text-slate-500">
                      Cargando registros para estadísticas…
                    </p>
                  ) : (
                    <EstadisticasTabs afiliados={afiliados} />
                  )}
                </div>
              </div>
            </DialogPanel>
          </div>
        </Dialog>
      </Transition>

      <Dialog
        open={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        className="relative z-50 font-sans"
      >
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          aria-hidden="true"
        />
        <div className="fixed inset-0 flex items-center justify-center p-0 sm:p-4">
          <DialogPanel className="mx-auto w-full md:w-[70vw] max-w-none bg-white rounded-none sm:rounded-3xl shadow-2xl overflow-hidden h-full sm:h-[95vh] flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 shrink-0">
              <h2 className="flex items-center gap-2 text-base font-black text-blue-900 md:text-2xl">
                <SettingsIcon className="h-4 w-4 md:h-6 md:w-6" /> Configuración del Sistema
              </h2>
              <button
                onClick={() => setIsConfigOpen(false)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="h-6 w-6 text-gray-400" />
              </button>
            </div>
            <div className="p-4 md:p-6 flex-1 overflow-y-auto bg-gray-50/30 flex flex-col">
              <ConfiguracionSistema onClose={() => setIsConfigOpen(false)} />
            </div>
          </DialogPanel>
        </div>
      </Dialog>

      <Celula
        isOpen={isCelulaOpen}
        onClose={handleCloseCelulaModal}
        lider={liderParaCelula}
        onEditar={handleOpenEditModal}
        onAnadirAfiliado={handleOpenAnadirAfiliadoModal}
        onDataChange={refreshAfterDeletion}
        rolUsuarioSesion={rol ?? ""}
      />

      <Form
        isOpen={isFormOpen}
        onClose={handleCloseFormModal}
        onSave={handleSaveAndCloseForm}
        afiliadoAEditar={afiliadoParaEditar}
        liderPredefinidoId={liderParaNuevoAfiliado}
        lugares={lugares}
        lideres={lideres}
        afiliados={afiliados}
        isFirstMember={isFirstMemberAddition}
        familiarDeId={familiarDeIdParaNuevo}
        datosLider={lideres.find((l) => l.id === liderParaNuevoAfiliado)}
      />

      <ReporteLideresClasificacion
        open={isReportesLideresOpen && puedeVerReportesLideres}
        onClose={() => setIsReportesLideresOpen(false)}
        lideres={lideres}
        afiliados={afiliados}
        mostrarOpcionSimular={String(rol ?? "").toUpperCase() === "SUPER"}
      />

      <Transition show={isSignupModalOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={handleCloseSignupModal}
        >
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />
          </TransitionChild>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
              <TransitionChild
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <DialogPanel className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-2xl">
                  <div className="p-4 md:p-8">
                    <SignupForm
                      initialData={liderAEditar}
                      onSuccess={handleSignupSuccess}
                      onClose={handleCloseSignupModal}
                      isModal={true}
                    />
                  </div>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}
