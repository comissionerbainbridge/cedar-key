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
    <FloridaRegionDiscovery
      data={discoveryData}
      initialSpeciesSlug={params?.species}
    />
  );
}
