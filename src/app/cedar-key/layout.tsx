import Link from "next/link";

export default function CedarKeyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="app-background text-[#18202a]">
      <div className="app-content min-h-screen">
        <header className="border-b border-[#c8922e]/45 bg-[#071827]/95 text-[#f8f3e8] backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
            <div>
              <Link className="brand-wordmark text-2xl font-bold text-[#f0b429]" href="/cedar-key">
                Cedar Key Guide
              </Link>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#f8f3e8]/75">
                Public visitor guide and business template
              </p>
            </div>
            <nav className="flex flex-wrap items-center gap-2 text-sm font-bold">
              <Link className="rounded-full border border-[#c8922e]/70 px-4 py-2 transition hover:border-[#f0b429] hover:text-[#f0b429]" href="/cedar-key/stay">
                Stay
              </Link>
              <Link className="rounded-full border border-[#c8922e]/70 px-4 py-2 transition hover:border-[#f0b429] hover:text-[#f0b429]" href="/cedar-key/eat">
                Eat
              </Link>
              <Link className="rounded-full border border-[#c8922e]/70 px-4 py-2 transition hover:border-[#f0b429] hover:text-[#f0b429]" href="/cedar-key/do">
                Do
              </Link>
              <Link className="rounded-full border border-[#f0b429] bg-[#f0b429] px-4 py-2 font-black text-[#071827] transition hover:bg-[#ffd66a]" href="/cedar-key/for-businesses">
                For businesses
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-8 text-sm text-[#4f4637]">
          Cedar Key is rendered as a standalone public guide, separate from the authenticated CatchLedger app shell.
        </footer>
      </div>
    </div>
  );
}
