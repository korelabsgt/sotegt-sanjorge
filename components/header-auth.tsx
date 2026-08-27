"use client";

import { signOutAction } from "@/app/actions/usuarios";
import Link from "next/link";
import { Button } from "./ui/button";
import useUserData from "@/hooks/sesion/useUserData";
import { MorphIcon } from "morphicons/react";
import { LogOut, DoorOpen, RefreshCw, RotateCw } from "lucide";
import { useState } from "react";

type AccionHeader = "logout" | "refresh";

export default function AuthButton() {
  const { email, nombres, apellidos, cargando } = useUserData();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hoveredAction, setHoveredAction] = useState<AccionHeader | null>(null);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-end gap-1 ">
        <div className="flex flex-col items-end text-right leading-tight mb-1">
          <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-1"></div>
          <div className="h-3 w-40 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 w-28 bg-gray-200 rounded-xl animate-pulse"></div>
          <div className="h-9 w-9 bg-gray-200 rounded-xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  return email ? (
    <div className="flex flex-col items-end gap-1 ">
      <div className="flex flex-col items-end text-right leading-tight">
        <span className="text-xs md:text-xl font-bold">
          {nombres} {apellidos}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <form action={signOutAction}>
          <Button
            type="submit"
            variant="ghost"
            onMouseEnter={() => setHoveredAction("logout")}
            onMouseLeave={() => setHoveredAction(null)}
            onFocus={() => setHoveredAction("logout")}
            onBlur={() => setHoveredAction(null)}
            className="h-9 gap-2 rounded-xl bg-slate-100/90 px-3 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-red-50 hover:text-red-600 hover:shadow-md md:px-4 md:text-sm"
          >
            <MorphIcon
              icon={hoveredAction === "logout" ? DoorOpen : LogOut}
              size={18}
              strokeWidth={2.25}
              spring="snappy"
              className="shrink-0"
              aria-hidden
            />
            Cerrar Sesión
          </Button>
        </form>
        <Button
          type="button"
          variant="ghost"
          className="h-9 w-9 rounded-xl bg-slate-100/90 p-0 shadow-sm transition-all hover:bg-blue-50 hover:text-blue-600 hover:shadow-md disabled:opacity-70"
          onClick={handleRefresh}
          disabled={isRefreshing}
          onMouseEnter={() => setHoveredAction("refresh")}
          onMouseLeave={() => setHoveredAction(null)}
          onFocus={() => setHoveredAction("refresh")}
          onBlur={() => setHoveredAction(null)}
          aria-label="Actualizar página"
        >
          <MorphIcon
            icon={isRefreshing || hoveredAction === "refresh" ? RotateCw : RefreshCw}
            size={18}
            strokeWidth={2.25}
            spring="snappy"
            className={`shrink-0 ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden
          />
        </Button>
      </div>
    </div>
  ) : (
    <div className="flex gap-2 ">
      <Button
        asChild
        variant="ghost"
        className="h-9 rounded-xl bg-slate-100/90 px-4 text-xs font-bold text-[#06c] shadow-sm transition-all hover:bg-blue-50 hover:shadow-md md:text-sm"
      >
        <Link href="/sign-in">Iniciar Sesión</Link>
      </Button>
    </div>
  );
}
