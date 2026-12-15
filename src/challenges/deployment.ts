/**
 * TASK-25 ships the creator flow before TASK-28 adds the origin check
 * and rate limiter. Until those controls are present on the branch, no
 * Vercel deployment - Preview included - may serve a working creation
 * write (TASK-25 AC #6).
 *
 * The guard fails closed: writes are allowed only in an explicit local
 * development or test runtime (NODE_ENV development/test) with no
 * Vercel deployment marker. A production build, or any environment
 * that does not identify itself as local/test, is refused even when
 * Vercel's optional system variables are unavailable
 * (https://vercel.com/docs/environment-variables/system-environment-variables).
 * TASK-28 replaces this guard with the real controls when its PR is
 * integrated.
 */
export function isCreationEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const deployed = env.VERCEL === "1" || Boolean(env.VERCEL_ENV);
  if (deployed) {
    return false;
  }
  return env.NODE_ENV === "development" || env.NODE_ENV === "test";
}
