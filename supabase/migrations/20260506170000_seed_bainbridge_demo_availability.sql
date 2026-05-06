do $$
declare
  target_business_id uuid;
  target_region_id uuid;
  target_offering_id uuid;
begin
  select id
  into target_business_id
  from public.businesses
  where slug = 'bainbridge-backwater-tours-a832c3c0'
     or name ilike '%bainbridge%backwater%'
  order by created_at
  limit 1;

  if target_business_id is null then
    return;
  end if;

  select id
  into target_region_id
  from public.regions
  where slug = 'cedar-key'
  limit 1;

  update public.businesses
  set primary_region_id = coalesce(primary_region_id, target_region_id),
      active = true,
      updated_at = now()
  where id = target_business_id;

  select id
  into target_offering_id
  from public.trip_offerings
  where business_id = target_business_id
    and title = 'Half-Day Backwater Charter'
  order by created_at
  limit 1;

  if target_offering_id is null then
    insert into public.trip_offerings (
      business_id,
      title,
      description,
      duration_minutes,
      max_guests,
      base_price,
      charter_type,
      default_region_id,
      active
    )
    values (
      target_business_id,
      'Half-Day Backwater Charter',
      'Captain-published demo availability for the public booking flow.',
      240,
      4,
      650,
      'inshore',
      target_region_id,
      true
    )
    returning id into target_offering_id;
  else
    update public.trip_offerings
    set description = coalesce(description, 'Captain-published demo availability for the public booking flow.'),
        duration_minutes = 240,
        max_guests = coalesce(max_guests, 4),
        base_price = coalesce(base_price, 650),
        charter_type = coalesce(charter_type, 'inshore'),
        default_region_id = coalesce(default_region_id, target_region_id),
        active = true,
        updated_at = now()
    where id = target_offering_id;
  end if;

  if not exists (
    select 1
    from public.booking_date_windows
    where business_id = target_business_id
      and starts_at = '2026-05-16 12:30:00+00'::timestamptz
  ) then
    insert into public.booking_date_windows (
      business_id,
      trip_offering_id,
      starts_at,
      ends_at,
      label,
      active
    )
    values (
      target_business_id,
      target_offering_id,
      '2026-05-16 12:30:00+00'::timestamptz,
      '2026-05-16 16:30:00+00'::timestamptz,
      'Morning backwater charter',
      true
    );
  end if;

  if not exists (
    select 1
    from public.booking_date_windows
    where business_id = target_business_id
      and starts_at = '2026-05-20 17:00:00+00'::timestamptz
  ) then
    insert into public.booking_date_windows (
      business_id,
      trip_offering_id,
      starts_at,
      ends_at,
      label,
      active
    )
    values (
      target_business_id,
      target_offering_id,
      '2026-05-20 17:00:00+00'::timestamptz,
      '2026-05-20 21:00:00+00'::timestamptz,
      'Afternoon backwater charter',
      true
    );
  end if;
end $$;
