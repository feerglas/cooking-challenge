-- One case-sensitive locator, never a prefix, link, timestamp or course text.
-- A missing or non-unique result discloses nothing. No stored lookup register.
CREATE FUNCTION public.resolve_privacy_report(fingerprint text)
RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  target uuid;
BEGIN
  IF session_user <> 'challenge_resolver' THEN
    RAISE EXCEPTION 'Resolver login required' USING ERRCODE = '42501';
  END IF;
  IF fingerprint IS NULL OR fingerprint !~ '^[0-9a-f]{64}$' THEN
    RETURN NULL;
  END IF;
  SELECT id INTO STRICT target
    FROM public.challenges
    WHERE sha256(convert_to(share_token, 'UTF8')) = decode(fingerprint, 'hex')
    LIMIT 2;
  RETURN target;
EXCEPTION WHEN no_data_found OR too_many_rows THEN
  RETURN NULL;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.resolve_privacy_report(text) FROM PUBLIC;