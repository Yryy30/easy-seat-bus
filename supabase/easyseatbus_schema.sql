-- SKEMA DATABASE
-- Paste ke Supabase SQL Editor, lalu Run

-- EXTENSION
create extension if not exists "uuid-ossp";

-- TABEL PROFILES (data admin/panitia)
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  email       text not null,
  created_at  timestamptz default now()
);

-- TABEL BUSES (data bus)
create table public.buses (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  route       text,
  event_date  date,
  owner_id    uuid not null references public.profiles(id) on delete cascade,
  tl_name     text,
  tl_contact  text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- TABEL SEATS (data bangku)
create type seat_status as enum ('empty', 'filled', 'reserved', 'unavailable');

create table public.seats (
  id              uuid primary key default uuid_generate_v4(),
  bus_id          uuid not null references public.buses(id) on delete cascade,
  seat_number     integer not null,
  status          seat_status default 'empty',
  passenger_name  text,
  ticket_number   text,
  notes           text,
  updated_at      timestamptz default now(),
  updated_by      uuid references public.profiles(id),

  unique (bus_id, seat_number)
);

-- TRIGGER: Auto-generate 59 bangku saat bus baru dibuat
create or replace function public.create_seats_for_bus()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.seats (bus_id, seat_number)
  select new.id, generate_series(1, 59);
  return new;
end;
$$;

create trigger on_bus_created
  after insert on public.buses
  for each row execute function public.create_seats_for_bus();

-- TRIGGER: Update kolom updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger buses_updated_at
  before update on public.buses
  for each row execute function public.set_updated_at();

create trigger seats_updated_at
  before update on public.seats
  for each row execute function public.set_updated_at();

-- 7. TRIGGER: Auto-create profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Admin'),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- OW LEVEL SECURITY (RLS)
alter table public.profiles     enable row level security;
alter table public.buses        enable row level security;
alter table public.seats        enable row level security;


-- ---------- PROFILES ----------
create policy "profiles: admin bisa lihat semua"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles: hanya update milik sendiri"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);


-- ---------- BUSES ----------

-- PUBLIK (anon) bisa SELECT
create policy "buses: publik bisa lihat"
  on public.buses for select
  to anon
  using (true);

-- Admin yang login bisa SELECT
create policy "buses: admin bisa lihat"
  on public.buses for select
  to authenticated
  using (true);

-- Hanya owner yang bisa INSERT
create policy "buses: hanya owner bisa buat"
  on public.buses for insert
  to authenticated
  with check (auth.uid() = owner_id);

-- Hanya owner yang bisa UPDATE
create policy "buses: hanya owner bisa update"
  on public.buses for update
  to authenticated
  using (auth.uid() = owner_id);

-- Hanya owner yang bisa DELETE
create policy "buses: hanya owner bisa hapus"
  on public.buses for delete
  to authenticated
  using (auth.uid() = owner_id);


-- ---------- SEATS ----------

-- PUBLIK (anon) bisa SELECT
create policy "seats: publik bisa lihat"
  on public.seats for select
  to anon
  using (true);

-- Admin yang login bisa SELECT
create policy "seats: admin bisa lihat"
  on public.seats for select
  to authenticated
  using (true);

-- Hanya owner bus yang bisa UPDATE bangku
create policy "seats: hanya owner bus bisa update"
  on public.seats for update
  to authenticated
  using (
    exists (
      select 1 from public.buses
      where buses.id = seats.bus_id
        and buses.owner_id = auth.uid()
    )
  );

-- INSERT seat
create policy "seats: hanya owner bus bisa insert"
  on public.seats for insert
  to authenticated
  with check (
    exists (
      select 1 from public.buses
      where buses.id = bus_id
        and buses.owner_id = auth.uid()
    )
  );

-- REALTIME
begin;
  alter publication supabase_realtime add table public.seats;
  alter publication supabase_realtime add table public.buses;
commit;

-- VIEW: Statistik per bus (bisa diakses publik & admin)
create or replace view public.bus_stats
with (security_invoker = true)
as
select
  b.id                                                              as bus_id,
  b.name                                                            as bus_name,
  b.route,
  b.event_date,
  b.owner_id,
  p.full_name                                                       as owner_name,
  b.tl_name,
  count(*)                                                          as total_seats,
  count(*) filter (where s.status = 'empty')                        as empty_seats,
  count(*) filter (where s.status = 'filled')                       as filled_seats,
  count(*) filter (where s.status = 'reserved')                     as reserved_seats,
  count(*) filter (where s.status = 'unavailable')                  as unavailable_seats,
  round(
    count(*) filter (where s.status = 'filled')::numeric
    / nullif(count(*) filter (where s.status != 'unavailable'), 0) * 100,
    1
  )                                                                 as fill_percentage
from public.buses b
join public.profiles p on p.id = b.owner_id
left join public.seats s on s.bus_id = b.id
group by b.id, b.name, b.route, b.event_date, b.owner_id, p.full_name, b.tl_name;

grant select on public.bus_stats to anon, authenticated;
