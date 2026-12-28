-- Williams Carpet Cleaning — booking requests, availability blocks, and owner policies.
--
-- Public booking submissions are written by the Next.js server with the service-role
-- key (RLS bypassed). The owner dashboard uses a normal authenticated session and
-- is restricted by the policies at the bottom of this file.

create type public.booking_status as enum (
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'declined'
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  status public.booking_status not null default 'pending',
  service_id text not null check (service_id in ('standard', 'deep', 'whole_home')),
  rooms integer not null default 0 check (rooms >= 0 and rooms <= 20),
  addons jsonb not null default '[]'::jsonb,
  total_cents integer not null check (total_cents >= 0),
  service_date date not null,
  -- Start hour (24h clock) of the 2-hour arrival window, in America/Chicago time.
  -- Allowed values: 7, 9, 11, 13, 15, 17, 19, 21.
  slot_start smallint not null check (slot_start between 7 and 21 and slot_start % 2 = 1),
  customer_name text not null,
  phone text not null,
  email text not null,
  street text not null,
  unit text,
  city text not null default 'Austin',
  zip text not null check (zip ~ '^[0-9]{5}$'),
  notes text,
  owner_notes text,
  status_changed_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.bookings is
  'Cleaning requests from /book. Public writes go through the server (service role); the owner reads and updates through RLS.';

-- One active (pending or confirmed) booking per arrival window. Declined or cancelled
-- bookings release the window for someone else.
create unique index bookings_active_slot_uidx
  on public.bookings (service_date, slot_start)
  where status in ('pending', 'confirmed');

create index bookings_status_date_idx on public.bookings (status, service_date);
create index bookings_created_at_idx on public.bookings (created_at desc);

create table public.availability_blocks (
  id uuid primary key default gen_random_uuid(),
  block_date date not null,
  -- null = entire day blocked
  slot_start smallint check (slot_start between 7 and 21 and slot_start % 2 = 1),
  reason text,
  created_by text,
  created_at timestamptz not null default now()
);

create unique index availability_blocks_slot_uidx
  on public.availability_blocks (block_date, coalesce(slot_start, (-1)::smallint));

-- Emails allowed to use the owner dashboard. Managed in SQL (no public API access).
create table public.owners (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);

insert into public.owners (email) values ('williams.devante05@gmail.com');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.owners o
    where o.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Row level security: everything is closed to anon. Authenticated users only reach
-- rows when their JWT email is listed in public.owners.
alter table public.bookings enable row level security;
alter table public.availability_blocks enable row level security;
alter table public.owners enable row level security;

revoke all on table public.bookings from anon, authenticated;
revoke all on table public.availability_blocks from anon, authenticated;
revoke all on table public.owners from anon, authenticated;
revoke all on function public.is_owner() from public;
revoke all on function public.set_updated_at() from public;

grant select, update on table public.bookings to authenticated;
grant select, insert, delete on table public.availability_blocks to authenticated;
grant execute on function public.is_owner() to authenticated;

create policy "Owners can read bookings"
  on public.bookings for select
  to authenticated
  using (public.is_owner());

create policy "Owners can update bookings"
  on public.bookings for update
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

create policy "Owners can read availability blocks"
  on public.availability_blocks for select
  to authenticated
  using (public.is_owner());

create policy "Owners can create availability blocks"
  on public.availability_blocks for insert
  to authenticated
  with check (public.is_owner());

create policy "Owners can delete availability blocks"
  on public.availability_blocks for delete
  to authenticated
  using (public.is_owner());
