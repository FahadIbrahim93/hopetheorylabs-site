-- Restrict the rate-limit cleanup function to its owning maintenance role.
-- Forward-only migration: do not edit 20261030_assistant_leads.sql after it has
-- been applied to an environment.
--
-- Supabase grants EXECUTE on new public functions to PUBLIC and directly to
-- anon/authenticated/service_role by default. Revoke both the PUBLIC grant and
-- direct API-role grants. The function owner retains its implicit privileges.
-- Do not grant this function to any Data API role: it is a maintenance action.
begin;

revoke execute on function public.prune_rate_limit_hits() from public;
revoke execute on function public.prune_rate_limit_hits()
  from anon, authenticated, service_role;

comment on function public.prune_rate_limit_hits() is
  'Maintenance-only cleanup of rate_limit_hits older than one day. Execute only as the owning maintenance role; not callable by public API roles.';

commit;
