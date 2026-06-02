import Link from "next/link";
import { cedarKeyCategories, cedarKeyCategoryLabels, type CedarKeyCategory } from "@/lib/cedar-key";

const baseTabs = cedarKeyCategories.map((category) => ({
  href: `/cedar-key/${category}`,
  category,
  label: cedarKeyCategoryLabels[category],
}));

export function CedarKeyCategoryTabs({ active }: Readonly<{ active: CedarKeyCategory | "home" | "business" }>) {
  return (
    <nav className="flex flex-wrap gap-2">
      <Link
        className={`rounded-full px-4 py-2 text-sm font-bold transition ${
          active === "home"
            ? "bg-[#071827] text-[#f8f3e8]"
            : "bg-[#f8f3e8] text-[#18202a] hover:bg-[#efe2c6]"
        }`}
        href="/cedar-key"
      >
        Overview
      </Link>
      {baseTabs.map((tab) => {
        const isActive = active === tab.category;
        return (
          <Link
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              isActive
                ? "bg-[#071827] text-[#f8f3e8]"
                : "bg-[#f8f3e8] text-[#18202a] hover:bg-[#efe2c6]"
            }`}
            href={tab.href}
            key={tab.category}
          >
            {tab.label}
          </Link>
        );
      })}
      <Link
        className={`rounded-full px-4 py-2 text-sm font-bold transition ${
          active === "business"
            ? "bg-[#071827] text-[#f8f3e8]"
            : "bg-[#f8f3e8] text-[#18202a] hover:bg-[#efe2c6]"
        }`}
        href="/cedar-key/for-businesses"
      >
        For businesses
      </Link>
    </nav>
  );
}
