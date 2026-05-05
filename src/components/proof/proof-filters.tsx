import type { Vessel } from "@/lib/services/vessel-service";

type ProofFiltersProps = {
  searchParams: {
    dateFrom?: string;
    dateTo?: string;
    generated?: string;
    hero?: string;
    posted?: string;
    species?: string;
    tripType?: string;
    vessel?: string;
  };
  vessels: Vessel[];
};

const inputClass =
  "h-11 rounded-md border border-slate-300 px-3 text-base outline-none focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100";

export function ProofFilters({ searchParams, vessels }: ProofFiltersProps) {
  return (
    <form className="grid gap-3 ledger-card rounded-lg p-4 lg:grid-cols-4">
      <input
        className={inputClass}
        defaultValue={searchParams.species ?? ""}
        name="species"
        placeholder="Species"
        type="search"
      />
      <input
        className={inputClass}
        defaultValue={searchParams.tripType ?? ""}
        name="tripType"
        placeholder="Trip type"
        type="search"
      />
      <select
        className={inputClass}
        defaultValue={searchParams.vessel ?? ""}
        name="vessel"
      >
        <option value="">All vessels</option>
        {vessels.map((vessel) => (
          <option key={vessel.id} value={vessel.id}>
            {vessel.name}
          </option>
        ))}
      </select>
      <select
        className={inputClass}
        defaultValue={searchParams.posted ?? "all"}
        name="posted"
      >
        <option value="all">Posted and unposted</option>
        <option value="posted">Posted</option>
        <option value="unposted">Unposted</option>
      </select>
      <input
        className={inputClass}
        defaultValue={searchParams.dateFrom ?? ""}
        name="dateFrom"
        type="date"
      />
      <input
        className={inputClass}
        defaultValue={searchParams.dateTo ?? ""}
        name="dateTo"
        type="date"
      />
      <select
        className={inputClass}
        defaultValue={searchParams.hero ?? "all"}
        name="hero"
      >
        <option value="all">Crew photo: any</option>
        <option value="yes">Has crew photo</option>
        <option value="no">No crew photo</option>
      </select>
      <select
        className={inputClass}
        defaultValue={searchParams.generated ?? "all"}
        name="generated"
      >
        <option value="all">Drafts: any</option>
        <option value="yes">Has drafts</option>
        <option value="no">No drafts</option>
      </select>
      <button className="btn-primary-ledger h-11 rounded-md px-4 font-semibold lg:col-span-1">
        Filter trips
      </button>
    </form>
  );
}
