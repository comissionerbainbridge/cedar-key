update public.businesses
set primary_region_id = regions.id,
    updated_at = now()
from public.profiles
join public.regions
  on regions.slug = 'cedar-key'
where businesses.owner_user_id = profiles.id
  and businesses.primary_region_id is null
  and (
    profiles.home_port ilike '%cedar key%' or
    profiles.home_port ilike '%shell mound%'
  );

update public.businesses
set primary_region_id = regions.id,
    updated_at = now()
from public.regions
where businesses.primary_region_id is null
  and regions.slug = 'cedar-key'
  and (
    businesses.name ilike '%bainbridge%' or
    businesses.name ilike '%mullet%'
  );
