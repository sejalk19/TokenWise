-- Run this once in the Supabase SQL Editor if schema.sql was already applied
-- before the service_role table grants were added.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.reports,
  public.leads,
  public.request_limits,
  public.gemini_daily_budget
to service_role;
