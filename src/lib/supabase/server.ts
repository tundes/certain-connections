import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { requireSupabaseConfig } from "@/lib/supabase/config";

export async function createClient() {
  const { url, publishableKey } = requireSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch (error) {
          if (
            error instanceof Error &&
            error.message.startsWith("Cookies can only be modified in a Server Action or Route Handler.")
          ) {
            console.warn("Supabase cookies could not be written during Server Component rendering; session refresh is handled by the proxy.");
            return;
          }
          throw error;
        }
      },
    },
  });
}
