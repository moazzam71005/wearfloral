-- Security fix: stop customers from making themselves admin.
--
-- is_admin() used to trust user_metadata.is_admin, but any signed-in user can
-- edit their own user_metadata from the browser. That gave them access to every
-- order, customer and product. app_metadata can only be changed from SQL or
-- with the service role key.
--
-- Run in Supabase SQL Editor AFTER the admin user exists.
-- Then sign out of /admin and sign in again.

begin;

-- 1. Give the owner account the admin role. Change the email if yours differs.
do $$
begin
  update auth.users
  set raw_app_meta_data =
    coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
  where lower(email) = 'saleswearfloral@gmail.com';

  if not found then
    raise exception 'Admin user not found. Create it first or fix the email in this file.';
  end if;
end;
$$;

-- 2. Trust app_metadata only.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

commit;

-- 3. Check for accounts that flagged themselves as admin. Only yours should show.
select id, email, created_at
from auth.users
where raw_user_meta_data ->> 'is_admin' = 'true';
