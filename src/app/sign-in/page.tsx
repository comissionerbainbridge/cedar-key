import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { signIn } from "@/lib/auth/actions";

export default function SignInPage() {
  return (
    <main className="app-background px-4 py-8 text-slate-950">
      <section className="app-content mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-md flex-col justify-center">
        <div className="ledger-card rounded-lg p-4">
          <p className="ledger-label text-sm font-semibold">
            CatchLedger
          </p>
          <h1 className="mt-3 text-3xl font-semibold">Welcome back.</h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Sign in to turn fresh trip proof into useful content and follow-up.
          </p>
          <div className="mt-5">
            <AuthForm action={signIn} bare buttonLabel="Sign in">
              <div className="flex flex-col gap-3">
                <Link
                  className="font-medium text-cyan-800"
                  href="/forgot-password"
                >
                  Forgot your password?
                </Link>
                <p>
                  New to CatchLedger?{" "}
                  <Link className="font-medium text-cyan-800" href="/sign-up">
                    Create an account
                  </Link>
                </p>
              </div>
            </AuthForm>
          </div>
        </div>
      </section>
    </main>
  );
}
