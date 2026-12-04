# rafifmuhmr — Personal Portfolio

A personal portfolio by Rafif, showcasing frontend development, UI/UX design, selected projects, and writing. Built with Next.js, TypeScript, and Bun, with English and Indonesian language support.

**Development status:** foundation stage. The header, footer, theme controls, language switcher, and local information widget are implemented. The homepage includes a bilingual introduction hero; selected projects and other portfolio sections are still in development; work, about, blog, and contact routes currently display localized coming-soon pages excluded from indexing.

[Instagram](https://www.instagram.com/rafifmuhmr) · [Threads](https://www.threads.com/@rafifmuhmr) · [LinkedIn](https://www.linkedin.com/in/rafifmuhmr) · [GitHub](https://github.com/rafifmuhmr)

## Features

- **Responsive navigation:** desktop navigation, a mobile menu, and a header that changes appearance on scroll.
- **Internationalization:** English and Indonesian routes at `/en` and `/id`, powered by next-intl. Language changes preserve the current path, query parameters, hash, and scroll position.
- **Light and dark themes:** system preference support, an animated theme icon, and a **D** keyboard shortcut outside text inputs.
- **Local information widget:** Banyuwangi location linked to Google Maps, a live 12-hour clock, the time difference relative to the visitor, and weather from OpenWeather.
- **Collapsible widget:** closed on initial load, with its open state preserved across language changes within the same page session.
- **Interface animations:** panel, clock, temperature, and weather icon transitions, with reduced-motion support.
- **Portfolio footer:** navigation, social profiles, asset credits, copyright, and an interactive halftone wordmark.
- **Scroll-to-top control:** positioned above the footer on desktop and beneath the Social section on mobile.
- **SEO foundation:** localized metadata, canonical and hreflang URLs, sitemap, robots, JSON-LD, static Open Graph cards, and preview indexing controls.
- **GitHub activity:** a five-year contribution calendar with year selection, horizontal scrolling, keyboard navigation, and validated server-side data fetching.
- **Typography:** Plus Jakarta Sans and JetBrains Mono, with ligatures disabled.

## Technology Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16.4.5, App Router, Turbopack |
| UI runtime | React 19.3 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Components | shadcn/ui, Nova preset with Base UI |
| Animation | Motion |
| Internationalization | next-intl |
| Themes | next-themes |
| Interface icons | Solar Icons; Lucide in selected UI components |
| Social brand icons | theSVG React |
| Flags | flag-icons |
| Weather | OpenWeather Current Weather API |
| Package manager | Bun 1.4.4 |
| Deployment target | Vercel |

See [`package.json`](./package.json) for dependencies and [`bun.lock`](./bun.lock) for resolved package versions. Cache Components are currently disabled in the Next.js configuration.

## Getting Started

### Prerequisites

- Git.
- Bun **1.4.4**, matching the `packageManager` field.
- A Node.js version compatible with Next.js 16. Node.js 22 LTS is a suitable baseline for development and deployment.
- Internet access during builds to download fonts through `next/font/google`.

### 1. Clone and install

```bash
git clone https://github.com/rafifmuhmr/rafifmuhmr-portfolio.git
cd rafifmuhmr-portfolio
bun install --frozen-lockfile
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Add your own OpenWeather API key to `.env.local`:

```dotenv
OPENWEATHER_API_KEY=your_openweather_api_key
```

| Variable | Purpose | Required |
| --- | --- | --- |
| `OPENWEATHER_API_KEY` | Fetches Banyuwangi weather on the server | Required for weather data; the page can render without it |

`.env.example` is a version-controlled template without secrets. `.env.local` contains local configuration and is ignored by Git. Keep the API key server-side: do not prefix it with `NEXT_PUBLIC_`.

Restart the development server after changing environment variables.

### 3. Start the development server

```bash
bun run dev
```

Open [localhost:3000](http://localhost:3000). Localized pages are available at [localhost:3000/en](http://localhost:3000/en) and [localhost:3000/id](http://localhost:3000/id).

## Available Commands

| Command | Description |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Create a production build |
| `bun run start` | Serve the production build |
| `bun run lint` | Run ESLint |
| `bunx tsc --noEmit --incremental false` | Check TypeScript types without generating JavaScript |

To preview a production build locally:

```bash
bun run build
bun run start
```

## Project Structure

```text
messages/
  en.json                    # English translations
  id.json                    # Indonesian translations
public/
  rafifmuhmr-logo.svg         # Portfolio logo
src/
  app/
    layout.tsx               # Global fonts and providers
    globals.css              # Theme tokens and global styles
    favicon.ico
    [locale]/
      layout.tsx             # Locale provider, header, footer, widget
      page.tsx               # Homepage; currently placeholder content
  components/
    home/                    # Location, clock, weather, widget animations
    layout/                  # Header, navigation, footer, social icons
    ui/                      # Project-owned UI components
    language-switcher.tsx
    theme-toggle.tsx
    theme-provider.tsx
    scroll-to-top.tsx
  config/
    location.ts              # Location, coordinates, time zone, Maps URL
    socials.ts               # Social profile URLs
  i18n/                      # next-intl routing and configuration
  lib/
    weather.ts               # Server-side weather fetching
    local-clock.ts           # Clock and time difference calculations
    utils.ts
  proxy.ts                   # Locale routing
```

## Customization

| Task | File |
| --- | --- |
| Edit homepage content | `src/app/[locale]/page.tsx` |
| Update translations | `messages/en.json` and `messages/id.json` |
| Update navigation links | `src/components/layout/header-navigation.ts` |
| Change location and time zone | `src/config/location.ts` |
| Update social profiles | `src/config/socials.ts` |
| Adjust theme tokens and typography | `src/app/globals.css` |
| Edit the header or footer | `src/components/layout/site-header.tsx` and `site-footer.tsx` |
| Change weather fetching behavior | `src/lib/weather.ts` |

Use semantic color tokens such as `background`, `foreground`, `muted`, and `border` to keep components consistent across themes. The brand accent is **#CE6B4E**. Sans typography is used for the interface, while mono typography is used for clock digits and temperatures.

### Weather and clock behavior

OpenWeather requests run on the server using the configured coordinates, Celsius units, and the active language. Fetching uses a **600-second revalidation interval** and a **5-second timeout**.

Revalidation does not mean the browser polls every ten minutes. The local clock updates every minute on the client; weather updates depend on server fetching and the Next.js cache. Missing API credentials or a failed request result in an unavailable-data state.

## Deployment

### Deploy to Vercel

1. Push the project to GitHub.
2. In Vercel, select **Add New → Project** and import the repository.
3. Select the **Next.js** framework preset and use the repository root as the root directory.
4. Set the Build Command to `bun run build`. The Install Command can be set to `bun install --frozen-lockfile`.
5. Add `OPENWEATHER_API_KEY` under **Environment Variables** for Production and, if needed, Preview deployments.
6. Deploy, then verify `/en`, `/id`, theme switching, mobile navigation, and weather data.

New or updated environment variables require a new deployment to take effect. Do not upload `.env.local` to the repository or Vercel.

References: [Git deployments](https://vercel.com/docs/git) · [Environment variables](https://vercel.com/docs/environment-variables).

## Pre-push Checks

```bash
bun run lint
bunx tsc --noEmit --incremental false
bun run build
git status --short
```

Ensure `.env.local`, `node_modules`, `.next`, and `.vercel` are not staged. Commit `bun.lock` and `.env.example` to keep project setup reproducible.

## Search and Social Previews

Production URLs are configured in `src/config/site.ts`. Update this value when moving to a custom domain. Optional Search Console verification uses `GOOGLE_SITE_VERIFICATION`.

See [`docs/seo-launch.md`](./docs/seo-launch.md) for indexing, metadata validation, link-preview checks, and performance measurement. Static share images can be regenerated with `bun scripts/generate-social-images.tsx`.

## Roadmap

- Add selected projects and the remaining portfolio sections beneath the hero.
- Replace the coming-soon work, about, blog, and contact pages with real content.
- Integrate a CMS and content management dashboard.
- Extend SEO metadata and the sitemap as real portfolio pages are published.

These items describe planned work and are not implemented features.

## Credits and Licensing

- **Typefaces:** [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono).
- **Interface icons:** Solar Icons by 480 Design, with CC BY 4.0 attribution.
- **Social brand icons:** [theSVG](https://thesvg.org/), through `@thesvg/react`.
- **Weather data:** [OpenWeather](https://openweathermap.org/).
- **Halftone wordmark:** adapted from Kedhareswer Naidu's component on 21st.dev.

See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for attribution details. Third-party assets remain subject to their respective licenses. A project-wide source code license has not yet been specified.

---

Crafted by [@rafifmuhmr](https://www.instagram.com/rafifmuhmr).


### GitHub activity data

The activity section reads `rafifmuhmr`’s public contribution calendar directly
from GitHub on the server. It offers the current calendar year and the previous
four years, with no third-party API or Next.js data cache. Requests have a
ten-second timeout and do not require an API token. Each response must contain
a complete January–December calendar, valid consecutive dates, and a daily sum
matching GitHub’s displayed total. Invalid or unavailable data produces an
explicit unavailable state rather than a sample graph, stale fallback, or fake
zero counts. GitHub itself determines which public contributions are visible.

The calendar uses dashboardcn Activity Heatmap, adapted to the project’s Base UI tooltips and UTC dates.
It retains the full returned date range, hides leading calendar padding, and
scrolls horizontally on narrow screens instead of dropping older weeks. The
initial scroll position shows the most recent activity. Dates are handled as
UTC calendar dates to avoid shifting days with the visitor's time zone.

### Private dashboard setup

Better Auth handles username and password sign-in, authenticator codes, and sessions.
Prisma stores auth data in a dedicated `portfolio_admin` schema in Supabase Postgres.
Sanity continues to manage portfolio content.

1. Create a Supabase project dedicated to dashboard auth. Enable SSL enforcement in
   Database settings. Keep `portfolio_admin` out of the Data API exposed schemas.
2. In `.env.local`, set `ADMIN_DATABASE_MIGRATION_URL` to the **Session pooler**
   connection string (port `5432`). Add `schema=portfolio_admin` and
   `sslmode=verify-full`. Configure the Supabase CA with `sslrootcert` if your
   client requires it. Run `bun run prisma migrate deploy` from the project root.
3. Create a dedicated login role with `CREATE ROLE portfolio_admin_app LOGIN;`.
   Set its password interactively in `psql` with `\password portfolio_admin_app`.
   Run the grants below as the migration role after the migration finishes.

```sql
GRANT USAGE ON SCHEMA portfolio_admin TO portfolio_admin_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  portfolio_admin."user", portfolio_admin."session", portfolio_admin."account",
  portfolio_admin."verification", portfolio_admin."twoFactor", portfolio_admin."rateLimit"
TO portfolio_admin_app;

DO $$
DECLARE
  auth_table text;
BEGIN
  FOREACH auth_table IN ARRAY ARRAY['user', 'session', 'account', 'verification', 'twoFactor', 'rateLimit']
  LOOP
    EXECUTE format(
      'CREATE POLICY admin_app_access ON portfolio_admin.%I FOR ALL TO portfolio_admin_app USING (true) WITH CHECK (true)',
      auth_table
    );
  END LOOP;
END $$;
```

4. Set `ADMIN_DATABASE_URL` to the **Transaction pooler** connection string (port
   `6543`) using `portfolio_admin_app.<project-ref>` and its password, with
   `sslmode=verify-full`. URL-encode the password. The Node Postgres driver
   verifies TLS using the Node.js trust store. If a custom CA is required, set
   `ADMIN_DATABASE_CA` to the PEM from Supabase Database settings.
5. Set `ADMIN_USERNAME` to your chosen lowercase username, `BETTER_AUTH_URL` to
   the exact origin you will sign in from, and `BETTER_AUTH_SECRET` to a random
   secret generated with `openssl rand -base64 48`. Set `ADMIN_BOOTSTRAP_EMAIL`
   locally to an email you control. Use a private terminal to create and enroll
   the single owner, then store the authenticator enrollment secret offline.

```zsh
read -rs 'portfolio_password?New admin password: '
printf '%s' "$portfolio_password" | bun run scripts/setup-admin.ts
unset portfolio_password
```

The setup script prints an authenticator URI, then asks for its current code.
Treat that URI like a password. Use a separate Supabase project and a separate
auth secret for development and production. For production enrollment, point the
local bootstrap configuration to the production project and use the production
auth secret. Keep the migration URL, bootstrap email, and initial `ADMIN_USERNAME` local.

On Vercel, set `ADMIN_DATABASE_URL`, `BETTER_AUTH_URL`,
and `BETTER_AUTH_SECRET` in Production. Add
`ADMIN_DATABASE_CA` if needed. Keep the public
portfolio available in Preview without these variables. Sign in at
`/desk/login` on the configured origin and confirm that a password and an
authenticator code are both required. Run new migrations locally before the
deployment that uses them.

Open **Account** from the dashboard sidebar to change the username or password.
The dashboard uses a dedicated single-owner database and requires that owner to
have verified two-factor authentication. After a username change, use the new
username for sign-in. Password changes revoke other sessions.
