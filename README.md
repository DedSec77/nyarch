# nyarch

A terminal / cyberpunk IT forum. Programming, Linux, electronics, DevOps,
security and everything IT. Reddit-style posts and voting, profiles, friends,
and real-time private messages with photos and GIFs (Giphy).

```
 >_  ny[arch]   a terminal forum about IT
```

This repository contains two separate projects that share one Supabase backend:

- **Web app** — the React/Vite single-page application (`src/`). Hosted online.
- **Desktop client** — a native Tauri 2 wrapper (`src-tauri/`) for Linux and
  Windows that talks to the same database. Android support is planned.

Both connect to the same Supabase project, so accounts, posts and messages are
shared across web and desktop.

---

## Features

- Categories: Programming, Linux, Electronics, DevOps, Security, Hardware, Web, AI/ML
- Voting on posts and comments (hot / new / top sorting)
- Threaded comments, Reddit-style
- Images in posts, comments and messages
- Profiles: display name, `@username`, avatar, banner, description, post feed, friend count
- Friends: requests, incoming/outgoing, user search
- Real-time private messages (Supabase Realtime) with photos and GIFs (Giphy)
- Theme store: built-in themes (default, monochrome, amber CRT, synthwave),
  custom themes, and importing your own theme as JSON
- Terminal / cyberpunk design within the `#0b0b0d -> #2b2b2e` palette with
  neon accents, scanlines and TUI panels

---

## Tech stack

- Frontend: React + Vite + TypeScript + Tailwind CSS
- Backend: Supabase (PostgreSQL + Auth + Storage + Realtime), free tier
- GIFs: Giphy
- Desktop: Tauri 2 (Rust shell, system WebView)

---

## Project 1: Web app

The web app is the React/Vite SPA under `src/`.

### Local development

```bash
npm install
cp .env.example .env.local   # fill in your Supabase keys
npm run dev                  # http://localhost:5173
```

### Build

```bash
npm run build                # output in dist/
npm run preview              # preview the production build locally
```

### Hosting

The web app is a static SPA, so it runs on any static host or platform that
builds a Vite project (build command `npm run build`, publish directory `dist`).
Set the environment variables listed below in your host's dashboard. SPA
fallback routing must point all unknown routes to `index.html`.

---

## Project 2: Desktop client

The desktop client wraps the same frontend in a native window using the system
WebView (WebKitGTK on Linux, WebView2 on Windows). See `DESKTOP.md` for full
details. Quick reference:

```bash
npm run desktop:dev          # native window with hot reload
npm run desktop:build        # build installers into src-tauri/target/release/bundle/
```

Build output:

- Linux: `.deb`, `.rpm`, and `.AppImage`. On Arch the binary at
  `src-tauri/target/release/nyarch` runs directly without any package.
- Windows: `.msi` and `.exe` (build on Windows or via the included GitHub
  Actions workflow).

The Supabase keys are baked into the build the same way as the web app, so make
sure `.env.local` exists before building. Windows builds are produced by the
`.github/workflows/desktop-release.yml` workflow; add the same environment
variables as repository secrets.

---

## Supabase backend (shared, free tier)

1. Create a project at <https://supabase.com> (free tier).
2. Open the SQL Editor and run, in order:
   - `supabase/schema.sql` — tables, RLS policies, triggers, seed categories
   - `supabase/functions.sql` — RPC functions for the feed and voting
   - `supabase/storage.sql` — image buckets and their policies
   - `supabase/migrations/2026_comment_images.sql` — adds image support to
     comments and the `comment-images` bucket (run once on an existing database)
3. Project Settings -> API, copy:
   - `Project URL` into `VITE_SUPABASE_URL`
   - the `anon public` key into `VITE_SUPABASE_ANON_KEY`
4. Optional: Authentication -> Providers -> Email, disable "Confirm email" to
   sign in immediately after sign-up.
5. Realtime for messages is enabled by a line in `schema.sql`
   (`alter publication supabase_realtime add table public.messages;`).

The `anon` key is public by design; access is enforced by Row Level Security
policies in the database, not by hiding the key. Never put the `service_role`
(secret) key in the frontend or desktop client.

On the free tier the project sleeps after a week of inactivity; open the
dashboard to wake it.

### Giphy (optional)

The GIF picker works out of the box on a public demo key. For your own:

1. <https://developers.giphy.com/dashboard/> -> Create App -> API (HTML5).
2. Put the key in `VITE_GIPHY_API_KEY`.

---

## Environment variables

Copy `.env.example` to `.env.local` for local development, and set the same
variables in your host's dashboard and as GitHub Actions secrets for desktop
builds.

| Key | Value |
|-----|-------|
| `VITE_SUPABASE_URL` | your Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | your Supabase anon public key |
| `VITE_GIPHY_API_KEY` | optional, your Giphy key |

---

## Repository layout

```
src/                       # web frontend (shared with desktop)
  components/
    forum/                 PostCard, Comment
    layout/                Navbar, Sidebar, ConfigBanner
    messages/              ChatThread
    ui/                    Logo, Avatar, Icon, Modal, Spinner, VoteControl, GifPicker
  contexts/                AuthContext, ThemeContext
  hooks/                   usePosts, useMessages, useConversations
  lib/                     supabase, api, giphy, themes, utils
  pages/                   Home, Login, Post, Submit, Profile, Settings, Friends, Messages, ThemeStore
  types/
src-tauri/                 # desktop client (Tauri 2 Rust shell)
  Cargo.toml
  tauri.conf.json
  src/                     main.rs, lib.rs
  icons/                   generated app icons (desktop, mobile)
supabase/                  schema.sql, functions.sql, storage.sql, migrations/
.github/workflows/         desktop-release.yml (Windows + Linux installers)
DESKTOP.md                 desktop build and release guide
```

---

## Palette

| Token | Hex | Use |
|-------|-----|-----|
| `term-950` | `#0b0b0d` | background |
| `term-900` | `#151517` | panels |
| `term-850` | `#1b1b1d` | inputs |
| `term-800` | `#212124` | hover |
| `term-750` | `#262629` | borders / accents |
| `term-700` | `#2b2b2e` | borders |
| neon green | `#00ff9c` | primary accent |
| neon cyan | `#22d3ee` | links |
| neon magenta | `#ff2fb9` | GIF / special |

---

## License

MIT.
