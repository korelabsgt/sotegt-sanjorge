"use client";

import { useQuery } from "@tanstack/react-query";
import {
  obtenerBeneficiosAction,
  obtenerLugaresAction,
  obtenerPoliticasAction,
  obtenerSectoresAction,
  obtenerSubPoliticasAction,
} from "@/components/afiliados/forms/afiliados/catalogos";
import { obtenerReligionesUnicasAction } from "@/components/afiliados/actions/afiliados";
import { qk, STALE } from "@/lib/query-keys";

export function useConfigSistemaQuery(enabled = true) {
  return useQuery({
    queryKey: qk.configSistema,
    queryFn: () =>
      import("@/components/dashboard/actions/configuracion").then((m) =>
        m.obtenerConfiguracionAction(),
      ),
    enabled,
    staleTime: STALE.config,
    refetchOnMount: false,
  });
}

export function useSectoresQuery(enabled = true) {
  return useQuery({
    queryKey: qk.sectores,
    queryFn: obtenerSectoresAction,
    enabled,
    staleTime: STALE.catalogos,
    refetchOnMount: false,
  });
}

export function useLugaresCatalogoQuery(enabled = true) {
  return useQuery({
    queryKey: qk.lugaresCatalogo,
    queryFn: obtenerLugaresAction,
    enabled,
    staleTime: STALE.catalogos,
    refetchOnMount: false,
  });
}

export function usePoliticasQuery(enabled = true) {
  return useQuery({
    queryKey: qk.politicas,
    queryFn: obtenerPoliticasAction,
    enabled,
    staleTime: STALE.catalogos,
    refetchOnMount: false,
  });
}

export function useBeneficiosQuery(enabled = true) {
  return useQuery({
    queryKey: qk.beneficios,
    queryFn: obtenerBeneficiosAction,
    enabled,
    staleTime: STALE.catalogos,
    refetchOnMount: false,
  });
}

export function useReligionesUnicasQuery(enabled = true) {
  return useQuery({
    queryKey: qk.religionesUnicas,
    queryFn: obtenerReligionesUnicasAction,
    enabled,
    staleTime: STALE.catalogos,
    refetchOnMount: false,
  });
}

export function useSubPoliticasQuery(politicaId: number | null, enabled = true) {
  return useQuery({
    queryKey: qk.subPoliticas(politicaId ?? 0),
    queryFn: () => obtenerSubPoliticasAction(politicaId!),
    enabled: enabled && politicaId != null && politicaId > 0,
    staleTime: STALE.catalogos,
    refetchOnMount: false,
  });
}
