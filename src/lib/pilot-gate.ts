/**
 * Device-only pilot safety gate (Owner Decision 2026-10-05, Issue #387).
 *
 * In pilot builds (dev/prod without explicit opt-in), live-class join-code entry
 * (/cartilla/unirse) and self-serve teacher signup (/login signup mode) must be
 * unreachable so student progress stays strictly on the device and guessable
 * seeded join codes cannot be entered.
 */
type PilotEnv = {
  MODE?: string;
  VITE_ENABLE_LIVE_CLASSES?: string;
  VITE_CRM_REVIEW?: string;
};

export function isLiveClassesEnabled(
  env: PilotEnv = import.meta.env as PilotEnv,
): boolean {
  if (env.VITE_ENABLE_LIVE_CLASSES === "true") return true;
  if (env.VITE_ENABLE_LIVE_CLASSES === "false") return false;
  if (env.VITE_CRM_REVIEW === "true") return false;
  return env.MODE === "test";
}

export function isTeacherSignupEnabled(
  env: PilotEnv = import.meta.env as PilotEnv,
): boolean {
  return isLiveClassesEnabled(env);
}
