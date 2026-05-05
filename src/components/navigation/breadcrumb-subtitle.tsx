import Link from "next/link";

type BreadcrumbSubtitleProps = {
  items: Array<{
    href?: string;
    label: string;
  }>;
};

export function BreadcrumbSubtitle({ items }: BreadcrumbSubtitleProps) {
  return (
    <p className="ledger-label text-sm font-semibold">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          {index > 0 && <span className="mx-2 text-slate-400">/</span>}
          {item.href ? (
            <Link className="hover:text-cyan-900" href={item.href}>
              {item.label}
            </Link>
          ) : (
            <span>{item.label}</span>
          )}
        </span>
      ))}
    </p>
  );
}
