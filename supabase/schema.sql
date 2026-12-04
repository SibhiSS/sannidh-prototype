-- Sannidh pilot. The publishable key is public, so these rules are the only protection for residents' data:
-- anyone may add rows; only users listed in `admins` may read them or change an order's status.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  address text not null check (char_length(address) between 1 and 500),
  consented_at timestamptz not null default now()
);

create table public.orders (
  id text primary key check (id ~ '^[a-f0-9-]{10,80}$'),
  resident_name text not null check (char_length(resident_name) between 1 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  address_label text not null check (char_length(address_label) between 1 and 60),
  address_text text not null check (char_length(address_text) between 1 and 500),
  service text not null check (service ~ '^[a-z]{2,20}$'),
  title text not null check (char_length(title) between 1 and 80),
  details jsonb not null check (jsonb_typeof(details) = 'object' and pg_column_size(details) < 8000),
  bill jsonb not null check (jsonb_typeof(bill) = 'array' and pg_column_size(bill) < 8000),
  status text not null default 'sent' check (status in ('sent', 'confirmed', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.participants enable row level security;
alter table public.orders enable row level security;
alter table public.feedback enable row level security;

revoke all on public.admins, public.participants, public.orders, public.feedback from anon, authenticated;

-- Column grants: a resident cannot set status or timestamps.
grant insert (name, phone, address) on public.participants to anon, authenticated;
grant insert (id, resident_name, phone, address_label, address_text, service, title, details, bill) on public.orders to anon, authenticated;
grant insert (name, phone, message) on public.feedback to anon, authenticated;
grant select on public.admins, public.participants, public.orders, public.feedback to authenticated;
grant update (status) on public.orders to authenticated;

create policy "add participant" on public.participants for insert to anon, authenticated with check (true);
create policy "add order" on public.orders for insert to anon, authenticated with check (true);
create policy "add feedback" on public.feedback for insert to anon, authenticated with check (true);

create policy "see own admin row" on public.admins for select to authenticated using (user_id = (select auth.uid()));
create policy "admin reads participants" on public.participants for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admin reads orders" on public.orders for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admin reads feedback" on public.feedback for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admin updates orders" on public.orders for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

-- Lets a phone learn the status of orders whose ids it already holds, and nothing else.
create function public.order_statuses(ids text[])
returns table (id text, status text)
language sql stable security definer set search_path = ''
as $$
  select o.id, o.status from public.orders o where o.id = any (ids[1:100])
$$;
revoke all on function public.order_statuses(text[]) from public;
grant execute on function public.order_statuses(text[]) to anon, authenticated;

-- Lets a phone cancel a request whose id it holds, while it is still open. Returns the status afterwards.
create function public.cancel_order(order_id text)
returns text
language sql volatile security definer set search_path = ''
as $$
  update public.orders set status = 'cancelled' where id = order_id and status in ('sent', 'confirmed');
  select o.status from public.orders o where o.id = order_id;
$$;
revoke all on function public.cancel_order(text) from public;
grant execute on function public.cancel_order(text) to anon, authenticated;

-- Rates set in the admin dashboard. A missing row means the app uses its built-in price (lib/config.ts RATES).
create table public.prices (
  id text primary key,
  price integer not null check (price >= 0 and price <= 1000000),
  updated_at timestamptz not null default now()
);
alter table public.prices enable row level security;
revoke all on public.prices from anon, authenticated;
grant select on public.prices to anon, authenticated;
grant insert (id, price, updated_at), update (price, updated_at) on public.prices to authenticated;
create policy "anyone reads prices" on public.prices for select to anon, authenticated using (true);
create policy "admin adds prices" on public.prices for insert to authenticated
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admin changes prices" on public.prices for update to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
