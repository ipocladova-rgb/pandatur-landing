import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "@/lib/env";

/**
 * Клиент для публичного чтения (anon-ключ, без cookies).
 * Не зависит от запроса, поэтому годится внутри "use cache". RLS отдаёт только опубликованное.
 */
export function createPublicClient() {
  return createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
