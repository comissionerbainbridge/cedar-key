alter table public.business_members
  alter column user_id drop not null,
  add column if not exists invited_name text,
  add column if not exists invited_email text,
  add column if not exists invited_phone text;

create index if not exists business_members_invited_email_idx
  on public.business_members (business_id, invited_email)
  where invited_email is not null;

drop policy if exists "Users can read memberships involving them" on public.business_members;
create policy "Users can read memberships involving them"
on public.business_members for select
to authenticated
using (
  user_id = auth.uid()
  or public.can_manage_business(business_id)
);

drop policy if exists "Business owners can insert memberships" on public.business_members;
create policy "Business owners can insert memberships"
on public.business_members for insert
to authenticated
with check (public.can_manage_business(business_id));
