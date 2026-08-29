"use client";

import { signOutAction } from "@/app/actions/usuarios";
import Link from "next/link";
import { Button } from "./ui/button";
import useUserData from "@/hooks/sesion/useUserData";
import { MorphIcon } from "morphicons/react";
import { RefreshCw, RotateCw, LogOut, DoorOpen } from "lucide";
import { useState } from "react";
import NotificationBell from "@/components/NotificationBell";
import { NavAuthSkeleton } from "@/components/ui/AppShellSkeleton";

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
    return (
      <div className="animate-pulse">
        <NavAuthSkeleton />
      </div>
    );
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
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-col items-end text-right leading-tight">
        <span className="text-xs font-bold md:text-base xl:text-lg">
          {nombres} {apellidos}
        </span>
      </div>

      <div className="inline-flex items-center gap-0.5 rounded-2xl border border-slate-200/80 bg-white/90 p-1 shadow-sm backdrop-blur-sm">
        <NotificationBell />

        <span className="mx-0.5 h-5 w-px bg-slate-200" aria-hidden />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-9 w-11 shrink-0 rounded-xl text-slate-600 hover:bg-blue-50 hover:text-blue-600"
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
            size={18}
            strokeWidth={2.25}
            spring="snappy"
            className={`shrink-0 text-current ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden
          />
        </Button>

        <span className="mx-0.5 h-5 w-px bg-slate-200" aria-hidden />

        <form action={signOutAction}>
          <Button
            type="submit"
            variant="ghost"
            onMouseEnter={() => setHovered("logout")}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered("logout")}
            onBlur={() => setHovered(null)}
            className="h-9 gap-2 rounded-xl px-2.5 text-xs font-bold text-slate-700 hover:bg-red-50 hover:text-red-600 md:px-4 md:text-sm"
          >
            <MorphIcon
              icon={logoutActivo ? DoorOpen : LogOut}
              size={18}
              strokeWidth={2.25}
              spring="snappy"
              className="shrink-0 text-current"
              aria-hidden
            />
            Cerrar Sesión
          </Button>
        </form>
      </div>
    </div>
  );
}
