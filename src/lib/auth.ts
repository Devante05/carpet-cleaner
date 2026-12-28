import "server-only";

import { cache } from "react";
import { OWNER_EMAIL } from "./owner";
import { createSupabaseServerClient } from "./supabase/server";

export type OwnerSession = { userId: string; email: string };

/**
 * Returns the signed-in owner, or null. Deduplicated per request so the page
 * and its server actions do not call Supabase Auth repeatedly.
 */
export const getOwnerSession = cache(async (): Promise<OwnerSession | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (error || !data.user || !email || email !== OWNER_EMAIL) return null;

  return { userId: data.user.id, email };
});
