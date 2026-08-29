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
import HeaderAuth from "@/components/header-auth";
import AppNavBanner from "@/components/AppNavBanner";
import FechaHoraActual from "@/components/ui/FechaHoraActual";
import LogoLink from "@/components/ui/LogoLink";
import AppShellSkeleton from "@/components/ui/AppShellSkeleton";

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
  const [contentLoading, setContentLoadingState] = useState(false);

  const setContentLoading = useCallback((value: boolean) => {
    setContentLoadingState(value);
  }, []);

  const value = useMemo(
    () => ({ setContentLoading }),
    [setContentLoading],
  );

  return (
    <AppShellLoadingContext.Provider value={value}>
      {contentLoading ? (
        <AppShellSkeleton />
      ) : (
        <>
          <nav className="w-full border-b border-gray-100">
            <div className="grid grid-cols-[1fr_auto] items-center gap-2 px-2.5 py-1 min-h-[4.5rem] xl:grid-cols-[minmax(140px,auto)_minmax(0,1fr)_minmax(140px,auto)] xl:gap-3 xl:px-4 xl:min-h-[5rem]">
              <div className="min-w-0 shrink-0">
                <LogoLink />
              </div>
              <div
                id="nav-banner-slot"
                className="hidden min-w-0 items-center justify-center px-2 xl:flex"
              />
              <div className="shrink-0 justify-self-end">
                <HeaderAuth />
              </div>-
            </div>
          </nav>
          <AppNavBanner />
        </>
      )}

      <main
        className={
          contentLoading
            ? "hidden"
            : "flex w-full flex-grow flex-col gap-5 self-center"
        }
      >
        {children}
      </main>

      {contentLoading ? null : (
        <footer className="mt-auto border-t border-foreground/10 bg-gray-100 px-6 pb-6 pt-5 text-gray-700 dark:border-foreground/10 dark:bg-neutral-900 dark:text-gray-300">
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
      )}
    </AppShellLoadingContext.Provider>
  );
}
