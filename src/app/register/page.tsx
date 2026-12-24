import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Daftar",
};

interface RegisterPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;

  return (
    <AuthForm
      mode="register"
      nextPath={params.next}
      initialError={params.error ?? null}
      supabaseConfigured={isSupabaseConfigured()}
    />
  );
}

