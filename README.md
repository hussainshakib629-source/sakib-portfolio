# SAKIB — Premium 3D Personal Portfolio & Admin CMS

A production-ready, responsive 3D personal portfolio website and private single-administrator CMS built for **MOHAMMAD SHAHADAT HOSSEN SAKIB** with **HTML5, CSS3, Vanilla JavaScript, Three.js, GSAP, and Supabase** (PostgreSQL, Auth, Storage, Row Level Security).

---

## Project Structure

```text
/
├── index.html                  # Public 3D Portfolio Website
├── robots.txt                  # Search engine directives (disallows /admin/)
├── sitemap.xml                 # Public sitemap template
├── .env.example                # Reference environment variables (never commit real secrets)
├── .gitignore                  # Excludes local env overrides and build/OS files
├── README.md                   # Setup & deployment documentation
│
├── admin/
│   ├── index.html              # Protected Private Admin Dashboard (21 CMS modules)
│   ├── login.html              # Single-Admin Login & Password Reset
│   ├── admin-core.js           # Shared CRUD, Upload & Modal Helpers
│   ├── dashboard.js            # Overview KPIs & Admin Module Router
│   ├── profile.js              # Profile, Hero, About, Contact Info, Social Links
│   ├── skills.js               # Skills CRUD (0–100% validation, nullable)
│   ├── services.js             # Services CRUD
│   ├── projects.js             # Portfolio Projects + Multi-Image Gallery CRUD
│   ├── experiences.js          # Work Experience & Statistics Management
│   ├── education.js            # Education Management
│   ├── certificates.js         # Certificates Management
│   ├── testimonials.js         # Testimonials Management (auto-hidden when empty)
│   ├── messages.js             # Private Contact Messages Inbox
│   ├── media.js                # Centralized 5-Bucket Media Library
│   └── settings.js             # Theme Customizer, Navigation, SEO, General, Security
│
├── assets/
│   └── images/
│       ├── favicon.svg
│       └── profile-placeholder.svg
│
├── css/
│   ├── reset.css
│   ├── variables.css           # Sage Green & Ivory Design Tokens
│   ├── global.css
│   ├── components.css
│   ├── animations.css
│   ├── responsive.css
│   └── admin.css
│
├── js/
│   ├── config.js               # Public Supabase URL & Publishable Key config
│   ├── supabase.js             # Official @supabase/supabase-js v2 client
│   ├── api.js                  # PostgreSQL & Storage API layer
│   ├── auth.js                 # Single-admin authentication & session verification
│   ├── portfolio.js            # Dynamic public section renderers
│   ├── three-scene.js          # Performance-aware Three.js Hero 3D stage
│   ├── animations.js           # GSAP + IntersectionObserver + 3D CSS pointer tilt
│   ├── utils.js                # XSS escaping, URL sanitization, SVG icons, theme applier
│   └── app.js                  # Public entry point & contact form handler
│
└── supabase/
    ├── schema.sql              # Step 1: Tables, constraints, indexes, triggers, is_admin()
    ├── rls-policies.sql        # Step 2: Strict Row Level Security policies
    ├── storage-policies.sql    # Step 3: 5 Storage buckets & admin-only write policies
    └── seed.sql                # Step 4: Initial profile, settings, nav & 9 unset skills
```

---

## Step-by-Step Supabase Setup

### 1. Create a Supabase Project
1. Sign in to [Supabase](https://supabase.com) and create a new project.
2. Wait for the PostgreSQL database to finish provisioning.

### 2. Run SQL Scripts in Order
Open **SQL Editor** in your Supabase Dashboard and execute each file in this exact order:
1. `supabase/schema.sql` — creates all tables, triggers, indexes, `admin_users`, and `public.is_admin()`.
2. `supabase/rls-policies.sql` — enables RLS on every table and enforces public-published read vs. admin-only write + private `contact_messages`.
3. `supabase/storage-policies.sql` — creates the 5 buckets (`profile-images`, `project-images`, `certificates`, `cv-documents`, `general-media`) with MIME/size limits and admin-only upload/delete policies.
4. `supabase/seed.sql` — seeds the initial `SAKIB` profile, Sage Green & Ivory theme, default navigation, and the 9 core skills with `percentage = NULL` (no invented numbers).

### 3. Create the Single Administrator Account
1. Go to **Authentication -> Providers -> Email** and **disable public signups** ("Allow new users to sign up" = OFF) so visitors cannot register accounts.
2. Go to **Authentication -> Users -> Add User -> Create New User**.
3. Enter your administrator email and a strong password, and copy the created user's **UUID**.
4. In **SQL Editor**, authorize that exact user as the portfolio administrator:

```sql
INSERT INTO public.admin_users (user_id, email)
VALUES ('PASTE-YOUR-AUTH-USER-UUID-HERE', 'your-admin-email@example.com')
ON CONFLICT (user_id) DO NOTHING;
```

---

## Frontend Configuration

1. In Supabase Dashboard -> **Project Settings -> API**, copy:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **Publishable / anon key** (NEVER copy `service_role` into frontend files!)

2. **For local development**, create an untracked file `js/env.local.js` (already in `.gitignore`):

```js
window.__SAKIB_CONFIG__ = {
  SUPABASE_URL: 'https://your-project-id.supabase.co',
  SUPABASE_ANON_KEY: 'your-publishable-or-anon-key'
};
```

3. **For GitHub Pages (static deployment)**, update `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `js/config.js` with your **public** URL and **publishable** key only. Security is enforced server-side by Supabase Auth + PostgreSQL RLS + `admin_users`, never by hiding client config.

---

## Uploading Your Profile Photograph

1. Open `/admin/login.html` and sign in with your administrator email & password.
2. Go to **Profile Management**.
3. Upload your actual photograph under **Profile Photo** and click **Save Changes**.
4. Replacing the photo later automatically cleans up the previous file from `profile-images` storage.

---

## Local Verification

Serve the project over HTTP (ES modules require HTTP rather than `file://`):

```bash
# Using Python
python3 -m http.server 8080

# Or Node.js
npx serve . -l 8080
```

Then visit:
- Public site: `http://localhost:8080/`
- Admin login: `http://localhost:8080/admin/login.html`
- Admin dashboard: `http://localhost:8080/admin/`

---

## GitHub Pages Deployment

1. Push the repository to GitHub (verify `js/env.local.js`, `.env`, and any secret keys are NOT committed).
2. In GitHub **Settings -> Pages**, deploy from the root (`/`) of your `main` branch.
3. Update `robots.txt`, `sitemap.xml`, and `canonical_url` (in Admin -> SEO Settings) to match your live GitHub Pages URL.
4. Add your live GitHub Pages URL to Supabase **Authentication -> URL Configuration -> Site URL & Redirect URLs** so password reset links redirect cleanly.
5. Both `/` and `/admin/` use static `index.html` entry points, so direct navigation to `/admin/` and `/admin/login.html` works natively on GitHub Pages without SPA rewrite rules.
