import type { QueryClient } from "@tanstack/react-query";
import { qk } from "@/lib/query-keys";

export function invalidateAfiliadosData(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: qk.afiliadosGl });
  void queryClient.invalidateQueries({ queryKey: ["afiliados-lider"] });
  void queryClient.invalidateQueries({ queryKey: qk.conteoPadron });
  void queryClient.invalidateQueries({ queryKey: qk.totalAfiliados });
}

export function invalidateAfiliacionDashboard(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: qk.afiliacionVer });
}

export function refreshAfterAfiliacionChange(queryClient: QueryClient) {
  invalidateAfiliadosData(queryClient);
  invalidateAfiliacionDashboard(queryClient);
}
