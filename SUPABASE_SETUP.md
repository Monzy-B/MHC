# MH Consultancy document uploads on Render

This export keeps the public website on Render Static Site. Supabase runs the intake function, saves case records, holds files in a private bucket and authenticates staff. Resend sends the case reference and a link to the staff portal. The function stores a case before it attempts to send email.

## 1. Check Supabase secrets

Open **Edge Functions → Secrets** in your company Supabase project. Use the following values for the first test.

| Secret | Value |
| --- | --- |
| `RESEND_API_KEY` | The private key from your Resend account |
| `SUBMISSION_FROM_EMAIL` | `onboarding@resend.dev` |
| `NOTIFICATION_RECIPIENT_EMAIL` | The exact email address you used to sign up for Resend |
| `SITE_BASE_URL` | `https://mhc-c5ug.onrender.com` |

Keep the keys with elevated access out of GitHub and out of Render's Vite variables. The Edge Function reads the project secret from Supabase's built-in secrets.

## 2. Deploy the Supabase migration and function

Open PowerShell or a terminal in the extracted `MH_Consultancy` folder that contains `package.json` and `supabase`. Complete Supabase sign-in in your browser when prompted. Use an account with project-owner or developer access. If the CLI prompts for the database password, enter it locally.

```powershell
npx supabase login
npx supabase link --project-ref hlzjcmefkkcjpbkgqtyb
npx supabase db push
npx supabase functions deploy submit-documents
```

Run each command after the previous command succeeds. The migration configures the private `client-documents` bucket, case records, staff access and intake rate limiting. Keep the bucket private. If you started with a fresh project and disabled its Data API, enable it in **Integrations → Data API** so the app can use the tables and functions covered by the migration.

## 3. Add your first staff user

In **Authentication → Users**, use **Add user → Create new user** to create your pilot staff account with a strong password and email confirmation enabled for the account. Keep public sign-ups disabled in the Authentication settings. Run the following in **SQL Editor**, substituting the exact email address of that staff user. Repeat for each staff member you authorise.

```sql
insert into public.mhc_staff (user_id)
select id from auth.users
where lower(email) = lower('your-staff-email@example.com')
on conflict do nothing;
```

Check **Table Editor → mhc_staff** for the resulting row. Staff credentials from the Airo server need to be provisioned in Supabase for this deployment. Previous Airo uploads and database records need a separate migration if you want to retain them here.

## 4. Enable the integration on Render

Push the extracted project files to the repository connected to your Render Static Site. In the site's **Environment** settings add these two public browser values, then deploy the new build.

```text
VITE_SUPABASE_URL=https://hlzjcmefkkcjpbkgqtyb.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_-GT6xMkeHvEPketHvbyJhw_N-l7JvIt
```

The build command stays `npm ci --include=dev && npx vite build`, and the publish directory stays `dist/client`. Keep both existing rules in this order with the **Rewrite** action.

| Source | Destination |
| --- | --- |
| `/airo-assets/images/pages/home/about` | `/assets/mh-about.webp` |
| `/*` | `/index.html` |

## 5. Run a pilot with a dummy document

1. Open a service page on `https://mhc-c5ug.onrender.com`, complete the form with fictitious information and upload a small dummy PDF.
2. Confirm that it appears in `/admin` after staff sign-in and that the file downloads correctly.
3. Confirm that an alert arrives in the test inbox and that its link opens the same case after sign-in.
4. Verify that a signed-out browser cannot retrieve the case or file. Uploads made with the wrong file content should fail.
5. If a case appears but no email arrives, check **Edge Functions → Logs** and Resend's email log. A rejected email leaves the case stored. A null `notification_sent_at` indicates that delivery was not confirmed by the function.

For the live rollout, verify a sending domain in Resend and replace the test sender and recipient in Supabase Secrets. Confirm both file retention and the policy for handling identity documents before accepting real client files. Review the bulk upload controls and spam protection against expected traffic as part of the rollout. Expired incomplete uploads are cleaned up as new submissions arrive. Completed documents remain private and are kept until your team applies its retention policy.

The browser test sender restriction applies to Resend's `onboarding@resend.dev` address. The inbox must match the account's signup email during testing.
