import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { sendPasswordReset } from "@/lib/auth/actions";

export default function ForgotPasswordPage() {
  return (
    <main className="app-background px-4 py-8 text-slate-950">
      <section className="app-content mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-md flex-col justify-center">
        <div className="mb-8">
          <p className="ledger-label text-sm font-semibold">
            CatchLedger
          </p>
          <h1 className="mt-3 text-3xl font-semibold">Reset password.</h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Enter your email and Supabase will send password reset instructions.
          </p>
        </div>
        <AuthForm
          action={sendPasswordReset}
          buttonLabel="Send reset link"
          hidePassword
        />
        <Link className="mt-6 text-sm font-medium text-cyan-800" href="/sign-in">
          Back to sign in
        </Link>
      </section>
    </main>
  );
}
