import { createClient } from "@supabase/supabase-js";

export function getSupabase(login = false, token?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Variabel NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi!",
    );
  }

  return createClient(url, key, {
    auth: {
      persistSession: login,
      autoRefreshToken: login,
      detectSessionInUrl: login,
    },
    global: { headers: token ? { Authorization: `Bearer ${token}` } : {} },
  });
}
let customer: ReturnType<typeof getSupabase> | undefined;
export function account() {
  return (customer ??= getSupabase(true));
}
