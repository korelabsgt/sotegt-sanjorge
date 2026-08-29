"use client";

import { useQuery } from "@tanstack/react-query";
import { getUserDataAction } from "./actions";
import { qk, STALE } from "@/lib/query-keys";

export default function useUserData() {
  const { data, isPending } = useQuery({
    queryKey: qk.session,
    queryFn: getUserDataAction,
    staleTime: STALE.session,
    gcTime: 15 * 60_000,
    refetchOnMount: false,
  });

  return {
    userId: data?.id ?? "",
    email: data?.email?.replace(/@.*$/, "") ?? "",
    nombres: data?.nombres ?? "",
    apellidos: data?.apellidos ?? "",
    rol: data?.rol ?? "",
    rol_id: data?.rol_id ?? null,
    cargando: isPending,
  };
}
