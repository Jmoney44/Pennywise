import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="auth-loading">Loading sign-up…</div>}>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
