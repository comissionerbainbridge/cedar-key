import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/lib/auth/actions";
import { getActiveBusinessContext } from "@/lib/services/business-service";
import { isOnboardingComplete } from "@/lib/services/onboarding-service";
import { createClient } from "@/lib/supabase/server";

export async function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect("/sign-in");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const complete = await isOnboardingComplete(supabase, user.id);

  if (!complete) {
    redirect("/onboarding");
  }

  const businessContext = await getActiveBusinessContext(supabase, user.id);

  return (
    <div className="app-background text-slate-950">
      <header className="app-content sticky top-0 !z-50 border-b border-[#f0b429]/60 bg-[#071827]/95 text-[#f8f3e8] shadow-[0_14px_32px_rgba(7,24,39,0.32)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <Link
              className="brand-wordmark text-2xl font-bold text-[#f0b429]"
              href="/dashboard"
            >
              CatchLedger
            </Link>
            {businessContext && (
              <p className="hidden text-xs font-semibold uppercase tracking-[0.08em] text-[#f8f3e8]/70 sm:block">
                {businessContext.business.name}
              </p>
            )}
          </div>
          <nav className="flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-[0.08em] text-[#f8f3e8]">
            <Link className="transition hover:text-[#f0b429]" href="/dashboard">
              Dashboard
            </Link>
            <Link className="transition hover:text-[#f0b429]" href="/feed">
              Feed
            </Link>
            {businessContext && (
              <>
                <Link className="transition hover:text-[#f0b429]" href="/trips">
                  Trips
                </Link>
                <Link className="transition hover:text-[#f0b429]" href="/content">
                  Content
                </Link>
                <Link className="transition hover:text-[#f0b429]" href="/customers">
                  Customers
                </Link>
                <Link className="transition hover:text-[#f0b429]" href="/crew">
                  Crew
                </Link>
                <Link className="transition hover:text-[#f0b429]" href="/calendar">
                  Bookings
                </Link>
              </>
            )}
            <Link className="transition hover:text-[#f0b429]" href="/regions">
              Regions
            </Link>
            <Link className="transition hover:text-[#f0b429]" href="/species">
              Species
            </Link>
            <div className="group relative">
              <Link
                className="inline-flex py-2 transition hover:text-[#f0b429]"
                href="/tackle-box"
              >
                Tackle Box
              </Link>
              <div className="invisible absolute left-0 top-full !z-50 w-60 rounded-md border border-[#c8922e]/60 bg-[#071827] p-2 normal-case tracking-normal text-[#f8f3e8] shadow-2xl transition-[visibility,transform] group-hover:visible group-focus-within:visible">
                <Link
                  className="block rounded px-3 py-2 hover:bg-[#0b1f33] hover:text-[#f0b429]"
                  href="/tackle-box/field-tested"
                >
                  Field Tested with Mike
                </Link>
                <div className="group/sailor relative">
                  <Link
                    className="block rounded px-3 py-2 hover:bg-[#0b1f33] hover:text-[#f0b429]"
                    href="/tackle-box/sailor-talk"
                  >
                    Sailor Talk
                  </Link>
                  <div className="invisible absolute left-full top-0 !z-[60] ml-2 w-52 rounded-md border border-[#c8922e]/60 bg-[#071827] p-2 shadow-2xl transition-[visibility,transform] group-hover/sailor:visible group-focus-within/sailor:visible">
                    <Link
                      className="block rounded px-3 py-2 hover:bg-[#0b1f33] hover:text-[#f0b429]"
                      href="/tackle-box/sailor-talk/regional-insights"
                    >
                      Regional insights
                    </Link>
                    <Link
                      className="block rounded px-3 py-2 hover:bg-[#0b1f33] hover:text-[#f0b429]"
                      href="/tackle-box/sailor-talk/fishing-reports"
                    >
                      Fishing reports
                    </Link>
                    <Link
                      className="block rounded px-3 py-2 hover:bg-[#0b1f33] hover:text-[#f0b429]"
                      href="/tackle-box/sailor-talk/articles"
                    >
                      Articles
                    </Link>
                  </div>
                </div>
                <Link
                  className="block rounded px-3 py-2 hover:bg-[#0b1f33] hover:text-[#f0b429]"
                  href="/tackle-box/tide-watcher"
                >
                  Tide Watcher Calendar
                </Link>
              </div>
            </div>
            <Link className="transition hover:text-[#f0b429]" href="/reminders">
              Reminders
            </Link>
            <Link className="transition hover:text-[#f0b429]" href="/settings">
              Settings
            </Link>
            {businessContext ? (
              <Link
                className="rounded-md border border-[#f0b429] bg-[#f0b429] px-3 py-2 font-extrabold text-black shadow-[0_8px_18px_rgba(240,180,41,0.18)] transition hover:bg-[#ffd66a] hover:text-black"
                href="/trips/new"
              >
                New trip
              </Link>
            ) : (
              <Link
                className="rounded-md border border-[#f0b429] bg-[#f0b429] px-3 py-2 font-extrabold text-black shadow-[0_8px_18px_rgba(240,180,41,0.18)] transition hover:bg-[#ffd66a] hover:text-black"
                href="/onboarding/business"
              >
                Create business
              </Link>
            )}
          </nav>
          <form action={signOut}>
            <button className="rounded-md border border-[#c8922e]/80 px-3 py-2 text-sm font-semibold text-[#f8f3e8] transition hover:border-[#f0b429] hover:text-[#f0b429]">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="app-content mx-auto w-full max-w-6xl px-4 py-6">
        {children}
      </main>
    </div>
  );
}
