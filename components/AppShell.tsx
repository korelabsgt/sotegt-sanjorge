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
          <div className="text-left">
            <FechaHoraActual />
            <p className="mt-2 text-sm md:text-base">
              Powered by{" "}
              <a
                href="https://www.oscar27jimenez.com"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#06c] hover:underline"
              >
                Ing. Oscar Jiménez
              </a>
            </p>
          </div>
          <div className="text-right text-xs leading-tight md:text-sm">
            <p>© {new Date().getFullYear()} - Todos los derechos reservados.</p>
            <p className="mt-1 text-[10px] md:text-xs">Versión 1.7.0</p>
          </div>
        </div>
      </footer>
    </AppShellLoadingContext.Provider>
  );
}
