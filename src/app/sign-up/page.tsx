import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/lib/auth/actions";

export default function SignUpPage() {
  return (
    <main className="app-background px-4 py-8 text-slate-950">
      <section className="app-content mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-md flex-col justify-center">
        <div className="mb-8">
          <p className="ledger-label text-sm font-semibold">
            CatchLedger
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            Start logging proof.
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Create your captain account. Onboarding and vessel setup come next.
          </p>
        </div>
        <AuthForm action={signUp} buttonLabel="Create account" />
        <p className="mt-6 text-sm text-slate-600">
          Already have an account?{" "}
          <Link className="font-medium text-cyan-800" href="/sign-in">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
