create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique,
  workload jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  report_public_id text references public.reports(public_id) on delete set null,
  email text not null,
  company_name text,
  role text,
  spend_band text,
  request_call boolean not null default false,
  price_alert boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.request_limits (
  key_hash text not null,
  endpoint text not null,
  window_started timestamptz not null,
  request_count integer not null default 0,
  primary key (key_hash, endpoint)
);

create table if not exists public.gemini_daily_budget (
  budget_day date primary key,
  reserved_usd numeric(12, 6) not null default 0
);

alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.request_limits enable row level security;
alter table public.gemini_daily_budget enable row level security;
-- No anon/authenticated policies: all access uses the server-only service-role key.

-- RLS bypass does not replace PostgreSQL table grants. The server role needs
-- explicit privileges for the tables used by the API routes.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.reports,
  public.leads,
  public.request_limits,
  public.gemini_daily_budget
to service_role;

create or replace function public.consume_rate_limit(p_key text, p_endpoint text, p_max integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare current_count integer;
begin
  insert into request_limits(key_hash, endpoint, window_started, request_count)
  values (p_key, p_endpoint, now(), 1)
  on conflict (key_hash, endpoint) do update
    set request_count = case when request_limits.window_started < now() - make_interval(secs => p_window_seconds) then 1 else request_limits.request_count + 1 end,
        window_started = case when request_limits.window_started < now() - make_interval(secs => p_window_seconds) then now() else request_limits.window_started end
  returning request_count into current_count;
  return current_count <= p_max;
end $$;

create or replace function public.reserve_gemini_budget(p_day date, p_amount numeric, p_limit numeric)
returns boolean language plpgsql security definer set search_path = public as $$
declare current_total numeric;
begin
  insert into gemini_daily_budget(budget_day, reserved_usd) values (p_day, p_amount)
  on conflict (budget_day) do update set reserved_usd = gemini_daily_budget.reserved_usd + p_amount
  where gemini_daily_budget.reserved_usd + p_amount <= p_limit
  returning reserved_usd into current_total;
  return current_total is not null;
end $$;

revoke all on function public.consume_rate_limit(text, text, integer, integer) from public, anon, authenticated;
revoke all on function public.reserve_gemini_budget(date, numeric, numeric) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, text, integer, integer) to service_role;
grant execute on function public.reserve_gemini_budget(date, numeric, numeric) to service_role;
