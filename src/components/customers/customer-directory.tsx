"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CustomerSummary } from "@/lib/services/customer-service";

type CustomerDirectoryProps = {
  customers: CustomerSummary[];
};

type SortMode = "alphabetical" | "recent" | "recurring";
type ViewMode = "cards" | "list";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function formatDate(date: string | null) {
  if (!date) {
    return "No trips yet";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function matchesLetter(customer: CustomerSummary, letter: string) {
  const parts = customer.display_name.trim().split(/\s+/);
  const first = parts[0]?.[0]?.toUpperCase();
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : null;

  return first === letter || last === letter;
}

function sortCustomers(customers: CustomerSummary[], sortMode: SortMode) {
  return [...customers].sort((a, b) => {
    if (sortMode === "recent") {
      const aDate = a.lastTripDate ? new Date(a.lastTripDate).getTime() : 0;
      const bDate = b.lastTripDate ? new Date(b.lastTripDate).getTime() : 0;
      return bDate - aDate || a.display_name.localeCompare(b.display_name);
    }

    if (sortMode === "recurring") {
      return b.tripCount - a.tripCount || a.display_name.localeCompare(b.display_name);
    }

    return a.display_name.localeCompare(b.display_name);
  });
}

export function CustomerDirectory({ customers }: CustomerDirectoryProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [sortMode, setSortMode] = useState<SortMode>("alphabetical");
  const [letter, setLetter] = useState<string>("all");

  const visibleCustomers = useMemo(() => {
    const filtered =
      letter === "all"
        ? customers
        : customers.filter((customer) => matchesLetter(customer, letter));

    return sortCustomers(filtered, sortMode);
  }, [customers, letter, sortMode]);

  return (
    <section className="space-y-4">
      <div className="ledger-card rounded-lg p-4">
        <div className="grid gap-3 xl:grid-cols-[auto_1fr] xl:items-start">
          <div className="flex flex-wrap gap-2">
            <button
              className={`h-10 rounded-md px-4 text-sm font-semibold ${
                viewMode === "cards" ? "btn-primary-ledger" : "btn-secondary-ledger"
              }`}
              onClick={() => setViewMode("cards")}
              type="button"
            >
              Cards
            </button>
            <button
              className={`h-10 rounded-md px-4 text-sm font-semibold ${
                viewMode === "list" ? "btn-primary-ledger" : "btn-secondary-ledger"
              }`}
              onClick={() => setViewMode("list")}
              type="button"
            >
              List / detail
            </button>
            <select
              className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold"
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              value={sortMode}
            >
              <option value="alphabetical">Alphabetical</option>
              <option value="recent">Most recent trip</option>
              <option value="recurring">Highest recurring</option>
            </select>
          </div>

          <div className="flex min-w-0 flex-wrap justify-start gap-1">
            <button
              className={`h-8 rounded px-2 text-xs font-bold ${
                letter === "all" ? "bg-[#071827] text-[#f0b429]" : "bg-white/50 text-slate-700"
              }`}
              onClick={() => setLetter("all")}
              type="button"
            >
              All
            </button>
            {alphabet.map((value) => (
              <button
                className={`h-8 min-w-8 rounded px-2 text-xs font-bold ${
                  letter === value
                    ? "bg-[#071827] text-[#f0b429]"
                    : "bg-white/50 text-slate-700"
                }`}
                key={value}
                onClick={() => setLetter(value)}
                type="button"
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Showing {visibleCustomers.length} of {customers.length} customers.
        </p>
      </div>

      {visibleCustomers.length === 0 ? (
        <div className="ledger-card rounded-lg border-dashed p-6 text-center">
          <h2 className="text-xl font-semibold">No customers match that letter.</h2>
          <p className="mt-2 text-sm text-slate-600">
            Choose another letter or return to All.
          </p>
        </div>
      ) : viewMode === "cards" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleCustomers.map((customer) => (
            <CustomerCard customer={customer} key={customer.id} />
          ))}
        </div>
      ) : (
        <div className="ledger-card overflow-hidden rounded-lg">
          <div className="grid grid-cols-[0.68fr_0.68fr_1.55fr_0.5fr_0.9fr] gap-3 border-b border-slate-200 px-4 py-3 text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
            <span>First name</span>
            <span>Last name</span>
            <span>Email</span>
            <span>Trips</span>
            <span>Last trip</span>
          </div>
          <div className="divide-y divide-slate-200">
            {visibleCustomers.map((customer) => (
              <Link
                className="grid grid-cols-[0.68fr_0.68fr_1.55fr_0.5fr_0.9fr] gap-3 px-4 py-3 text-sm transition hover:bg-white/45"
                href={`/customers/${customer.id}`}
                key={customer.id}
              >
                <span className="font-semibold text-slate-950">
                  {customer.display_name.trim().split(/\s+/)[0] || customer.display_name}
                </span>
                <span className="font-semibold text-slate-950">
                  {customer.display_name.trim().split(/\s+/).slice(1).join(" ") || "-"}
                </span>
                <span className="truncate text-slate-600">
                  {customer.email || "No email"}
                </span>
                <span className="font-semibold text-cyan-800">
                  {customer.tripCount}
                </span>
                <span className="text-slate-700">
                  {formatDate(customer.lastTripDate)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function CustomerCard({ customer }: { customer: CustomerSummary }) {
  return (
    <Link
      className="ledger-card rounded-lg p-4 transition hover:border-cyan-700"
      href={`/customers/${customer.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{customer.display_name}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {customer.email || customer.phone || "No contact added"}
          </p>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
          {customer.tripCount} trip{customer.tripCount === 1 ? "" : "s"}
        </span>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-700">
        Last trip: {formatDate(customer.lastTripDate)}
      </p>
      {customer.notes && (
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
          {customer.notes}
        </p>
      )}
    </Link>
  );
}
