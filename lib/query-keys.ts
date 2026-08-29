export const qk = {
  session: ["session"] as const,
  afiliacionVer: ["afiliacion-ver-dashboard"] as const,
  configSistema: ["config_sistema"] as const,
  afiliadosGl: ["afiliados-gl"] as const,
  afiliadosLider: (liderId: string) => ["afiliados-lider", liderId] as const,
  conteoPadron: ["conteo_padron"] as const,
  totalAfiliados: ["total_afiliados"] as const,
  padron: (page: number, pageSize: number, search: string) =>
    ["padron", page, pageSize, search] as const,
  historialMensajes: ["historial-mensajes"] as const,
  mensajesUsuario: (userId: string) => ["mensajes-usuario", userId] as const,
  mensajesPendientes: (userId: string) =>
    ["mensajes-pendientes", userId] as const,
  sectores: ["sectores"] as const,
  lugaresCatalogo: ["lugares-catalogo"] as const,
  politicas: ["politicas"] as const,
  subPoliticas: (politicaId: number) => ["sub-politicas", politicaId] as const,
  beneficios: ["beneficios"] as const,
  religionesUnicas: ["religiones-unicas"] as const,
  politicasConSubs: ["politicas-con-subs"] as const,
} as const;

export const STALE = {
  session: 5 * 60_000,
  dashboard: 60_000,
  config: 5 * 60_000,
  afiliados: 5 * 60_000,
  conteos: 5 * 60_000,
  catalogos: 10 * 60_000,
  mensajes: 2 * 60_000,
  padron: 5 * 60_000,
} as const;
