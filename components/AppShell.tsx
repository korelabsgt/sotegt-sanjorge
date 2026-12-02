"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import HeaderAuth from "@/components/header-auth";
import AppNavBanner from "@/components/AppNavBanner";
import FechaHoraActual from "@/components/ui/FechaHoraActual";
import LogoLink, { TITULO_SISTEMA } from "@/components/ui/LogoLink";
import AppShellSkeleton from "@/components/ui/AppShellSkeleton";
import { useQuery } from "@tanstack/react-query";
import { getUserDataAction } from "@/hooks/sesion/actions";
import { obtenerConfiguracionAction } from "@/components/dashboard/actions/configuracion";
import { qk, STALE } from "@/lib/query-keys";

function esRutaConShell(pathname: string) {
  return pathname === "/protected" || pathname.includes("/afiliacion/ver");
}

type AppShellLoadingContextValue = {
  setContentLoading: (value: boolean) => void;
};

const AppShellLoadingContext = createContext<AppShellLoadingContextValue>({
  setContentLoading: () => {},
});

export function useAppShellLoading(isLoading: boolean) {
  const { setContentLoading } = useContext(AppShellLoadingContext);

  useLayoutEffect(() => {
    setContentLoading(isLoading);
    return () => setContentLoading(false);
  }, [isLoading, setContentLoading]);
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [ruta, setRuta] = useState(pathname);
  const [contentLoading, setContentLoadingState] = useState(() =>
    esRutaConShell(pathname),
  );

  if (pathname !== ruta) {
    setRuta(pathname);
    setContentLoadingState(esRutaConShell(pathname));
  }

  useQuery({
    queryKey: qk.session,
    queryFn: getUserDataAction,
    staleTime: STALE.session,
    gcTime: 15 * 60_000,
    refetchOnMount: false,
  });

  useQuery({
    queryKey: qk.configSistema,
    queryFn: obtenerConfiguracionAction,
    staleTime: STALE.config,
    refetchOnMount: false,
  });

  const setContentLoading = useCallback((value: boolean) => {
    setContentLoadingState(value);
  }, []);

  const value = useMemo(
    () => ({ setContentLoading }),
    [setContentLoading],
  );

  const mensajeWhatsapp = encodeURIComponent(
    `Hola, les saludo desde el ${TITULO_SISTEMA}.`,
  );

  return (
    <AppShellLoadingContext.Provider value={value}>
      {contentLoading ? <AppShellSkeleton /> : null}

      <div className={contentLoading ? "hidden" : "contents"}>
        <nav className="w-full border-b border-gray-100">
          <div className="grid min-h-0 grid-cols-[auto_1fr] items-start gap-x-1.5 gap-y-1 px-1.5 py-1 lg:min-h-[5rem] lg:grid-cols-[minmax(140px,auto)_minmax(0,1fr)_minmax(140px,auto)] lg:items-center lg:gap-3 lg:px-0 lg:pr-2.5">
            <div className="min-w-0 shrink-0">
              <LogoLink />
            </div>
            <div
              id="nav-banner-slot"
              className="hidden min-w-0 items-center justify-center px-2 lg:flex"
            />
            <div className="shrink-0 justify-self-end self-start">
              <HeaderAuth />
            </div>
            <h1
              className="col-span-2 w-full truncate whitespace-nowrap text-center font-serif text-xs font-bold leading-none text-transparent bg-gradient-to-r from-blue-800 via-blue-400 to-blue-800 bg-[length:200%_auto] bg-clip-text animate-text-shine lg:hidden"
              style={{ fontFamily: "'DM Serif Display', serif" }}
            >
              {TITULO_SISTEMA}
            </h1>
          </div>
        </nav>
        <AppNavBanner />
      </div>

      <main
        className={
          contentLoading
            ? "hidden"
            : "flex w-full flex-grow flex-col gap-5 self-center"
        }
      >
        {children}
      </main>

      <footer
        className={
          contentLoading
            ? "hidden"
            : "mt-auto border-t border-foreground/10 bg-gray-100 px-6 pb-6 pt-5 text-gray-700 dark:border-foreground/10 dark:bg-neutral-900 dark:text-gray-300"
        }
      >
        <div className="mx-auto flex flex-col items-center justify-between gap-4 md:flex-row md:gap-0">
          <div className="text-center md:text-left">
            <FechaHoraActual />
            <p className="mt-2 flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5 text-sm md:justify-start">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Desarrollado por
              </span>
              <span className="inline-flex items-baseline">
                <span className="text-base font-black tracking-wider text-red-800 dark:text-red-400">
                  KORE
                </span>
                <span className="ml-1.5 inline-flex items-baseline">
                  <span className="animate-slash-blink text-sm font-bold text-gray-400 dark:text-gray-500">
                    /
                  </span>
                  <span className="text-xs font-bold tracking-wide text-gray-700 dark:text-gray-300">
                    Software Development
                  </span>
                  <span className="text-sm font-black leading-none text-red-800 dark:text-red-400">
                    .
                  </span>
                </span>
              </span>
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs md:justify-start md:text-sm">
              <span className="text-gray-500 dark:text-gray-400">Contacto:</span>
              <a
                href={`https://wa.me/50242140797?text=${mensajeWhatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-green-700 hover:underline dark:text-green-400"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                42140797
              </a>
              <span className="text-gray-300 dark:text-gray-600">·</span>
              <a
                href={`https://wa.me/50255371012?text=${mensajeWhatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-green-700 hover:underline dark:text-green-400"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                55371012
              </a>
            </div>
          </div>
          <div className="text-center text-xs leading-tight md:text-right md:text-sm">
            <p className="font-medium">
              © {new Date().getFullYear()} Sistemas y Gobernanza Jiménez y Pinto S.A.
            </p>
            <p className="mt-1 text-[10px] md:text-xs">
              Todos los derechos reservados · Versión 1.7.1
            </p>
          </div>
        </div>
      </footer>
    </AppShellLoadingContext.Provider>
  );
}
