"use server";

import { createClient } from "@/utils/supabase/server";

type GuardarSubscripcionInput = {
  endpoint: string;
  p256dh: string;
  auth: string;
  user_agent?: string;
};

export async function guardarSubscripcionAction(
  input: GuardarSubscripcionInput,
): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("No autenticado");
  }

  const { error } = await supabase.from("sis_push_subscriptions").upsert(
    {
      user_id: user.id,
      endpoint: input.endpoint,
      p256dh: input.p256dh,
      auth: input.auth,
      user_agent: input.user_agent ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" },
  );

  if (error) {
    throw new Error(error.message);
  }
}

export async function eliminarSubscripcionAction(endpoint: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("No autenticado");
  }

  const { error } = await supabase
    .from("sis_push_subscriptions")
    .delete()
    .eq("endpoint", endpoint)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }
}
