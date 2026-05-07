insert into public.regions (
  name,
  slug,
  parent_region_id,
  region_type,
  description,
  state,
  latitude,
  longitude,
  display_order
)
values
  ('Florida', 'florida', null, 'state', 'Florida charter fishing regions organized for Angler discovery.', 'FL', 27.6648, -81.5158, 10),
  ('Panhandle', 'panhandle', null, 'region', 'Northwest Florida bays, beaches, passes, and nearshore Gulf water from Pensacola through Apalachicola.', 'FL', 30.4213, -86.617, 20),
  ('Big Bend / Nature Coast', 'big-bend-nature-coast', null, 'region', 'Old Florida grass flats, islands, river mouths, scallop grounds, and inshore charter water from Apalachee Bay through the Nature Coast.', 'FL', 29.2, -83.0, 30),
  ('Tampa Bay / West Central', 'tampa-bay-west-central', null, 'region', 'Tampa Bay, St. Petersburg, Clearwater, and nearby Gulf passes for family, inshore, and seasonal tarpon trips.', 'FL', 27.84, -82.65, 40),
  ('Sarasota / Charlotte Harbor', 'sarasota-charlotte-harbor', null, 'region', 'Sarasota Bay, Venice, Boca Grande, and Charlotte Harbor inshore and nearshore charter waters.', 'FL', 26.96, -82.25, 50),
  ('Southwest / Everglades', 'southwest-everglades', null, 'region', 'Naples, Marco Island, Ten Thousand Islands, and Everglades backcountry fishing.', 'FL', 25.92, -81.45, 60),
  ('Florida Keys', 'florida-keys', null, 'region', 'Keys flats, backcountry, reef, wreck, and offshore charter waters from Key Largo to Key West.', 'FL', 24.7422, -81.3826, 70),
  ('Northeast / First Coast', 'northeast-first-coast', null, 'region', 'Jacksonville, Amelia Island, St. Augustine, and Northeast Florida inshore, inlet, and nearshore trips.', 'FL', 30.15, -81.45, 80),
  ('Space Coast / Central East', 'space-coast-central-east', null, 'region', 'Daytona, Mosquito Lagoon, Cape Canaveral, Cocoa Beach, and Sebastian-area Atlantic water.', 'FL', 28.42, -80.64, 90),
  ('Southeast / Gold Coast', 'southeast-gold-coast', null, 'region', 'Palm Beach, Fort Lauderdale, Miami, Biscayne Bay, and Southeast Florida offshore and bay fishing.', 'FL', 26.12, -80.18, 100),
  ('Pensacola', 'pensacola', null, 'port', 'Pensacola Bay, beaches, passes, and nearshore Panhandle waters.', 'FL', 30.4213, -87.2169, 210),
  ('Destin', 'destin', null, 'port', 'Destin harbor, Choctawhatchee Bay, and nearshore Gulf waters.', 'FL', 30.3935, -86.4958, 220),
  ('Panama City', 'panama-city', null, 'port', 'Panama City, St. Andrews Bay, and nearby Gulf waters.', 'FL', 30.1588, -85.6602, 230),
  ('Apalachicola', 'apalachicola', null, 'port', 'Apalachicola Bay, barrier islands, and Forgotten Coast waters.', 'FL', 29.7258, -84.9832, 240),
  ('Cedar Key', 'cedar-key', null, 'port', 'Cedar Key charter waters, islands, oyster bars, and nearby Big Bend flats.', 'FL', 29.1386, -83.0351, 310),
  ('Steinhatchee', 'steinhatchee', null, 'port', 'Steinhatchee River, grass flats, and seasonal scallop grounds.', 'FL', 29.6719, -83.3876, 320),
  ('Crystal River', 'crystal-river', null, 'local_area', 'Crystal River, Ozello, and surrounding Nature Coast inshore waters.', 'FL', 28.9025, -82.5926, 330),
  ('Homosassa', 'homosassa', null, 'local_area', 'Homosassa River and surrounding Nature Coast flats and creeks.', 'FL', 28.7814, -82.6151, 340),
  ('Tampa / St. Petersburg', 'tampa-st-petersburg', null, 'local_area', 'Tampa Bay, St. Petersburg, and lower bay charter areas.', 'FL', 27.7634, -82.5437, 410),
  ('Clearwater', 'clearwater', null, 'port', 'Clearwater, Dunedin, Anclote, and nearby Gulf inshore and nearshore waters.', 'FL', 27.9659, -82.8001, 420),
  ('Sarasota', 'sarasota', null, 'port', 'Sarasota Bay, barrier islands, passes, and nearshore Gulf water.', 'FL', 27.3364, -82.5307, 510),
  ('Venice', 'venice', null, 'port', 'Venice, Nokomis, jetties, beaches, and nearby Gulf waters.', 'FL', 27.0998, -82.4543, 520),
  ('Charlotte Harbor', 'charlotte-harbor', null, 'local_area', 'Charlotte Harbor, Boca Grande, Pine Island Sound, and tarpon water.', 'FL', 26.9584, -82.0665, 530),
  ('Naples', 'naples', null, 'port', 'Naples beaches, bays, passes, and nearshore Gulf water.', 'FL', 26.142, -81.7948, 610),
  ('Marco Island', 'marco-island', null, 'port', 'Marco Island, mangrove islands, and Ten Thousand Islands access.', 'FL', 25.9397, -81.7075, 620),
  ('Everglades City', 'everglades-city', null, 'port', 'Everglades City and backcountry access into the Ten Thousand Islands.', 'FL', 25.8587, -81.3851, 630),
  ('Key Largo', 'key-largo', null, 'port', 'Upper Keys reef, flats, and backcountry access.', 'FL', 25.0865, -80.4473, 710),
  ('Islamorada', 'islamorada', null, 'port', 'Islamorada flats, backcountry, reef, and offshore charter waters.', 'FL', 24.9243, -80.6278, 720),
  ('Marathon', 'marathon', null, 'port', 'Middle Keys reef, bridge, flats, and offshore water.', 'FL', 24.7138, -81.0904, 730),
  ('Key West', 'key-west', null, 'port', 'Key West flats, reef, wreck, backcountry, and offshore charter water.', 'FL', 24.5551, -81.78, 740),
  ('Jacksonville', 'jacksonville', null, 'port', 'Jacksonville, St. Johns River, inlet, and nearshore First Coast waters.', 'FL', 30.3322, -81.6557, 810),
  ('St. Augustine', 'st-augustine', null, 'port', 'St. Augustine inlet, Matanzas, beaches, and nearshore Atlantic water.', 'FL', 29.9012, -81.3124, 820),
  ('Amelia Island', 'amelia-island', null, 'local_area', 'Amelia Island, Fernandina, inlets, creeks, and nearshore water.', 'FL', 30.6697, -81.4626, 830),
  ('Daytona Beach', 'daytona-beach', null, 'port', 'Daytona Beach, Ponce Inlet, and Halifax River fishing.', 'FL', 29.2108, -81.0228, 910),
  ('Cocoa Beach', 'cocoa-beach', null, 'port', 'Cocoa Beach, Cape Canaveral, Banana River, and nearshore Atlantic water.', 'FL', 28.3200, -80.6076, 920),
  ('Sebastian Inlet', 'sebastian-inlet', null, 'local_area', 'Sebastian Inlet, Indian River Lagoon, and nearby Atlantic water.', 'FL', 27.8606, -80.4489, 930),
  ('Palm Beach', 'palm-beach', null, 'port', 'Palm Beach inlet, beaches, reefs, and Gulf Stream-adjacent offshore water.', 'FL', 26.7056, -80.0364, 1010),
  ('Fort Lauderdale', 'fort-lauderdale', null, 'port', 'Fort Lauderdale reefs, wrecks, canals, inlet, and offshore water.', 'FL', 26.1224, -80.1373, 1020),
  ('Miami / Biscayne Bay', 'miami-biscayne-bay', null, 'local_area', 'Miami, Biscayne Bay, reefs, flats, and offshore Southeast Florida water.', 'FL', 25.7617, -80.1918, 1030)
on conflict (slug) do update set
  name = excluded.name,
  region_type = excluded.region_type,
  description = excluded.description,
  state = excluded.state,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  active = true,
  display_order = excluded.display_order,
  updated_at = now();

update public.regions child
set parent_region_id = parent.id,
    updated_at = now()
from (
  values
    ('panhandle', 'florida'),
    ('big-bend-nature-coast', 'florida'),
    ('tampa-bay-west-central', 'florida'),
    ('sarasota-charlotte-harbor', 'florida'),
    ('southwest-everglades', 'florida'),
    ('florida-keys', 'florida'),
    ('northeast-first-coast', 'florida'),
    ('space-coast-central-east', 'florida'),
    ('southeast-gold-coast', 'florida'),
    ('florida-gulf-coast', 'florida'),
    ('big-bend', 'big-bend-nature-coast'),
    ('pensacola', 'panhandle'),
    ('destin', 'panhandle'),
    ('panama-city', 'panhandle'),
    ('apalachicola', 'panhandle'),
    ('cedar-key', 'big-bend-nature-coast'),
    ('steinhatchee', 'big-bend-nature-coast'),
    ('crystal-river', 'big-bend-nature-coast'),
    ('homosassa', 'big-bend-nature-coast'),
    ('tampa-bay', 'tampa-bay-west-central'),
    ('tampa-st-petersburg', 'tampa-bay-west-central'),
    ('clearwater', 'tampa-bay-west-central'),
    ('sarasota', 'sarasota-charlotte-harbor'),
    ('venice', 'sarasota-charlotte-harbor'),
    ('charlotte-harbor', 'sarasota-charlotte-harbor'),
    ('naples', 'southwest-everglades'),
    ('marco-island', 'southwest-everglades'),
    ('everglades-city', 'southwest-everglades'),
    ('key-largo', 'florida-keys'),
    ('islamorada', 'florida-keys'),
    ('marathon', 'florida-keys'),
    ('key-west', 'florida-keys'),
    ('jacksonville', 'northeast-first-coast'),
    ('st-augustine', 'northeast-first-coast'),
    ('amelia-island', 'northeast-first-coast'),
    ('daytona-beach', 'space-coast-central-east'),
    ('cocoa-beach', 'space-coast-central-east'),
    ('sebastian-inlet', 'space-coast-central-east'),
    ('palm-beach', 'southeast-gold-coast'),
    ('fort-lauderdale', 'southeast-gold-coast'),
    ('miami-biscayne-bay', 'southeast-gold-coast')
) as hierarchy(child_slug, parent_slug)
join public.regions parent
  on parent.slug = hierarchy.parent_slug
where child.slug = hierarchy.child_slug;

insert into public.species (
  common_name,
  slug,
  scientific_name,
  category,
  description
)
values
  ('Permit', 'permit', 'Trachinotus falcatus', 'fish', 'Prized flats species in South Florida and the Keys.'),
  ('Bonefish', 'bonefish', 'Albula vulpes', 'fish', 'Iconic shallow-water flats species.'),
  ('Sailfish', 'sailfish', 'Istiophorus platypterus', 'fish', 'Premier Southeast Florida offshore sportfish.'),
  ('King Mackerel', 'king-mackerel', 'Scomberomorus cavalla', 'fish', 'Nearshore and offshore pelagic target.'),
  ('Mahi Mahi', 'mahi-mahi', 'Coryphaena hippurus', 'fish', 'Colorful offshore pelagic target.'),
  ('Red Snapper', 'red-snapper', 'Lutjanus campechanus', 'fish', 'Prized Gulf reef fish.'),
  ('Tripletail', 'tripletail', 'Lobotes surinamensis', 'fish', 'Structure-oriented sight-fishing target.'),
  ('Pompano', 'pompano', 'Trachinotus carolinus', 'fish', 'Popular beach, pass, and inshore target.')
on conflict (slug) do update set
  common_name = excluded.common_name,
  scientific_name = excluded.scientific_name,
  category = excluded.category,
  description = excluded.description,
  active = true,
  updated_at = now();

insert into public.region_species (region_id, species_id, display_order, seasonal_notes)
select regions.id, species.id, species_seed.display_order, species_seed.seasonal_notes
from public.regions
join (
  values
    ('panhandle', 'redfish', 10, 'Common bay, pass, and beach target.'),
    ('panhandle', 'speckled-trout', 20, 'Common bay and grass-flat target.'),
    ('panhandle', 'red-snapper', 30, 'Prized Gulf reef fish.'),
    ('panhandle', 'king-mackerel', 40, 'Seasonal nearshore pelagic.'),
    ('big-bend-nature-coast', 'redfish', 10, 'Signature grass-flat and island target.'),
    ('big-bend-nature-coast', 'speckled-trout', 20, 'Core flats target.'),
    ('big-bend-nature-coast', 'scallop', 30, 'Seasonal family draw.'),
    ('big-bend-nature-coast', 'tripletail', 40, 'Prized structure and marker target.'),
    ('tampa-bay-west-central', 'snook', 10, 'Signature mangrove and bay target.'),
    ('tampa-bay-west-central', 'redfish', 20, 'Common flats and bay target.'),
    ('tampa-bay-west-central', 'tarpon', 30, 'Seasonal trophy draw.'),
    ('tampa-bay-west-central', 'speckled-trout', 40, 'Common grass-flat target.'),
    ('sarasota-charlotte-harbor', 'snook', 10, 'Common pass, beach, and mangrove target.'),
    ('sarasota-charlotte-harbor', 'tarpon', 20, 'Seasonal Boca Grande and harbor draw.'),
    ('sarasota-charlotte-harbor', 'redfish', 30, 'Common inshore target.'),
    ('sarasota-charlotte-harbor', 'pompano', 40, 'Popular pass and beach target.'),
    ('southwest-everglades', 'snook', 10, 'Signature backcountry target.'),
    ('southwest-everglades', 'redfish', 20, 'Common backcountry target.'),
    ('southwest-everglades', 'permit', 30, 'Prized flats and nearshore target.'),
    ('southwest-everglades', 'tarpon', 40, 'Seasonal trophy draw.'),
    ('florida-keys', 'tarpon', 10, 'Iconic Keys sportfish.'),
    ('florida-keys', 'bonefish', 20, 'Prized flats target.'),
    ('florida-keys', 'permit', 30, 'Prized flats target.'),
    ('florida-keys', 'snapper', 40, 'Common reef and nearshore target.'),
    ('northeast-first-coast', 'redfish', 10, 'Common creek, inlet, and marsh target.'),
    ('northeast-first-coast', 'flounder', 20, 'Common inlet and structure target.'),
    ('northeast-first-coast', 'sheepshead', 30, 'Popular structure target.'),
    ('northeast-first-coast', 'king-mackerel', 40, 'Seasonal nearshore pelagic.'),
    ('space-coast-central-east', 'redfish', 10, 'Lagoon and flats target.'),
    ('space-coast-central-east', 'speckled-trout', 20, 'Common lagoon target.'),
    ('space-coast-central-east', 'snook', 30, 'Inlet and lagoon target.'),
    ('space-coast-central-east', 'cobia', 40, 'Seasonal nearshore and offshore target.'),
    ('southeast-gold-coast', 'sailfish', 10, 'Premier offshore target.'),
    ('southeast-gold-coast', 'mahi-mahi', 20, 'Offshore pelagic target.'),
    ('southeast-gold-coast', 'snook', 30, 'Inlet, beach, and bridge target.'),
    ('southeast-gold-coast', 'tarpon', 40, 'Seasonal coastal and bay target.')
) as species_seed(region_slug, species_slug, display_order, seasonal_notes)
  on regions.slug = species_seed.region_slug
join public.species
  on species.slug = species_seed.species_slug
on conflict (region_id, species_id) do update set
  display_order = excluded.display_order,
  seasonal_notes = excluded.seasonal_notes,
  updated_at = now();

drop policy if exists "Public can read active business regions for discovery" on public.business_regions;
create policy "Public can read active business regions for discovery"
on public.business_regions for select
to anon, authenticated
using (
  exists (
    select 1
    from public.businesses
    where businesses.id = business_regions.business_id
      and businesses.active = true
  )
  and exists (
    select 1
    from public.regions
    where regions.id = business_regions.region_id
      and regions.active = true
  )
);
