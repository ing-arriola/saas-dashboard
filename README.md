# Northstar

Multi-tenant analytics and billing dashboard for a small subscription business. Workspaces have members and roles, a customer book, MRR and churn over time, tickets, and an audit log.

Northstar is a portfolio project. It runs on free tiers: Neon Postgres and Netlify.

![Overview placeholder](docs/screenshots/overview.svg)

![Customers placeholder](docs/screenshots/customers.svg)

![Tickets placeholder](docs/screenshots/tickets.svg)

## Features

- GitHub sign-in with Auth.js, plus **Try the demo** for a seeded read-mostly workspace (no GitHub account required)
- Workspaces with owner, admin, and member roles
- Invite links (`/invite/[token]`), optional email lock, 7-day expiry
- Customers with search, status and plan filters, and pagination
- MRR, logo churn, active customers, and active users, with twelve months of charts
- Ticket create, update, and delete with Zod validation on the server
- Activity log for membership, ticket, customer, and workspace changes
- Settings for profile, workspace name, members, and workspace deletion
- Command palette (Cmd/Ctrl+K), dark mode, responsive sidebar, skeletons, and empty states
- Role checks and demo locks enforced in server actions

The demo workspace is **Helio**. Ticket creates and status updates are allowed so the product can be tried. Deletes, customer edits, invites, role changes, and workspace changes are rejected. The canonical seed is restored the next time someone uses **Try the demo**, and from **Reset demo data** in the banner.

## Architecture

```mermaid
flowchart LR
  browser[Browser]
  netlify[Netlify Next.js runtime]
  auth[Auth.js v5]
  github[GitHub OAuth]
  demo[Demo sign-in]
  drizzle[Drizzle ORM]
  neon[(Neon Postgres)]

  browser --> netlify
  netlify --> auth
  auth --> github
  auth --> demo
  netlify --> drizzle
  drizzle --> neon
```

Server Components read the workspace. Mutations go through Server Actions, which check the session, the membership role, and whether the workspace is the demo.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Drizzle ORM, Neon Postgres, Auth.js v5, Zod, Recharts, Vitest, Playwright.

## Local development

Requirements: Node.js 22, a Postgres database (Neon, or local Postgres).

```bash
npm install
cp .env.example .env.local
# fill DATABASE_URL and AUTH_SECRET at minimum
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000/login](http://localhost:3000/login) and choose **Try the demo**.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest. The database integration test runs when `DATABASE_URL` is set |
| `npm run test:e2e` | Playwright smoke tests against `npm start` |
| `npm run db:generate` | Create a Drizzle migration from the schema |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Upsert the Helio demo workspace |

## Environment variables

Copy `.env.example` to `.env.local`. Never commit real values.

| Variable | Where it is read | Notes |
| --- | --- | --- |
| `DATABASE_URL` | App runtime (`pg` pool) | Neon **pooled** URL. The host contains `-pooler`. |
| `DATABASE_URL_UNPOOLED` | `drizzle-kit migrate` | Neon **direct** URL, no `-pooler`. Falls back to `DATABASE_URL`. |
| `AUTH_SECRET` | Auth.js | Long random string. `openssl rand -base64 32` |
| `AUTH_GITHUB_ID` | GitHub provider | OAuth App client id. Omit both GitHub vars to hide GitHub sign-in. |
| `AUTH_GITHUB_SECRET` | GitHub provider | OAuth App client secret |
| `AUTH_URL` | Auth.js | Public origin, no trailing slash |
| `AUTH_TRUST_HOST` | Auth.js | Set to `true` on Netlify |

On Netlify, set every variable for **both Builds and Functions**. `DATABASE_URL` and `AUTH_*` are read at runtime. Migrations run during the build and prefer `DATABASE_URL_UNPOOLED`.

### GitHub OAuth callback URL

```text
{AUTH_URL}/api/auth/callback/github
```

Examples:

- Local: `http://localhost:3000/api/auth/callback/github`
- Netlify: `https://<site-name>.netlify.app/api/auth/callback/github`

Create the OAuth app at [github.com/settings/developers](https://github.com/settings/developers). Homepage URL can be the same origin as `AUTH_URL`. The app requests the user's email. The demo sign-in does not use this app.

## Deploy

Hosting is Netlify plus Neon. Do not use any other app publisher for this repo.

1. Create a Neon project on the free plan. Copy the pooled connection string into `DATABASE_URL` and the direct string into `DATABASE_URL_UNPOOLED`.
2. Create a GitHub OAuth app with the callback URL above, using the Netlify site origin you expect (`https://<site-name>.netlify.app` or your custom domain).
3. Generate `AUTH_SECRET`.
4. In Netlify, import this GitHub repo. Build settings come from `netlify.toml`: `npm run db:migrate && npm run build`, publish directory `.next`, Node 22. `netlify.toml` declares `@netlify/plugin-nextjs` (no version pin). That plugin is required: without it Netlify publishes `.next` as static files and every route returns 404.
5. Add the environment variables for Builds and Functions, then deploy.
6. Open `/login` and use **Try the demo**. The first demo sign-in seeds Helio if the tables exist. You can also run `DATABASE_URL=... npm run db:seed` once from your machine.

`netlify.toml` runs migrations on every build. The seed only writes the Helio demo ids and removes extra rows inside that workspace.

## Tests and CI

GitHub Actions (`.github/workflows/ci.yml`) runs on pull requests and on `main`: lint, typecheck, Drizzle migrations against a Postgres 16 service container, Vitest, production build, and Playwright smoke tests.

## Authorization

| Action | Member | Admin | Owner | Demo workspace |
| --- | --- | --- | --- | --- |
| Read analytics, customers, tickets, activity | yes | yes | yes | yes |
| Create and update tickets | yes | yes | yes | yes |
| Delete tickets, edit customers | | yes | yes | blocked |
| Invite and manage members | | yes | yes | blocked |
| Rename workspace | | yes | yes | blocked |
| Delete workspace | | | yes | blocked |

Admins can change and remove members. They cannot change the owner. Invites can be admin or member, not a second owner.
