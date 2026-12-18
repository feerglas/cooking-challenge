-- Owner only, after migration 0002. A name collision must abort the entire setup.
BEGIN TRANSACTION;

CREATE ROLE challenge_runtime WITH NOLOGIN NOINHERIT;
CREATE ROLE challenge_resolver WITH NOLOGIN NOINHERIT;
CREATE ROLE challenge_remover WITH NOLOGIN NOINHERIT;
CREATE ROLE retention_worker WITH NOLOGIN NOINHERIT;

GRANT USAGE ON SCHEMA public TO
    challenge_runtime, challenge_resolver, challenge_remover, retention_worker;

-- Private operators act through exactly one routine each, never through tables.
GRANT EXECUTE ON FUNCTION public.resolve_privacy_report(text)
    TO challenge_resolver;
GRANT EXECUTE ON FUNCTION public.remove_one_challenge(uuid, uuid, text, timestamptz)
    TO challenge_remover;
GRANT EXECUTE ON FUNCTION public.run_privacy_cleanup()
    TO retention_worker;

-- Web requests and catalogue seeding share this non-owner role.
GRANT SELECT, INSERT ON TABLE
    public.challenges, public.courses, public.course_ingredients TO challenge_runtime;
GRANT SELECT, INSERT, UPDATE ON TABLE
    public.categories, public.catalogue_ingredients TO challenge_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.rate_limit_windows TO challenge_runtime;

-- Verify effective access before setting passwords and enabling logins separately.
COMMIT TRANSACTION;
