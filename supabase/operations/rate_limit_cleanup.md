# Rate-limit cleanup: Supabase operations runbook

This runbook covers the public.prune_rate_limit_hits() function and its daily Supabase Cron job.

## Safety and current repository state

- The existing function deletes rows from public.rate_limit_hits older than one day. It must never delete from public.leads.
- Apply the forward-only migration supabase/migrations/20261213000000_restrict_prune_rate_limit_hits.sql; do not edit the historical 20261030_assistant_leads.sql.
- The repository currently contains SQL files under supabase/migrations/ but no supabase/config.toml. Therefore, do not claim that supabase db push is configured or use it as the assumed deployment path. Until a reviewed CLI configuration and migration-history workflow are added, apply the approved SQL through the Supabase Dashboard SQL Editor.
- No database migration, extension enablement, schedule change or production data operation is authorized by this repository change. Start in an isolated staging project and take/verify a backup first.
- The migration revokes function execution from PUBLIC, anon, authenticated and service_role. The owning role retains implicit owner privileges. Verify the actual owner in staging before scheduling the job.

## 1. Check the database before changing it

In the staging project's SQL Editor, run:

~~~sql
select current_user;

select
  extname,
  extversion
from pg_extension
where extname = 'pg_cron';

select
  p.oid::regprocedure as function_name,
  pg_get_userbyid(p.proowner) as function_owner
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'prune_rate_limit_hits';
~~~

Stop if the function is missing, the connected role is not the expected migration/owner role, or the function owner is unexpected. Record the database version and the output (without customer data or credentials).

## 2. Apply and verify the permission migration

After an owner-approved staging backup, apply:

supabase/migrations/20261213000000_restrict_prune_rate_limit_hits.sql

Then run the permission query in verify_rate_limit_cleanup.sql.

Expected result:

- anon_execute = false
- authenticated_execute = false
- service_role_execute = false
- postgres_execute = true, only if postgres is confirmed as the function owner/maintenance role.

If the owner is not postgres, do not blindly grant execution to postgres. Identify the actual approved scheduler identity and grant only that role if required. Do not restore execution to any Data API role.

## 3. Enable Supabase Cron only after confirming it is available

Supabase documents enabling Cron from Integrations → Cron. The documented SQL setup is:

~~~sql
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
~~~

Run this only if the Dashboard confirms the module is available and the owner approves enabling it. Do not add an extension or change the project plan automatically. After enablement, confirm pg_cron appears in pg_extension and cron exists.

Check current_user again. The job should be scheduled by the verified maintenance owner. Supabase Cron jobs run as the role that schedules them; this role must be able to execute the cleanup function.

## 4. Schedule one daily cleanup

First check for an existing job:

~~~sql
select jobid, jobname, schedule, command, username, active
from cron.job
where jobname = 'prune-rate-limit-hits-daily';
~~~

After confirming the owner and permissions, schedule the job at 03:17 database time:

~~~sql
select cron.schedule(
  'prune-rate-limit-hits-daily',
  '17 3 * * *',
  'select public.prune_rate_limit_hits();'
);
~~~

The job name is stable and case-sensitive. Supabase's Cron quickstart notes that scheduling a second job with the same name overwrites the existing job; inspect the existing schedule before running this statement. Confirm the database/Cron timezone and record the intended local execution time. Do not create multiple differently named copies.

## 5. Prove the job is scheduled and runs

Run:

~~~sql
select jobid, jobname, schedule, command, username, active
from cron.job
where jobname = 'prune-rate-limit-hits-daily';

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
~~~

Acceptance requires an active job owned by the approved maintenance identity and at least one successful run. A row in cron.job alone proves scheduling, not execution.

## 6. Verify cleanup behavior safely in staging

verify_rate_limit_cleanup.sql contains a transaction-scoped test. It inserts synthetic expired and current rate-limit rows, invokes the real cleanup function, asserts that only the expired synthetic row disappears, and rolls back the transaction.

Run it only in staging, as the approved function owner. The transaction rollback prevents test rows/deletes from persisting. The cleanup function will also encounter other expired rate-limit rows during that transaction, but the rollback restores them. Do not execute this test on production.

Also inspect the function definition and confirm it references only public.rate_limit_hits, never public.leads.

## 7. Record evidence and operational ownership

Attach to the GitHub issue/PR:

- Staging project/environment identifier (not keys or connection strings).
- Migration application timestamp and migration filename.
- Function owner and ACL query output.
- Confirmation that anon/authenticated/service_role execution is false.
- Cron extension version, job ID, name, schedule, username and active flag.
- At least one successful cron.job_run_details result.
- Staging transaction-test result.
- Backup/restore evidence and the owner who approved the production change.

Do not paste database credentials, private lead rows, visitor IPs or real enquiry data into GitHub.

## Official references

- [Supabase Database Functions — function privileges](https://supabase.com/docs/guides/database/functions)
- [Supabase Cron](https://supabase.com/docs/guides/cron)
- [Supabase Cron installation](https://supabase.com/docs/guides/cron/install)
- [Supabase Cron quickstart](https://supabase.com/docs/guides/cron/quickstart)
