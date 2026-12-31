# DISTROPHY.0SIZE — Telegram shop + admin panel

## Files in the GitHub root
- `index.html`, `styles.css`, `app.js`, `config.js`, `admin.html`, `admin.js`
- `app.js` includes the currently supplied archive product photos as an offline fallback.
- `backend/supabase/schema.sql` and `backend/supabase/seed.sql` are setup scripts, not website files.

## What this implementation includes
- Telegram Mini App storefront.
- Private admin panel opened inside Telegram at `admin.html`.
- Product create/edit/archive, status and price updates, multi-photo uploads; owner-only administrator allowlist management.
- Order request creation and admin order status updates.
- Public catalog is loaded from the backend when configured; existing local catalog remains a fallback.
- Telegram `initData` is verified server-side by the Edge Function; admin rights come from `admin_users`.

## Important: backend must be configured before live admin features work
The frontend files alone cannot securely store products, orders or admin permissions. Deploy the Supabase backend before using the admin panel.

### 1. Create Supabase project
Create a project in Supabase. In SQL Editor, run `backend/supabase/schema.sql`, then `backend/supabase/seed.sql`.

### 2. Set server secrets
In Supabase Edge Function secrets, set:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TELEGRAM_BOT_TOKEN` (token of the store bot)

Never put the bot token or service-role key into `config.js`, GitHub, or browser JavaScript.

### 3. Deploy the Edge Function
Deploy `backend/supabase/functions/api/index.ts` as an Edge Function named `api`.
The function URL will look like:
`https://YOUR_PROJECT_REF.supabase.co/functions/v1/api`

### 4. Configure the frontend
Edit `config.js` and set:
`window.DISTROPHY_API_URL = 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/api';`

Commit and push `config.js` with the public function URL only.

### 5. Add the owner Telegram ID
Find the numeric Telegram user ID of the owner (not the @username). Insert it in SQL Editor:
```sql
insert into public.admin_users (telegram_id, display_name, role)
values (YOUR_NUMERIC_TELEGRAM_ID, 'Store owner', 'owner');
```
Only add trusted admins. Never use a Telegram username as an authorization credential.

### 6. Telegram setup
Set the Mini App URL to the deployed storefront URL. The admin panel is served from the same GitHub Pages site at `/admin.html`.
Open the shop inside Telegram; once the server confirms the account is an admin, an `ADMIN` link appears in the header. The panel itself independently verifies admin access.
For a dedicated bot menu entry, configure a second menu button/web app link to the same site's `/admin.html` URL if your bot setup supports it. The admin page is still protected by server-side Telegram signature validation and the allowlist.

## How to manage products
Open the Mini App in Telegram → ADMIN → add/edit products → upload photos → save.
The public catalog refreshes from the database on app open and polls for changes about every 20 seconds while visible. The browser cart/favorites remain local to each customer's device.

## Orders and payment
The checkout creates a pending order request and opens the seller chat with an order reference. This implementation does NOT charge cards or process payments. Payment and delivery are confirmed by the seller. Do not collect card data in this app.

## Before production launch
- Configure a restrictive CORS allowlist for your exact storefront domain.
- Add rate limiting and monitoring.
- Add admin invitation/removal workflows and audit logs.
- Test on a private staging bot and test products before live launch.
- Review applicable privacy, consumer, tax and data-retention requirements.
