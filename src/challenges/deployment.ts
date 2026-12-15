/**
 * TASK-25 ships the creator flow before TASK-28 adds the origin check
 * and rate limiter. Until those controls are present on the branch, no
 * Vercel deployment - Preview included - may serve a working creation
 * write (TASK-25 AC #6). Local development and the test suite are not
 * deployments, so the write stays usable there. TASK-28 replaces this
 * guard with the real controls when its PR is integrated.
 */
export function isCreationEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const deployed = env.VERCEL === "1" || Boolean(env.VERCEL_ENV);
  return !deployed;
}
