import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/lib/auth/actions";

export default function SignUpPage() {
  return (
    <main className="app-background px-4 py-8 text-slate-950">
      <section className="app-content mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-md flex-col justify-center py-8">
        <div className="ledger-card mb-5 rounded-lg p-5">
          <p className="ledger-label text-sm font-semibold">
            CatchLedger
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            Create your free CatchLedger account.
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Every account starts as an Angler profile. You can follow regions,
            save trip memories, and upgrade to a charter business when you are
            ready.
          </p>
        </div>
        <AuthForm action={signUp} buttonLabel="Create free account" showUsername>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Already have an account?{" "}
              <Link className="font-medium text-cyan-800" href="/sign-in">
                Sign in
              </Link>
            </span>
            <Link className="font-medium text-cyan-800" href="/">
              Cancel and return home
            </Link>
          </div>
        </AuthForm>
      </section>
    </main>
  );
}
