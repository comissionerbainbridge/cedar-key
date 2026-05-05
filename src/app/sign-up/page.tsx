import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/lib/auth/actions";

const accountPaths = [
  {
    title: "Public account",
    body: "Follow regions, discover captains, and save future trip memories.",
  },
  {
    title: "Charter business",
    body: "Create the free account first, then set up your business, vessel, booking page, and ledger.",
  },
  {
    title: "Crew invite",
    body: "First mates join with a captain's invitation and help document trips under that business.",
  },
];

export default function SignUpPage() {
  return (
    <main className="app-background px-4 py-8 text-slate-950">
      <section className="app-content mx-auto grid min-h-[calc(100dvh-4rem)] w-full max-w-5xl gap-8 py-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
        <div className="mb-8">
          <p className="ledger-label text-sm font-semibold">
            CatchLedger
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            Create your free CatchLedger account.
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600">
            Start with one public identity. From there you can set up a charter
            business, accept a crew invite, or follow regions and captains as a
            customer.
          </p>
          <div className="mt-5 grid gap-3">
            {accountPaths.map((path) => (
              <div
                className="rounded-lg border border-[#cdbf9f] bg-[#f8f3e8]/85 p-4"
                key={path.title}
              >
                <h2 className="font-semibold text-slate-950">{path.title}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {path.body}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <AuthForm action={signUp} buttonLabel="Create free account" />
          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-slate-600">
            <p>
              Already have an account?{" "}
              <Link className="font-medium text-cyan-800" href="/sign-in">
                Sign in
              </Link>
            </p>
            <Link className="font-medium text-cyan-800" href="/">
              Cancel and return home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
