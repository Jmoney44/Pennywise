import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { FinanceProvider } from "@/lib/finance-store";
import { createClient } from "@/lib/supabase/server";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<main className="workspace-message">Checking your account…</main>}>
      <ProtectedWorkspace>{children}</ProtectedWorkspace>
    </Suspense>
  );
}

async function ProtectedWorkspace({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error) {
    throw new Error(`Could not verify your account: ${error.message}`);
  }

  const userId = data?.claims?.sub;
  if (typeof userId !== "string") {
    redirect("/login");
  }

  return (
    <FinanceProvider key={userId} userId={userId}>
      <AppShell>{children}</AppShell>
    </FinanceProvider>
  );
}
