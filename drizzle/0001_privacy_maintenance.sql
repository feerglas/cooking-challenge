CREATE TABLE "cleanup_heartbeat" (
	"singleton" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"succeeded_at" timestamp with time zone NOT NULL,
	CONSTRAINT "one_heartbeat" CHECK ("cleanup_heartbeat"."singleton" = 1)
);
--> statement-breakpoint
CREATE TABLE "removal_receipts" (
	"case_id" uuid PRIMARY KEY NOT NULL,
	"reason" text NOT NULL,
	"removed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "removal_reason" CHECK ("removal_receipts"."reason" in ('privacy','abuse','safety','retention')),
	CONSTRAINT "removal_expiry" CHECK (isfinite("removal_receipts"."expires_at") and "removal_receipts"."expires_at" > "removal_receipts"."removed_at")
);
--> statement-breakpoint
-- Maintenance logins are provisioned separately. Neither login needs
-- DELETE on a table. Never grant these functions to the web login.
CREATE FUNCTION public.remove_one_challenge(target uuid, case_ref uuid, category text, expiry timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, pg_temp AS $$
BEGIN
  IF session_user <> 'challenge_remover' THEN
    RAISE EXCEPTION 'Operator login required' USING ERRCODE = '42501';
  END IF;
  IF target IS NULL OR target = case_ref THEN
    RAISE EXCEPTION 'Invalid case or target';
  END IF;
  DELETE FROM public.challenges WHERE id = target;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  -- A failed or duplicate receipt rolls back the parent and both cascades.
  INSERT INTO public.removal_receipts (case_id, reason, expires_at)
    VALUES (case_ref, category, expiry);
  RETURN true;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.remove_one_challenge(uuid, uuid, text, timestamptz) FROM PUBLIC;
--> statement-breakpoint
CREATE FUNCTION public.run_privacy_cleanup()
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  purged bigint;
BEGIN
  -- Same strict cutoff as purgeBeforeFor. Callers cannot supply a clock.
  DELETE FROM public.rate_limit_windows WHERE window_start < now() - interval '2 hours';
  GET DIAGNOSTICS purged = ROW_COUNT;
  DELETE FROM public.removal_receipts WHERE expires_at <= now();
  INSERT INTO public.cleanup_heartbeat (singleton, succeeded_at) VALUES (1, now())
    ON CONFLICT (singleton) DO UPDATE SET succeeded_at =
      greatest(public.cleanup_heartbeat.succeeded_at, excluded.succeeded_at);
  RETURN purged;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.run_privacy_cleanup() FROM PUBLIC;
--> statement-breakpoint
CREATE FUNCTION public.privacy_cleanup_status()
RETURNS TABLE (last_run_seconds double precision, oldest_window_seconds double precision,
               overdue_receipts boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
  SELECT
    extract(epoch FROM now() - (SELECT succeeded_at FROM public.cleanup_heartbeat WHERE singleton = 1))::double precision,
    extract(epoch FROM now() - (SELECT min(window_start) FROM public.rate_limit_windows))::double precision,
    EXISTS (SELECT 1 FROM public.removal_receipts WHERE expires_at < now() - interval '75 minutes');
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.privacy_cleanup_status() FROM PUBLIC;
