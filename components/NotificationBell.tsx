"use client";

import { useState } from "react";
import { Bell, BellOff, Loader2 } from "lucide";
import { Check } from "lucide-react";
import { MorphIcon } from "morphicons/react";
import { toast } from "react-toastify";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

export default function NotificationBell({ className }: Props) {
  const { activo, cargando, activar, desactivar } = usePushNotifications();
  const [hovered, setHovered] = useState(false);

  const onClick = async () => {
    if (cargando) return;
    if (activo) {
      const res = await desactivar();
      if (res.ok) toast.success("Notificaciones desactivadas");
      else toast.error("No se pudieron desactivar las notificaciones");
      return;
    }
    const res = await activar();
    if (res.ok) {
      toast.success("Notificaciones activadas");
      return;
    }
    if (res.motivo === "permiso") {
      toast.error("El navegador no concedió permiso de notificaciones");
      return;
    }
    if (res.motivo === "vapid") {
      toast.error("Falta la clave de notificaciones. Reinicia pnpm dev.");
      return;
    }
    if (res.motivo === "guardar") {
      toast.error(
        res.detalle
          ? `No se pudo guardar la suscripción: ${res.detalle}`
          : "No se pudo guardar la suscripción. Corre el SQL de push en Supabase.",
      );
      return;
    }
    toast.error(
      res.detalle
        ? `No se pudieron activar: ${res.detalle}`
        : "No se pudieron activar las notificaciones",
    );
  };

  return (
    <button
      type="button"
      onClick={() => void onClick()}
      disabled={cargando}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      aria-label={activo ? "Desactivar notificaciones" : "Activar notificaciones"}
      title={activo ? "Notificaciones activas" : "Notificaciones apagadas"}
      className={cn(
        "relative inline-flex h-9 w-11 shrink-0 items-center justify-center rounded-xl bg-transparent shadow-none transition-all hover:bg-slate-50 disabled:opacity-70",
        className,
      )}
    >
      {cargando ? (
        <MorphIcon
          icon={Loader2}
          size={18}
          strokeWidth={2.25}
          spring="snappy"
          className="h-[18px] w-[18px] shrink-0 animate-spin text-gray-400"
          aria-hidden
        />
      ) : (
        <span className="relative inline-flex">
          <MorphIcon
            from={BellOff}
            to={Bell}
            progress={activo || hovered ? 1 : 0}
            size={18}
            strokeWidth={2.25}
            spring="snappy"
            className={`h-[18px] w-[18px] shrink-0 ${activo ? "text-yellow-500" : "text-slate-400"}`}
            aria-hidden
          />
          {activo ? (
            <span className="absolute -bottom-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-yellow-500 text-white ring-2 ring-white">
              <Check className="h-2 w-2" strokeWidth={3} aria-hidden />
            </span>
          ) : null}
        </span>
      )}
    </button>
  );
}
