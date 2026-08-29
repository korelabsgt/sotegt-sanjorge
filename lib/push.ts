import webpush from "web-push";
import supabaseAdmin from "@/utils/supabase/admin";

const subject = process.env.VAPID_SUBJECT;
const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;

if (subject && publicKey && privateKey) {
  webpush.setVapidDetails(subject, publicKey, privateKey);
}

export type ResultadoPush = {
  enviadas: number;
  fallidas: number;
};

type EnviarPushInput = {
  titulo: string;
  mensaje: string;
  ruta: string;
  userIds?: string[];
  tag: string;
};

type PushSubRow = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export async function enviarNotificacionPush(
  input: EnviarPushInput,
): Promise<ResultadoPush> {
  if (!subject || !publicKey || !privateKey) {
    console.warn("VAPID keys missing");
    return { enviadas: 0, fallidas: 0 };
  }

  if (input.userIds && input.userIds.length === 0) {
    return { enviadas: 0, fallidas: 0 };
  }

  let query = supabaseAdmin
    .from("sis_push_subscriptions")
    .select("endpoint, p256dh, auth");

  if (input.userIds) {
    query = query.in("user_id", input.userIds);
  }

  const { data, error } = await query;
  if (error || !data) {
    return { enviadas: 0, fallidas: 0 };
  }

  const subs = data as PushSubRow[];
  const payload = JSON.stringify({
    titulo: input.titulo,
    mensaje: input.mensaje.slice(0, 160),
    ruta: input.ruta,
    tag: input.tag,
  });

  let enviadas = 0;
  let fallidas = 0;

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payload,
        );
        enviadas += 1;
      } catch (err: unknown) {
        fallidas += 1;
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await supabaseAdmin
            .from("sis_push_subscriptions")
            .delete()
            .eq("endpoint", sub.endpoint);
        }
      }
    }),
  );

  return { enviadas, fallidas };
}
