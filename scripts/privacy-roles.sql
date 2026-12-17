-- Run as migration owner once per approved database, after 0002.
-- Fail on any pre-existing role rather than trusting its inherited privileges.
-- Enable each login separately only after checking the grants and setting its
-- password privately. Never give the app or CI a migration-owner login.
BEGIN;
CREATE ROLE challenge_runtime NOLOGIN;
CREATE ROLE challenge_remover NOLOGIN;
CREATE ROLE challenge_resolver NOLOGIN;
CREATE ROLE retention_worker NOLOGIN;

GRANT USAGE ON SCHEMA public
  TO challenge_runtime, challenge_remover, challenge_resolver, retention_worker;
GRANT SELECT, INSERT ON public.challenges, public.courses, public.course_ingredients
  TO challenge_runtime;
-- The existing CI seed shares the runtime identity by PO choice.
GRANT SELECT, INSERT, UPDATE ON public.categories, public.catalogue_ingredients
  TO challenge_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rate_limit_windows TO challenge_runtime;
GRANT EXECUTE ON FUNCTION public.remove_one_challenge(uuid, uuid, text, timestamptz)
  TO challenge_remover;
GRANT EXECUTE ON FUNCTION public.resolve_privacy_report(text) TO challenge_resolver;
GRANT EXECUTE ON FUNCTION public.run_privacy_cleanup() TO retention_worker;
COMMIT;
