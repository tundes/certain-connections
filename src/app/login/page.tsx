import { LoginForm } from "@/features/auth/login-form";
import { demoAccountsEnabled } from "@/lib/demo-auth";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <LoginForm
      demoEnabled={demoAccountsEnabled}
      supabaseEnabled={Boolean(getSupabaseConfig())}
      initialMessage={
        error === "confirmation"
          ? "Email confirmation could not be completed. Request a new link or try signing in."
          : ""
      }
    />
  );
}
