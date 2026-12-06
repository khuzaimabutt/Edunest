-- =====================================================================
-- DEMO SCHOOL SETUP (run once in the Supabase SQL editor, as the project owner)
--
-- What it does, in order:
--   1. Replaces the school's contact details with fictional ones.
--   2. Stops anyone changing the email or password of an @demo.com account,
--      so one curious visitor cannot lock the shared demo accounts.
--   3. Creates reset_demo_school(): removes records visitors added after this
--      script ran, switches the demo roles back on, restores the contact details.
--   4. Schedules that reset every night at 21:00 UTC (02:00 in Pakistan) with pg_cron.
--
-- NOT TESTED against the live database. It only touches the demo school and
-- @demo.com accounts. Read it first. To undo step 2 run:
--   DROP TRIGGER IF EXISTS demo_accounts_locked ON auth.users;
--
-- Limit: the reset removes ADDED records. It does not restore records a
-- visitor edited or deleted. Re-seed by hand if that ever matters.
-- =====================================================================

-- 1. Fictional school details --------------------------------------------------
UPDATE public.schools
SET name = 'Sample Valley School',
    address = 'Sample Town, Pakistan (fictional school)',
    phone = '0300 0000000',
    email = 'demo@example.com'
WHERE id = '47aa2798-61fa-4753-b8b5-c3e1a7eb5d80';

-- 2. Lock demo accounts ---------------------------------------------------------
CREATE OR REPLACE FUNCTION public.block_demo_account_changes()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF lower(OLD.email) LIKE '%@demo.com'
     AND (NEW.email IS DISTINCT FROM OLD.email
          OR NEW.encrypted_password IS DISTINCT FROM OLD.encrypted_password) THEN
    RAISE EXCEPTION 'Demo accounts cannot change their email or password';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS demo_accounts_locked ON auth.users;
CREATE TRIGGER demo_accounts_locked
  BEFORE UPDATE OF email, encrypted_password ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.block_demo_account_changes();

-- 2b. Demo roles cannot be switched off or removed by a visitor ----------------------
CREATE OR REPLACE FUNCTION public.protect_demo_roles()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_demo boolean;
BEGIN
  SELECT lower(email) LIKE '%@demo.com' INTO v_demo FROM auth.users WHERE id = OLD.user_id;
  IF NOT COALESCE(v_demo, false) THEN
    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN NULL; END IF;  -- silently keep the row
  NEW.is_active := true;
  NEW.user_id := OLD.user_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS demo_roles_protected ON public.user_roles;
CREATE TRIGGER demo_roles_protected
  BEFORE UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.protect_demo_roles();

-- 3. Nightly reset ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.demo_baseline (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  taken_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.demo_baseline (id, taken_at) VALUES (true, now())
ON CONFLICT (id) DO NOTHING;
ALTER TABLE public.demo_baseline ENABLE ROW LEVEL SECURITY; -- no policies: nobody can read it through the API

CREATE OR REPLACE FUNCTION public.reset_demo_school()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_school uuid := '47aa2798-61fa-4753-b8b5-c3e1a7eb5d80';
  v_since timestamptz := (SELECT taken_at FROM public.demo_baseline WHERE id);
BEGIN
  -- Records added by visitors since the baseline. Every statement is scoped to the
  -- demo school, and each one fails on its own so one problem cannot undo the rest.
  BEGIN
    DELETE FROM public.homework_submissions
     WHERE homework_id IN (SELECT id FROM public.homework WHERE school_id = v_school AND created_at > v_since);
  EXCEPTION WHEN others THEN RAISE WARNING 'reset homework_submissions: %', SQLERRM; END;
  BEGIN DELETE FROM public.homework   WHERE school_id = v_school AND created_at > v_since;
  EXCEPTION WHEN others THEN RAISE WARNING 'reset homework: %', SQLERRM; END;
  BEGIN DELETE FROM public.notices    WHERE school_id = v_school AND created_at > v_since;
  EXCEPTION WHEN others THEN RAISE WARNING 'reset notices: %', SQLERRM; END;
  BEGIN DELETE FROM public.attendance WHERE school_id = v_school AND created_at > v_since;
  EXCEPTION WHEN others THEN RAISE WARNING 'reset attendance: %', SQLERRM; END;
  BEGIN DELETE FROM public.students   WHERE school_id = v_school AND created_at > v_since;
  EXCEPTION WHEN others THEN RAISE WARNING 'reset students: %', SQLERRM; END;
  BEGIN DELETE FROM public.classes    WHERE school_id = v_school AND created_at > v_since;
  EXCEPTION WHEN others THEN RAISE WARNING 'reset classes: %', SQLERRM; END;

  -- Staff accounts a visitor created after the baseline are switched off
  UPDATE public.user_roles
     SET is_active = false
   WHERE school_id = v_school
     AND created_at > v_since
     AND user_id NOT IN (SELECT id FROM auth.users WHERE lower(email) LIKE '%@demo.com');

  -- The six demo roles must always be switched on
  UPDATE public.user_roles
     SET is_active = true
   WHERE school_id = v_school
     AND user_id IN (SELECT id FROM auth.users WHERE lower(email) LIKE '%@demo.com');

  UPDATE public.schools
     SET name = 'Sample Valley School',
         address = 'Sample Town, Pakistan (fictional school)',
         phone = '0300 0000000',
         email = 'demo@example.com'
   WHERE id = v_school;
END;
$$;

REVOKE ALL ON FUNCTION public.reset_demo_school() FROM PUBLIC, anon, authenticated;

-- 4. Schedule it ------------------------------------------------------------------
-- Needs the pg_cron extension (Database > Extensions > pg_cron, or the line below).
CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule('reset-demo-school', '0 21 * * *', $$SELECT public.reset_demo_school()$$);

-- Run the reset once now. It should finish with no WARNING lines in the output.
SELECT public.reset_demo_school();

-- Optional clean-up of leftover junk staff (switch off, reversible). Uncomment to use:
-- UPDATE public.user_roles SET is_active = false
--  WHERE user_id IN (SELECT id FROM auth.users
--    WHERE lower(email) IN ('s1@demo.com','s2@demo.com','ali@demo.com','sectionhead@demo.com',
--      'sectionhead1@demo.com','teacher1@demo.com','classteacher1@demo.com'));
