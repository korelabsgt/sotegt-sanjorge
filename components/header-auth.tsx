"use client";

import { signOutAction } from "@/app/actions/usuarios";
import Link from "next/link";
import { Button } from "./ui/button";
import useUserData from "@/hooks/sesion/useUserData";
import { MorphIcon } from "morphicons/react";
import { RefreshCw, RotateCw, LogOut, DoorOpen } from "lucide";
import { useState } from "react";
import NotificationBell from "@/components/NotificationBell";

type AccionHover = "refresh" | "logout";

export default function AuthButton() {
  const { email, nombres, apellidos, cargando } = useUserData();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hovered, setHovered] = useState<AccionHover | null>(null);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  if (cargando) {
    return null;
  }

  if (!email) {
    return (
      <Button
        asChild
        variant="ghost"
        className="h-9 rounded-xl bg-slate-100/90 px-4 text-xs font-bold text-[#06c] shadow-sm transition-all hover:bg-blue-50 hover:shadow-md md:text-sm"
      >
        <Link href="/sign-in">Iniciar Sesión</Link>
      </Button>
    );
  }

  const refreshActivo = isRefreshing || hovered === "refresh";
  const logoutActivo = hovered === "logout";

  return (
    <div className="flex flex-col items-end gap-px">
      <div className="flex flex-col items-end text-right leading-none">
        <span className="max-w-[7.5rem] truncate text-xs font-bold md:max-w-none md:text-base xl:text-lg">
          {nombres} {apellidos}
        </span>
      </div>

      <div className="flex h-7 items-center overflow-hidden rounded-md border border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-sm md:h-auto md:w-52 md:flex-col md:rounded-2xl">
        <div className="relative flex items-center md:grid md:w-full md:grid-cols-2">
          <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden h-[80%] w-px -translate-x-px -translate-y-1/2 bg-slate-200 md:block" />
          <NotificationBell
            size={14}
            className="h-7 w-7 rounded-none text-slate-600 hover:bg-slate-50 md:h-8 md:w-full"
          />
          <span className="h-[70%] w-px shrink-0 bg-slate-200 md:hidden" />
          <button
            type="button"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-none text-slate-600 transition-all hover:bg-slate-50 disabled:opacity-70 md:h-8 md:w-full"
            onClick={handleRefresh}
            disabled={isRefreshing}
            onMouseEnter={() => setHovered("refresh")}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered("refresh")}
            onBlur={() => setHovered(null)}
            aria-label="Actualizar página"
          >
            <MorphIcon
              icon={refreshActivo ? RotateCw : RefreshCw}
              size={14}
              strokeWidth={2.25}
              spring="snappy"
              className={`shrink-0 text-slate-600 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden
            />
          </button>
        </div>
        <div className="hidden h-px w-[90%] bg-slate-200 md:mx-auto md:block" />
        <span className="h-[70%] w-px shrink-0 bg-slate-200 md:hidden" />
        <form action={signOutAction} className="md:w-full">
          <button
            type="submit"
            onMouseEnter={() => setHovered("logout")}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered("logout")}
            onBlur={() => setHovered(null)}
            className="inline-flex h-7 items-center justify-center gap-0.5 rounded-none px-1.5 text-[10px] font-bold text-slate-600 transition-all hover:bg-slate-50 hover:text-red-600 md:h-8 md:w-full md:gap-2 md:px-2 md:text-sm"
          >
            <MorphIcon
              icon={logoutActivo ? DoorOpen : LogOut}
              size={14}
              strokeWidth={2.25}
              spring="snappy"
              className="shrink-0 text-current"
              aria-hidden
            />
            <span className="md:hidden">Salir</span>
            <span className="hidden md:inline">Cerrar Sesión</span>
          </button>
        </form>
      </div>
    </div>
  );
}
