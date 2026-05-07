import { FloridaRegionDiscovery } from "@/components/discovery/florida-region-discovery";
import { getRegionDiscoveryData } from "@/lib/services/discovery-service";
import { createClient } from "@/lib/supabase/server";

export default async function RegionsPage({
  searchParams,
}: Readonly<{
  searchParams?: Promise<{ species?: string }>;
}>) {
  const params = await searchParams;
  const supabase = await createClient();
  const discoveryData = await getRegionDiscoveryData(supabase);

  return (
    <main className="app-background min-h-screen text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <FloridaRegionDiscovery
          data={discoveryData}
          initialSpeciesSlug={params?.species}
        />
      </div>
    </main>
  );
}
