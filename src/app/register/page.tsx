import { cookies } from "next/headers";
import { dataStore } from "@/lib/data-store";
import { RegistrationForm } from "@/features/registration/registration-form";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default async function RegisterPage() {
  await cookies();
  return (
    <RegistrationForm
      regions={dataStore.listRegions()}
      churches={dataStore.listChurches()}
      supabaseEnabled={Boolean(getSupabaseConfig())}
    />
  );
}
