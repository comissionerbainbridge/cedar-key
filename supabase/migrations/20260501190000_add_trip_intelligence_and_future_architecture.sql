do $$
begin
  create type public.transcript_status as enum ('not_started', 'processing', 'completed', 'failed');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.prompt_category as enum ('trip_recap', 'fishing_report', 'gear_review', 'promotion', 'conditions');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.prompt_response_type as enum ('text', 'voice');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.station_selection_method as enum ('nearest', 'captain_preferred', 'manual');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.tide_type as enum ('high', 'low');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.gps_precision as enum ('exact', 'approximate', 'unknown');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.location_privacy_mode as enum ('private_exact', 'generalized_region', 'hidden');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.metadata_status as enum ('not_started', 'completed', 'failed', 'stripped_or_unavailable');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.keep_release_status as enum ('kept', 'released', 'mixed', 'unknown');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.catch_verification_status as enum ('captain_logged', 'customer_submitted', 'captain_verified', 'rejected', 'unverified');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.regional_insight_type as enum (
    'species_activity',
    'tide_pattern',
    'seasonal_pattern',
    'moon_phase_pattern',
    'gear_pattern',
    'bait_pattern',
    'customer_interest',
    'booking_opportunity'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.confidence_level as enum ('low', 'moderate', 'high');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.field_test_status as enum ('planned', 'recorded', 'drafting', 'published');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.gear_category as enum (
    'rod',
    'reel',
    'lure',
    'line',
    'electronics',
    'cooler',
    'apparel',
    'boat_accessory',
    'safety',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.gear_source_type as enum (
    'purchased',
    'sponsor_provided',
    'affiliate_sample',
    'manufacturer_sample',
    'local_shop_partner',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.gear_review_status as enum ('not_reviewed', 'scheduled', 'in_testing', 'reviewed', 'published');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.gear_disposition as enum (
    'undecided',
    'kept_by_mike',
    'given_to_captain',
    'given_to_client',
    'reserved_for_giveaway',
    'returned_to_sponsor',
    'discarded'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.giveaway_audience as enum ('captains', 'charter_clients', 'both');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.winner_selection_method as enum (
    'manual',
    'random',
    'captain_verified_contest',
    'largest_fish',
    'best_photo',
    'best_story',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.giveaway_status as enum ('draft', 'active', 'closed', 'fulfilled');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.captain_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid not null,
  text_notes text,
  ai_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (trip_id, user_id),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade
);

create table if not exists public.voice_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid not null,
  storage_bucket text,
  storage_path text,
  original_filename text,
  duration_seconds numeric,
  transcript text,
  transcript_status public.transcript_status not null default 'not_started',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade
);

create table if not exists public.trip_conditions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid not null,
  noaa_station_id text,
  noaa_station_name text,
  noaa_station_distance_miles numeric,
  noaa_station_selection_method public.station_selection_method,
  tide_stage text,
  tide_height_feet numeric,
  previous_tide_type public.tide_type,
  previous_tide_time timestamptz,
  previous_tide_height_feet numeric,
  next_tide_type public.tide_type,
  next_tide_time timestamptz,
  next_tide_height_feet numeric,
  sunrise_time timestamptz,
  sunset_time timestamptz,
  moon_phase text,
  moon_illumination_percent numeric,
  wind_speed_mph numeric,
  wind_direction text,
  weather_summary text,
  water_temperature_f numeric,
  barometric_pressure numeric,
  captain_water_clarity text,
  captain_wind_chop text,
  captain_bait_activity text,
  captain_fish_behavior text,
  captain_current_notes text,
  captain_condition_corrections text,
  captain_pattern_notes text,
  ai_condition_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trip_conditions_moon_illumination_range check (
    moon_illumination_percent is null or moon_illumination_percent between 0 and 100
  ),
  unique (trip_id, user_id),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade
);

create table if not exists public.prompt_questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  category public.prompt_category not null,
  question_text text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint prompt_questions_text_not_blank check (length(trim(question_text)) > 0)
);

create table if not exists public.prompt_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid,
  prompt_question_id uuid not null references public.prompt_questions(id) on delete restrict,
  response_type public.prompt_response_type not null default 'text',
  text_response text,
  voice_note_id uuid references public.voice_notes(id) on delete set null,
  transcript text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade
);

create table if not exists public.photo_metadata (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  media_asset_id uuid not null references public.media_assets(id) on delete cascade,
  trip_id uuid not null,
  original_timestamp timestamptz,
  upload_timestamp timestamptz not null default now(),
  gps_latitude numeric,
  gps_longitude numeric,
  gps_precision public.gps_precision not null default 'unknown',
  device_make text,
  device_model text,
  location_privacy_mode public.location_privacy_mode not null default 'private_exact',
  generalized_region text,
  extracted_metadata_status public.metadata_status not null default 'not_started',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint photo_metadata_latitude_range check (gps_latitude is null or gps_latitude between -90 and 90),
  constraint photo_metadata_longitude_range check (gps_longitude is null or gps_longitude between -180 and 180),
  unique (media_asset_id),
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete cascade
);

alter table public.catch_entries
  add column if not exists customer_id uuid,
  add column if not exists estimated_length_inches numeric,
  add column if not exists keep_release_status public.keep_release_status not null default 'unknown',
  add column if not exists bait_used text,
  add column if not exists lure_used text,
  add column if not exists gear_used text,
  add column if not exists method text,
  add column if not exists photo_ids uuid[] not null default '{}',
  add column if not exists gps_latitude numeric,
  add column if not exists gps_longitude numeric,
  add column if not exists location_privacy_mode public.location_privacy_mode not null default 'private_exact',
  add column if not exists generalized_region text,
  add column if not exists verification_status public.catch_verification_status not null default 'captain_logged';

do $$
begin
  alter table public.catch_entries
    add constraint catch_entries_customer_owner_fk
    foreign key (customer_id, user_id) references public.customers(id, user_id) on delete set null (customer_id);
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter table public.catch_entries
    add constraint catch_entries_estimated_length_positive
    check (estimated_length_inches is null or estimated_length_inches > 0);
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter table public.catch_entries
    add constraint catch_entries_gps_latitude_range
    check (gps_latitude is null or gps_latitude between -90 and 90);
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter table public.catch_entries
    add constraint catch_entries_gps_longitude_range
    check (gps_longitude is null or gps_longitude between -180 and 180);
exception
  when duplicate_object then null;
end $$;

create table if not exists public.regional_insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  region text not null,
  species text,
  insight_type public.regional_insight_type not null,
  source_data_types text[] not null default '{}',
  summary text not null,
  confidence_level public.confidence_level,
  private_notes text,
  public_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint regional_insights_region_not_blank check (length(trim(region)) > 0),
  constraint regional_insights_summary_not_blank check (length(trim(summary)) > 0)
);

create table if not exists public.field_test_episodes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  host_name text not null default 'Mike',
  captain_id uuid,
  trip_id uuid,
  region text,
  sponsor_name text,
  affiliate_links jsonb not null default '[]'::jsonb,
  disclosure_text text,
  video_url text,
  blog_post_id uuid,
  status public.field_test_status not null default 'planned',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint field_test_episodes_title_not_blank check (length(trim(title)) > 0),
  foreign key (captain_id) references auth.users(id) on delete set null,
  foreign key (trip_id, user_id) references public.trips(id, user_id) on delete set null (trip_id)
);

create table if not exists public.giveaways (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  sponsor_name text,
  prize_gear_item_ids uuid[] not null default '{}',
  audience public.giveaway_audience not null,
  eligibility_rules text,
  region text,
  species text,
  start_date date,
  end_date date,
  winner_selection_method public.winner_selection_method not null default 'manual',
  disclosure_text text,
  legal_rules_text text,
  status public.giveaway_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint giveaways_title_not_blank check (length(trim(title)) > 0),
  constraint giveaways_date_order check (
    start_date is null or end_date is null or end_date >= start_date
  )
);

create table if not exists public.gear_inventory_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  brand text,
  category public.gear_category not null default 'other',
  source_type public.gear_source_type not null default 'other',
  sponsor_name text,
  estimated_retail_value numeric,
  review_status public.gear_review_status not null default 'not_reviewed',
  disposition public.gear_disposition not null default 'undecided',
  assigned_captain_id uuid references auth.users(id) on delete set null,
  assigned_customer_id uuid,
  related_episode_id uuid references public.field_test_episodes(id) on delete set null,
  related_trip_id uuid,
  giveaway_id uuid references public.giveaways(id) on delete set null,
  disclosure_required boolean not null default false,
  disclosure_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint gear_inventory_items_name_not_blank check (length(trim(name)) > 0),
  constraint gear_inventory_items_value_positive check (
    estimated_retail_value is null or estimated_retail_value >= 0
  ),
  foreign key (assigned_customer_id, user_id) references public.customers(id, user_id) on delete set null (assigned_customer_id),
  foreign key (related_trip_id, user_id) references public.trips(id, user_id) on delete set null (related_trip_id)
);

create index if not exists captain_logs_user_trip_idx on public.captain_logs (user_id, trip_id);
create index if not exists voice_notes_user_trip_idx on public.voice_notes (user_id, trip_id);
create index if not exists trip_conditions_user_trip_idx on public.trip_conditions (user_id, trip_id);
create index if not exists prompt_questions_active_idx on public.prompt_questions (active, category);
create index if not exists prompt_responses_user_trip_idx on public.prompt_responses (user_id, trip_id);
create index if not exists photo_metadata_user_trip_idx on public.photo_metadata (user_id, trip_id);
create index if not exists photo_metadata_user_privacy_idx on public.photo_metadata (user_id, location_privacy_mode);
create index if not exists catch_entries_user_customer_idx on public.catch_entries (user_id, customer_id);
create index if not exists catch_entries_user_verification_idx on public.catch_entries (user_id, verification_status);
create index if not exists regional_insights_user_region_idx on public.regional_insights (user_id, region);
create index if not exists field_test_episodes_user_status_idx on public.field_test_episodes (user_id, status);
create index if not exists gear_inventory_items_user_status_idx on public.gear_inventory_items (user_id, review_status, disposition);
create index if not exists giveaways_user_status_idx on public.giveaways (user_id, status);

drop trigger if exists set_captain_logs_updated_at on public.captain_logs;
create trigger set_captain_logs_updated_at
before update on public.captain_logs
for each row execute function public.set_updated_at();

drop trigger if exists set_voice_notes_updated_at on public.voice_notes;
create trigger set_voice_notes_updated_at
before update on public.voice_notes
for each row execute function public.set_updated_at();

drop trigger if exists set_trip_conditions_updated_at on public.trip_conditions;
create trigger set_trip_conditions_updated_at
before update on public.trip_conditions
for each row execute function public.set_updated_at();

drop trigger if exists set_prompt_questions_updated_at on public.prompt_questions;
create trigger set_prompt_questions_updated_at
before update on public.prompt_questions
for each row execute function public.set_updated_at();

drop trigger if exists set_prompt_responses_updated_at on public.prompt_responses;
create trigger set_prompt_responses_updated_at
before update on public.prompt_responses
for each row execute function public.set_updated_at();

drop trigger if exists set_photo_metadata_updated_at on public.photo_metadata;
create trigger set_photo_metadata_updated_at
before update on public.photo_metadata
for each row execute function public.set_updated_at();

drop trigger if exists set_regional_insights_updated_at on public.regional_insights;
create trigger set_regional_insights_updated_at
before update on public.regional_insights
for each row execute function public.set_updated_at();

drop trigger if exists set_field_test_episodes_updated_at on public.field_test_episodes;
create trigger set_field_test_episodes_updated_at
before update on public.field_test_episodes
for each row execute function public.set_updated_at();

drop trigger if exists set_giveaways_updated_at on public.giveaways;
create trigger set_giveaways_updated_at
before update on public.giveaways
for each row execute function public.set_updated_at();

drop trigger if exists set_gear_inventory_items_updated_at on public.gear_inventory_items;
create trigger set_gear_inventory_items_updated_at
before update on public.gear_inventory_items
for each row execute function public.set_updated_at();

alter table public.captain_logs enable row level security;
alter table public.voice_notes enable row level security;
alter table public.trip_conditions enable row level security;
alter table public.prompt_questions enable row level security;
alter table public.prompt_responses enable row level security;
alter table public.photo_metadata enable row level security;
alter table public.regional_insights enable row level security;
alter table public.field_test_episodes enable row level security;
alter table public.giveaways enable row level security;
alter table public.gear_inventory_items enable row level security;

insert into public.prompt_questions (category, question_text, active)
values
  ('trip_recap', 'What made this trip memorable?', true),
  ('trip_recap', 'What did the customers enjoy most?', true),
  ('fishing_report', 'What pattern are you seeing right now?', true),
  ('conditions', 'Did the tide, wind, or water behave differently than expected?', true),
  ('promotion', 'What would you tell someone considering this kind of trip?', true),
  ('gear_review', 'What gear, bait, or presentation worked well?', true)
on conflict do nothing;

drop policy if exists "Users can read own captain logs" on public.captain_logs;
create policy "Users can read own captain logs"
on public.captain_logs for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own captain logs" on public.captain_logs;
create policy "Users can insert own captain logs"
on public.captain_logs for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own captain logs" on public.captain_logs;
create policy "Users can update own captain logs"
on public.captain_logs for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own captain logs" on public.captain_logs;
create policy "Users can delete own captain logs"
on public.captain_logs for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own voice notes" on public.voice_notes;
create policy "Users can read own voice notes"
on public.voice_notes for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own voice notes" on public.voice_notes;
create policy "Users can insert own voice notes"
on public.voice_notes for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own voice notes" on public.voice_notes;
create policy "Users can update own voice notes"
on public.voice_notes for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own voice notes" on public.voice_notes;
create policy "Users can delete own voice notes"
on public.voice_notes for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own trip conditions" on public.trip_conditions;
create policy "Users can read own trip conditions"
on public.trip_conditions for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own trip conditions" on public.trip_conditions;
create policy "Users can insert own trip conditions"
on public.trip_conditions for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own trip conditions" on public.trip_conditions;
create policy "Users can update own trip conditions"
on public.trip_conditions for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own trip conditions" on public.trip_conditions;
create policy "Users can delete own trip conditions"
on public.trip_conditions for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read prompt questions" on public.prompt_questions;
create policy "Users can read prompt questions"
on public.prompt_questions for select to authenticated
using (user_id is null or user_id = auth.uid());

drop policy if exists "Users can insert own prompt questions" on public.prompt_questions;
create policy "Users can insert own prompt questions"
on public.prompt_questions for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own prompt questions" on public.prompt_questions;
create policy "Users can update own prompt questions"
on public.prompt_questions for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own prompt questions" on public.prompt_questions;
create policy "Users can delete own prompt questions"
on public.prompt_questions for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own prompt responses" on public.prompt_responses;
create policy "Users can read own prompt responses"
on public.prompt_responses for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own prompt responses" on public.prompt_responses;
create policy "Users can insert own prompt responses"
on public.prompt_responses for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own prompt responses" on public.prompt_responses;
create policy "Users can update own prompt responses"
on public.prompt_responses for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own prompt responses" on public.prompt_responses;
create policy "Users can delete own prompt responses"
on public.prompt_responses for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own photo metadata" on public.photo_metadata;
create policy "Users can read own photo metadata"
on public.photo_metadata for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own photo metadata" on public.photo_metadata;
create policy "Users can insert own photo metadata"
on public.photo_metadata for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own photo metadata" on public.photo_metadata;
create policy "Users can update own photo metadata"
on public.photo_metadata for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own photo metadata" on public.photo_metadata;
create policy "Users can delete own photo metadata"
on public.photo_metadata for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own regional insights" on public.regional_insights;
create policy "Users can read own regional insights"
on public.regional_insights for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own regional insights" on public.regional_insights;
create policy "Users can insert own regional insights"
on public.regional_insights for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own regional insights" on public.regional_insights;
create policy "Users can update own regional insights"
on public.regional_insights for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own regional insights" on public.regional_insights;
create policy "Users can delete own regional insights"
on public.regional_insights for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own field test episodes" on public.field_test_episodes;
create policy "Users can read own field test episodes"
on public.field_test_episodes for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own field test episodes" on public.field_test_episodes;
create policy "Users can insert own field test episodes"
on public.field_test_episodes for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own field test episodes" on public.field_test_episodes;
create policy "Users can update own field test episodes"
on public.field_test_episodes for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own field test episodes" on public.field_test_episodes;
create policy "Users can delete own field test episodes"
on public.field_test_episodes for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own giveaways" on public.giveaways;
create policy "Users can read own giveaways"
on public.giveaways for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own giveaways" on public.giveaways;
create policy "Users can insert own giveaways"
on public.giveaways for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own giveaways" on public.giveaways;
create policy "Users can update own giveaways"
on public.giveaways for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own giveaways" on public.giveaways;
create policy "Users can delete own giveaways"
on public.giveaways for delete to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can read own gear inventory items" on public.gear_inventory_items;
create policy "Users can read own gear inventory items"
on public.gear_inventory_items for select to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can insert own gear inventory items" on public.gear_inventory_items;
create policy "Users can insert own gear inventory items"
on public.gear_inventory_items for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own gear inventory items" on public.gear_inventory_items;
create policy "Users can update own gear inventory items"
on public.gear_inventory_items for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Users can delete own gear inventory items" on public.gear_inventory_items;
create policy "Users can delete own gear inventory items"
on public.gear_inventory_items for delete to authenticated
using (user_id = auth.uid());
