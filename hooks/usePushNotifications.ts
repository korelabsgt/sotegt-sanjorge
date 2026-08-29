"use client";

import { useCallback, useEffect, useState } from "react";
import {
  eliminarSubscripcionAction,
  guardarSubscripcionAction,
} from "@/app/actions/push";

export type MotivoPush =
  | "no-soportado"
  | "permiso"
  | "vapid"
  | "sw"
  | "subscribe"
  | "guardar"
  | "error";

export type ResultadoPushHook =
  | { ok: true }
  | { ok: false; motivo: MotivoPush; detalle?: string };

function applicationServerKeyFromVapid(base64String: string): BufferSource {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray.buffer.slice(
    outputArray.byteOffset,
    outputArray.byteOffset + outputArray.byteLength,
  );
}

async function obtenerClavePublica(): Promise<string | null> {
  const envKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (envKey) return envKey;
  const res = await fetch("/api/push/vapid-public-key");
  if (!res.ok) return null;
  const data = (await res.json()) as { publicKey?: string };
  return data.publicKey ?? null;
}

function esperarActivacion(
  worker: ServiceWorker,
): Promise<void> {
  if (worker.state === "activated") return Promise.resolve();
  return new Promise((resolve, reject) => {
    const t = window.setTimeout(() => reject(new Error("sw-timeout")), 10000);
    const onChange = () => {
      if (worker.state === "activated") {
        window.clearTimeout(t);
        worker.removeEventListener("statechange", onChange);
        resolve();
      }
      if (worker.state === "redundant") {
        window.clearTimeout(t);
        worker.removeEventListener("statechange", onChange);
        reject(new Error("sw-redundant"));
      }
    };
    worker.addEventListener("statechange", onChange);
  });
}

async function obtenerRegistroPush(): Promise<ServiceWorkerRegistration> {
  const reg = await navigator.serviceWorker.register("/push/sw.js", {
    scope: "/",
    updateViaCache: "none",
  });
  const worker = reg.installing ?? reg.waiting ?? reg.active;
  if (worker && worker.state !== "activated") {
    await esperarActivacion(worker);
  }
  const listo = await navigator.serviceWorker.ready;
  return listo;
}

export function usePushNotifications() {
  const [soportado, setSoportado] = useState(false);
  const [activo, setActivo] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const init = async () => {
      if (
        typeof window === "undefined" ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        setSoportado(false);
        setCargando(false);
        return;
      }
      setSoportado(true);
      try {
        const reg = await navigator.serviceWorker.getRegistration("/");
        const sub = reg ? await reg.pushManager.getSubscription() : null;
        setActivo(!!sub);
      } catch {
        setActivo(false);
      } finally {
        setCargando(false);
      }
    };
    void init();
  }, []);

  const activar = useCallback(async (): Promise<ResultadoPushHook> => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      return { ok: false, motivo: "no-soportado" };
    }
    setCargando(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        return { ok: false, motivo: "permiso" };
      }
      const publicKey = await obtenerClavePublica();
      if (!publicKey) {
        return { ok: false, motivo: "vapid" };
      }
      let reg: ServiceWorkerRegistration;
      try {
        reg = await obtenerRegistroPush();
      } catch (err) {
        const detalle = err instanceof Error ? err.message : String(err);
        return { ok: false, motivo: "sw", detalle };
      }
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        try {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: applicationServerKeyFromVapid(publicKey),
          });
        } catch (err) {
          const detalle = err instanceof Error ? err.message : String(err);
          return { ok: false, motivo: "subscribe", detalle };
        }
      }
      const json = sub.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        return { ok: false, motivo: "subscribe" };
      }
      try {
        await guardarSubscripcionAction({
          endpoint: json.endpoint,
          p256dh: json.keys.p256dh,
          auth: json.keys.auth,
          user_agent: navigator.userAgent,
        });
      } catch (err) {
        const detalle = err instanceof Error ? err.message : String(err);
        return { ok: false, motivo: "guardar", detalle };
      }
      setActivo(true);
      return { ok: true };
    } catch (err) {
      const detalle = err instanceof Error ? err.message : String(err);
      return { ok: false, motivo: "error", detalle };
    } finally {
      setCargando(false);
    }
  }, []);

  const desactivar = useCallback(async (): Promise<ResultadoPushHook> => {
    setCargando(true);
    try {
      const reg =
        (await navigator.serviceWorker.getRegistration("/")) ??
        (await navigator.serviceWorker.getRegistration("/push/"));
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      if (sub) {
        await eliminarSubscripcionAction(sub.endpoint);
        await sub.unsubscribe();
      }
      setActivo(false);
      return { ok: true };
    } catch (err) {
      const detalle = err instanceof Error ? err.message : String(err);
      return { ok: false, motivo: "error", detalle };
    } finally {
      setCargando(false);
    }
  }, []);

  return { soportado, activo, cargando, activar, desactivar };
}
