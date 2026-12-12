-- Read-only ACL / scheduler checks plus a transaction-scoped cleanup test.
-- Run against an isolated STAGING database as the confirmed function owner.
-- Do not run the behavioral test on production.

-- 1. Inspect the function owner and effective EXECUTE privileges.
select
  p.oid::regprocedure as function_name,
  pg_get_userbyid(p.proowner) as function_owner,
  has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
  has_function_privilege('service_role', p.oid, 'EXECUTE') as service_role_execute,
  has_function_privilege('postgres', p.oid, 'EXECUTE') as postgres_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'prune_rate_limit_hits';

-- Expected: anon/authenticated/service_role are false. The confirmed function
-- owner should retain EXECUTE. If the owner is not postgres, do not assume the
-- postgres_execute result is the correct scheduler result.

-- 2. Check Cron installation. If pg_cron is absent, do not run cron.job queries.
select extname, extversion
from pg_extension
where extname = 'pg_cron';

-- 3. Once pg_cron exists, inspect the single expected job.
select jobid, jobname, schedule, command, username, active
from cron.job
where jobname = 'prune-rate-limit-hits-daily';

-- 4. Once the job has run, inspect recent execution results.
select
  j.jobname,
  r.status,
  r.return_message,
  r.start_time,
  r.end_time
from cron.job_run_details r
join cron.job j on j.jobid = r.jobid
where j.jobname = 'prune-rate-limit-hits-daily'
order by r.start_time desc
limit 10;

-- 5. Behavioral check: STAGING ONLY. It calls the real database function,
-- verifies that expired rows are deleted and current rows remain, then rolls
-- back every row change. Run as the approved function owner.
begin;

do $$
declare
  marker text := '__prune_rate_limit_verification__:' || gen_random_uuid()::text;
  expired_key text := marker || ':expired';
  current_key text := marker || ':current';
begin
  insert into public.rate_limit_hits (key, created_at)
  values
    (expired_key, now() - interval '2 days'),
    (current_key, now());

  perform public.prune_rate_limit_hits();

  if exists (
    select 1 from public.rate_limit_hits where key = expired_key
  ) then
    raise exception 'Expired synthetic rate-limit row was not removed';
  end if;

  if not exists (
    select 1 from public.rate_limit_hits where key = current_key
  ) then
    raise exception 'Current synthetic rate-limit row was unexpectedly removed';
  end if;
end;
$$;

rollback;
