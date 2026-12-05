/**
 * ─── ADMIN CONFIGURATION ────────────────────────────────────────────────────
 *
 * Change these two values when you're ready to switch to the company domain
 * or update the notification email. Everything else reads from here.
 *
 * NOTIFICATION_RECIPIENT_EMAIL  — the email address that receives new-submission
 *                                  alerts. Currently set via the NOTIFICATION_RECIPIENT_EMAIL
 *                                  secret so it can be changed without touching code.
 *
 * SITE_BASE_URL                 — the full public URL of the website (no trailing slash).
 *                                  Used to build the "View submission" link in emails.
 *                                  Change this to https://mhconsultancy.co.site (or your
 *                                  custom domain) when you go live.
 */

import { getSecret } from '#airo/secrets';

/** Full public URL of the website — no trailing slash. */
export const SITE_BASE_URL =
  (getSecret('SITE_BASE_URL') as string | undefined) ??
  'https://fej1f3sziz.airoapp.ai';

/** Email address that receives new-submission notifications. */
export function getNotificationRecipient(): string {
  const secret = getSecret('NOTIFICATION_RECIPIENT_EMAIL') as string | undefined;
  return secret && secret.trim().length > 0 ? secret.trim() : 'info@mhconsultancy.co.site';
}
