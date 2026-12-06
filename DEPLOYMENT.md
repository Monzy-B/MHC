# Deploying MH Consultancy

## Render Static Site

Use the directory containing `package.json` as the root of the Render Static Site.

For the Render document intake, staff portal and email notifications, see [Supabase and Resend setup](SUPABASE_SETUP.md).

| Setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npm run build:render` |
| Publish directory | `dist/client` |
| `NODE_VERSION` | Keep your existing pin if it meets the `22.22.0` minimum. |
| `VITE_PUBLIC_URL` | `https://mhc-c5ug.onrender.com` |

Keep the existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` environment variables. The build prerenders the public pages, generates `/sitemap.xml` and opens crawling on the Render deployment.

After the new build succeeds, set these two Render rules in order. Choose **Rewrite** for both.

| Source | Destination |
| --- | --- |
| `/airo-assets/images/pages/home/about` | `/assets/mh-about.webp` |
| `/*` | `/app-shell.html` |

### Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console) and add a **URL prefix** property for `https://mhc-c5ug.onrender.com/`.
2. Choose the **HTML tag** verification method. Copy the value between quotes after `content=` in the verification tag.
3. In Render, add an environment variable named `GOOGLE_SITE_VERIFICATION` with that value and redeploy. You can do this with the first SEO deploy.
4. Wait until the deploy is live. Click **Verify** in Search Console and keep the verification variable in Render.
5. Open **Sitemaps**, enter `sitemap.xml` and click **Submit**. Confirm the sitemap report shows **Success**.
6. Use **URL inspection → Test live URL** on the homepage and `/services/work-permit`. Check that the rendered pages have their own title and content. Click **Request indexing** for the homepage and the main service pages. The sitemap covers the other service, country and package URLs.

After deployment, open [robots.txt](https://mhc-c5ug.onrender.com/robots.txt) and [sitemap.xml](https://mhc-c5ug.onrender.com/sitemap.xml) to verify that they return the expected text and XML. Refresh a destination page and `/admin/login`. Use a fictitious case and a dummy PDF for a full upload and notification check.

For local visibility, claim or verify the existing [Google Business Profile](https://business.google.com/) for MH Consultancy in Doha. Use the same business name, office address and phone as on the site, and add the live website URL.

When the company domain goes live, set `VITE_PUBLIC_URL` to the preferred HTTPS domain and rebuild. Add the new domain to Search Console and submit the new sitemap. Redirect old URLs to the equivalent paths on the new domain, and update the live origin and staff links in the Supabase Edge Function configuration.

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
