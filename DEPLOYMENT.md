# Deploying MH Consultancy

## Render Static Site

Use the directory containing `package.json` as the root of the Render Static Site.

For the Render document intake, staff portal and email notifications, see [Supabase and Resend setup](SUPABASE_SETUP.md).

| Setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npx vite build` |
| Publish directory | `dist/client` |
| `NODE_VERSION` | Keep your existing pin if it meets the `22.22.0` minimum. |
| Redirects/Rewrites | Add a **Rewrite** from `/*` to `/index.html` for direct links and refreshes. |

Set the Supabase variables and deploy the backend from the setup guide to enable document submission and staff authentication on Render.

## GoDaddy Node.js hosting

This archive includes the website source and a prebuilt production app in `dist/`. Deploy the entire application to a GoDaddy hosting environment that runs Node.js 22.22.0 or newer. The production entry point is `dist/server.bundle.mjs`. Run `npm start` from the extracted application directory, or use the same entry point in your hosting app configuration. Set `NODE_ENV=production` and the `PORT` expected by the hosting proxy.

Uploading only `dist/client` or extracting this ZIP inside a static `public_html` folder cannot run the existing form, upload, or staff APIs. If your GoDaddy product is Airo AI Builder, ask GoDaddy how to deploy the modified export to your existing app and carry over its managed services.

## Existing production services

Keep the current application’s configuration and data when replacing its files.

- The app reads its MySQL connection from `$NOMAD_TASK_DIR/config.json` (default `/local/config.json`). Keep the existing `DATABASE.VALUE` configuration and database. Its fields are `HOST`, `PORT`, `USERNAME`, `PASSWORD`, and `NAME`.
- Keep the existing persistent, private, writable `/private/submissions` storage so staff can still access earlier uploads.
- Keep `BETTER_AUTH_SECRET` and the existing authentication configuration. The app reads `SITE_BASE_URL` for links in submission emails and `NOTIFICATION_RECIPIENT_EMAIL` for the notification address.
- Notifications use the Airo email gateway at `127.0.0.1:2525`. Confirm your hosting environment provides that gateway before switching over.

After deploying to a staging URL, confirm that a test enquiry reaches the staff portal, a test attachment opens there, and the notification email arrives. Then switch the live site to the new build.

To rebuild from source, run `npm ci` and `npm run build` from the extracted application directory.
