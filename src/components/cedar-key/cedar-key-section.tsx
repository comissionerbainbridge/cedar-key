import type { ReactNode } from "react";

export function CedarKeySection({
  eyebrow,
  title,
  description,
  action,
  children,
  className = "",
}: Readonly<{
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
}>) {
  return (
    <section className={`ledger-card rounded-lg p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {eyebrow ? <p className="ledger-label text-sm font-bold">{eyebrow}</p> : null}
          <h2 className="mt-2 text-3xl font-bold leading-tight text-[#18202a] sm:text-4xl">{title}</h2>
          {description ? <p className="mt-3 max-w-3xl text-base leading-7 text-[#4f4637]">{description}</p> : null}
        </div>
        {action ? <div className="flex-shrink-0">{action}</div> : null}
      </div>
      {children ? <div className="mt-6">{children}</div> : null}
    </section>
  );
}
