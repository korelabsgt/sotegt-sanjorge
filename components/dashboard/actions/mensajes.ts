"use server";

import { createClient } from "@/utils/supabase/server";
import supabaseAdmin from "@/utils/supabase/admin";
import { getUserDataAction } from "@/hooks/sesion/actions";
import { enviarNotificacionPush, type ResultadoPush } from "@/lib/push";
import { mensajeVacio, sanitizeMensajeHtml, stripHtml } from "@/lib/mensaje-html";

export type MensajeRow = {
  id: string;
  titulo: string | null;
  mensaje: string;
  publico_objetivo: string;
  usuarios_especificos: string[];
  ruta: string;
  activo: boolean;
  created_at: string;
};

export type LecturaRow = {
  user_id: string;
  leido_en: string;
};

export type MensajeUsuario = MensajeRow & {
  leido: boolean;
  leido_en: string | null;
};

export type MensajeHistorial = MensajeRow & {
  sis_mensajes_lecturas: LecturaRow[];
};

export type UsuarioDestino = {
  id: string;
  nombres: string;
  apellidos: string;
  email: string;
};

interface EnviarMensajeInput {
  titulo?: string;
  mensaje: string;
  publico_objetivo: string;
  usuarios_especificos?: string[];
  ruta?: string;
}

type PerfilConRol = {
  user_id: string;
  roles: { nombre: string } | { nombre: string }[] | null;
};

function esAdminOSuper(rol: string | null | undefined): boolean {
  const r = (rol || "").toUpperCase();
  return r === "ADMIN" || r === "SUPER" || r === "ADMINISTRADOR";
}

function nombreRol(roles: PerfilConRol["roles"]): string {
  if (!roles) return "";
  if (Array.isArray(roles)) return roles[0]?.nombre ?? "";
  return roles.nombre ?? "";
}

function mensajeAplicaAlUsuario(
  m: Pick<MensajeRow, "publico_objetivo" | "usuarios_especificos">,
  userId: string,
  rolUsuario: string | null | undefined,
): boolean {
  if (m.publico_objetivo === "Todos") return true;
  if (m.publico_objetivo === "Usuarios Específicos") {
    return m.usuarios_especificos?.includes(userId) ?? false;
  }
  if (m.publico_objetivo === "Lideres") {
    return (rolUsuario || "").toUpperCase() === "LIDER";
  }
  if (m.publico_objetivo === "Empleados") {
    const r = (rolUsuario || "").toUpperCase();
    return r === "EMPLEADO" || r === "TRABAJADOR";
  }
  return false;
}

async function resolverUserIdsPorPublico(
  publico: string,
  usuariosEspecificos?: string[],
): Promise<string[] | undefined> {
  if (publico === "Todos") return undefined;
  if (publico === "Usuarios Específicos") return usuariosEspecificos ?? [];

  if (publico === "Lideres") {
    const { data } = await supabaseAdmin
      .from("info_perfil")
      .select("user_id, roles!inner(nombre)")
      .eq("roles.nombre", "LIDER");
    return ((data as PerfilConRol[] | null) ?? []).map((p) => p.user_id);
  }

  if (publico === "Empleados") {
    const { data } = await supabaseAdmin
      .from("info_perfil")
      .select("user_id, roles!inner(nombre)")
      .in("roles.nombre", ["EMPLEADO", "TRABAJADOR"]);
    return ((data as PerfilConRol[] | null) ?? []).map((p) => p.user_id);
  }

  return [];
}

async function filtrarSuperDeDestinatarios(
  userIds: string[],
  rolSesion: string | null | undefined,
): Promise<string[]> {
  if ((rolSesion || "").toUpperCase() === "SUPER" || userIds.length === 0) {
    return userIds;
  }
  const { data } = await supabaseAdmin
    .from("info_perfil")
    .select("user_id, roles!inner(nombre)")
    .in("user_id", userIds);
  const perfiles = (data as PerfilConRol[] | null) ?? [];
  return perfiles
    .filter((p) => nombreRol(p.roles).toUpperCase() !== "SUPER")
    .map((p) => p.user_id);
}

async function rolDeUsuario(userId: string): Promise<string | null> {
  const session = await getUserDataAction();
  if (session?.id === userId) {
    return session.rol;
  }

  const { data } = await supabaseAdmin
    .from("info_perfil")
    .select("roles!inner(nombre)")
    .eq("user_id", userId)
    .maybeSingle();

    return nombreRol((data as PerfilConRol | null)?.roles ?? null) || null;
}

export async function enviarMensajeAction(input: EnviarMensajeInput): Promise<{
  mensaje: MensajeRow;
  push: ResultadoPush;
}> {
  const session = await getUserDataAction();
  if (!session || !esAdminOSuper(session.rol)) {
    throw new Error("No autorizado");
  }

  const mensajeTexto = sanitizeMensajeHtml(input.mensaje.trim());
  if (mensajeVacio(mensajeTexto)) {
    throw new Error("Escribe un mensaje para enviar");
  }

  if (
    input.publico_objetivo === "Usuarios Específicos" &&
    (!input.usuarios_especificos || input.usuarios_especificos.length === 0)
  ) {
    throw new Error("Selecciona al menos un usuario específico");
  }

  let usuariosEspecificos = input.usuarios_especificos ?? [];
  if (input.publico_objetivo === "Usuarios Específicos") {
    usuariosEspecificos = await filtrarSuperDeDestinatarios(
      usuariosEspecificos,
      session.rol,
    );
    if (usuariosEspecificos.length === 0) {
      throw new Error("No hay destinatarios válidos para enviar");
    }
  }

  const supabase = await createClient();
  const tituloHtml = input.titulo ? sanitizeMensajeHtml(input.titulo) : "";
  const titulo = mensajeVacio(tituloHtml) ? null : tituloHtml;
  const ruta = input.ruta?.trim() || "/";

  const { data, error } = await supabase
    .from("sis_mensajes")
    .insert({
      titulo,
      mensaje: mensajeTexto,
      publico_objetivo: input.publico_objetivo,
      usuarios_especificos: usuariosEspecificos,
      ruta,
      activo: true,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "No se pudo enviar el mensaje");
  }

  const mensaje = data as MensajeRow;
  let push: ResultadoPush = { enviadas: 0, fallidas: 0 };

  try {
    const userIds = await resolverUserIdsPorPublico(
      input.publico_objetivo,
      usuariosEspecificos,
    );
    push = await enviarNotificacionPush({
      titulo: stripHtml(titulo ?? "") || "Nueva difusión SOTE",
      mensaje: stripHtml(mensajeTexto),
      ruta,
      userIds,
      tag: mensaje.id,
    });
  } catch (err) {
    console.error("Error push:", err);
  }

  return { mensaje, push };
}

export async function obtenerMensajesUsuarioAction(
  userId: string,
): Promise<MensajeUsuario[]> {
  if (!userId) return [];

  const supabase = await createClient();
  const rolUsuario = await rolDeUsuario(userId);

  const { data: mensajes, error } = await supabase
    .from("sis_mensajes")
    .select("*")
    .eq("activo", true)
    .order("created_at", { ascending: false });

  if (error || !mensajes) {
    return [];
  }

  const { data: lecturas } = await supabase
    .from("sis_mensajes_lecturas")
    .select("mensaje_id, leido_en")
    .eq("user_id", userId);

  const lecturaMap = new Map(
    ((lecturas as { mensaje_id: string; leido_en: string }[] | null) ?? []).map(
      (l) => [l.mensaje_id, l.leido_en],
    ),
  );

  return (mensajes as MensajeRow[])
    .filter((m) => mensajeAplicaAlUsuario(m, userId, rolUsuario))
    .map((m) => ({
      ...m,
      usuarios_especificos: m.usuarios_especificos ?? [],
      leido: lecturaMap.has(m.id),
      leido_en: lecturaMap.get(m.id) ?? null,
    }));
}

export async function obtenerMensajePendienteAction(
  userId: string,
): Promise<MensajeUsuario | null> {
  const mensajes = await obtenerMensajesUsuarioAction(userId);
  return mensajes.find((m) => !m.leido) ?? null;
}

export async function contarMensajesPendientesAction(
  userId: string,
): Promise<number> {
  const mensajes = await obtenerMensajesUsuarioAction(userId);
  return mensajes.filter((m) => !m.leido).length;
}

export async function marcarLeidoAction(
  mensajeId: string,
  userId: string,
): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || user.id !== userId) {
    throw new Error("No autorizado");
  }

  const { error } = await supabase.from("sis_mensajes_lecturas").insert({
    mensaje_id: mensajeId,
    user_id: userId,
  });

  if (error && error.code !== "23505") {
    throw new Error(error.message);
  }
}

export async function obtenerHistorialMensajesAction(): Promise<
  MensajeHistorial[]
> {
  const session = await getUserDataAction();
  if (!session || !esAdminOSuper(session.rol)) {
    throw new Error("No autorizado");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sis_mensajes")
    .select("*, sis_mensajes_lecturas (user_id, leido_en)")
    .order("created_at", { ascending: false });

  if (error || !data) {
    throw new Error(error?.message || "No se pudo cargar el historial");
  }

  return (data as MensajeHistorial[]).map((m) => ({
    ...m,
    usuarios_especificos: m.usuarios_especificos ?? [],
    sis_mensajes_lecturas: m.sis_mensajes_lecturas ?? [],
  }));
}
