import type { Env } from "./referral-store.js";

/** Automatic developer distribution is intentionally disabled. Intake consent
 * authorises ZanziInvest contact only. Legacy unsent deliveries require review.
 * Selected introductions are handled manually, after recipient-specific consent. */
export async function dispatchReferrals(_env: Env, _fetcher = fetch) {
  void _env; void _fetcher;
  return { sent: 0, failed: 0, configured: false };
}
