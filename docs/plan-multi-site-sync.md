# Plan: multi-site sync and a head-office dashboard

Status: proposal, December 2026. Nothing here is built yet.

## Goal
A chain can run KC on every tablet in every site, and head office sees all of it in one place:
- Tablets at the same site share records and live state (spits, cooling timers, stock counts).
- Every record is copied to the cloud within seconds of being made, so a lost tablet loses nothing.
- Area managers and head office see every site's day on one dashboard: what's done, what's overdue, what failed and what was done about it.
- Head office sets the kitchen set-up once and pushes it to sites.

## What must not change
These are why KC is good on the line. Sync has to fit around them.
1. **Works with no internet.** The tablet stays the source of truth for its own day. Wi-Fi drops in kitchens all the time; nothing may wait on the network.
2. **Instant taps.** A reading saves locally in about 3 ms, as now. Sending happens in the background.
3. **One file, no build step.** The app stays one HTML file. No framework, and no client library unless it earns its place.
4. **Records you can prove.** Sealing must survive several tablets writing at once, and the cloud copy must be provably the same as what the tablet wrote.

## Recommended backend: Supabase (London region)
| Option | For | Against |
|---|---|---|
| **Supabase** (recommended) | Postgres (SQL makes the dashboard easy), built-in sign-in, row-level security so each site only sees its own data, London region (eu-west-2), open source so it can be self-hosted later | Another account and bill to manage |
| Firebase / Firestore | Offline sync built in | Google lock-in; reporting across sites is harder without SQL |
| Own server (Node + SQLite on a VPS) | Full control, cheapest at scale | We'd write auth, security and backups ourselves |
| Cloudflare Workers + D1 | Very cheap, fast | Auth and permissions are custom work |

**Cost.** The free tier has a 500 MB database. Free projects pause after a week of inactivity and have no backups, so it's fine for a pilot, not for production. Pro is $25 a month with 8 GB included, then $0.125 per GB. A busy site makes about 22,000 records a year, roughly 10 to 15 MB in Postgres. So 8 GB holds about 500 site-years, and 50 sites cost about $25 a month for many years. Check the current figures on [supabase.com/pricing](https://supabase.com/pricing) before committing.

**No client library.** Supabase exposes the database as a plain REST API (PostgREST). KC can sync with `fetch`, the same way the email backup works, so the app stays one file with no dependencies.

## How sync works
### Records: append-only, so no conflicts
Records are never edited, only added. The only later changes are a corrective action or a void, which carry their own name and time. That makes sync simple and safe:
- **Push.** Each tablet keeps an *outbox*: the records it hasn't sent yet. They're already tracked by the per-record signature used for saving. When online, it sends them in batches with an upsert on `id`, so sending twice does no harm.
- **Pull.** Every 30 seconds while the app is open (and immediately on opening), the tablet asks for its site's records with `received_at` later than the last one it has. Polling is simple and survives bad Wi-Fi. Realtime push can come later.
- **Later changes.** For an action or a void, the newest timestamp wins, field by field. Two people can't both void the same record in a way that matters: the first void stands and the second is shown as already voided.

### Seals with several tablets
Today there is one chain of seals per tablet. With several tablets per site, each **device keeps its own chain**: each record carries `device_id` and the previous seal on that device. The server checks each device's chain as records arrive and rejects any record that breaks it. Each night the server also seals the whole site: a fingerprint of every device's latest seal, stored and emailed to the records address. After that, not even a head-office admin can quietly edit a past record without it showing.

### Shared live state
Some things are state, not records: rotisserie batches on the spits, running cooling timers, stock counts while ordering, and settings.
- **Spits and cooling** become *derived from records*. A batch is its load, cook, hold and discard records, so it syncs as records and two tablets always agree. This is the biggest code change in the app, and it also simplifies it.
- **Stock counts and the order in progress:** last write wins per item, with who and when shown ("Tom counted 3 at 15:02").
- **Settings:** one versioned document per site. Head office can lock fields (the fridge list, check times, limits) so a site can't change them.

### Clocks
Tablet clocks drift and get changed. Every record keeps the tablet's time (what the chef saw) and gets the server's `received_at`. The dashboard flags any device whose clock is more than 5 minutes out.

## Who signs in, and how
Kitchen tablets are shared, so staff shouldn't need email accounts.
- **Tablets are enrolled, not logged in.** A manager taps **Connect this tablet** in Settings and types a 6-digit code from the dashboard (valid for 10 minutes). The tablet gets a device credential that can only read and write its own site. A lost tablet is switched off from the dashboard in one click.
- **Staff** keep picking their name, as now. An optional **4-digit PIN per person** makes sign-offs attributable for sites that want it.
- **Managers and head office** sign in to the dashboard with their work email (a magic link). Microsoft or Google single sign-on can come later.

| Role | Sees | Can change |
|---|---|---|
| Kitchen tablet | Its own site | Add records, actions and voids at its site |
| Site manager | Their site | Site settings (unless locked), staff, enrolling tablets |
| Area manager | Their sites | Read everything; add notes |
| Head office admin | All sites | Templates, locks, sites, users |

Row-level security in Postgres enforces this, so even a modified app can't read another site's data.

## The head-office dashboard
A second page, `dashboard.html`, in the same repo and on GitHub Pages, in the same design language as KC.
1. **Today across the estate.** Every site as a row: checks done (`41/48`), overdue, failures without a corrective action, last sync time, seal status. Sorted worst first.
2. **Exceptions feed.** Every out-of-range reading, missed check and void across all sites, live, with what was done.
3. **Site drill-down.** The same Today, Temps and Records views as the tablet, read-only.
4. **Inspector pack for any site**, built server-side for 7, 30 or 90 days.
5. **Trends.** Wastage in £ by site and week, fridge failures by unit (catches a dying fridge early), delivery temperature failures by supplier.
6. **Templates.** Build a kitchen set-up once (the existing set-up file format), push it to many sites, and lock fields.
7. **Alerts.** Email the site manager when a critical check is missed (no AM fridge temps by the planned time plus 1 hour, or a failure with no action after 30 minutes), plus a daily summary to area managers. These run as scheduled server functions.

## Data model (Postgres)
```
orgs(id, name)
sites(id, org_id, name, timezone, template_id)
users(id, email, name)                      -- dashboard users only
memberships(user_id, org_id, site_id null, role)
devices(id, site_id, name, enrolled_by, enrolled_at, revoked_at, last_seen_at, clock_skew_ms)
records(id pk, site_id, device_id, ts, received_at, kind, user_name,
        body jsonb, h, prev_h,               -- sealed content and per-device chain
        action, action_by, action_ts, void jsonb)
site_settings(site_id pk, version, body jsonb, locked text[], updated_by, updated_at)
stock_counts(site_id, item_id, on_hand, by, at)
nightly_seals(site_id, day, root, devices jsonb)
templates(id, org_id, name, body jsonb)
```
Indexes on `(site_id, received_at)` for sync and `(site_id, ts)` for the dashboard.

## Build in phases, each one usable on its own
Each phase ends with something you can test in a real kitchen, and the app keeps working offline throughout.

| Phase | What you get | Size |
|---|---|---|
| **0. Set-up** | Supabase project in London, schema, row-level security, a test org with 2 sites | Small. Needs you to create the account |
| **1. Cloud backup** | Tablets enrolled by code, every record pushed within seconds, device chains checked by the server. Replaces the email backup for connected sites | Medium |
| **2. Tablets share a site** | Pull from other tablets; spits and cooling derived from records; shared stock counts; settings sync | Large (the spits and cooling rewrite) |
| **3. Dashboard (read-only)** | Estate overview, exceptions feed, site drill-down, inspector pack for any site | Medium |
| **4. Head-office control** | Templates pushed to sites, locked fields, alerts by email, roles, optional staff PINs | Medium |
| **5. Pilot hardening** | Tests: three tablets offline for a day and then syncing, clock skew, a lost tablet, 50 sites × a year of data, a security review, a data-protection impact assessment. Then a pilot at 2 or 3 sites | Medium |

Phases 1 and 3 together already make a strong demo for management: every site's records safe in the cloud, and a live head-office view.

## Testing approach
- **Simulated estate.** A script creates an org with N sites and a year of records each (as in the long-term test), so the dashboard is built against realistic volume.
- **Several tablets in one browser.** Separate browser profiles act as separate devices, so pairs and threes can be scripted: one offline for hours, both editing the same item, clocks set wrong.
- **Never lose a record.** For every scenario, check the cloud and every tablet end up with exactly the same records and every device chain verifies.

## Data protection
- Staff names and sign-offs are personal data. The data stays in the UK region, the company is the controller and Supabase the processor (it publishes a data processing agreement).
- Retention is a setting per org (for example 2 years), with automatic deletion after that.
- Every dashboard view and export is logged.

## Risks
| Risk | How we handle it |
|---|---|
| Rewriting spits and cooling breaks something chefs rely on | Do it behind a switch, run both side by side on test tablets, keep the current behaviour until it matches |
| Bad Wi-Fi makes sync flaky | The outbox retries for as long as needed; the app never waits on sync; the dashboard shows each site's last sync time |
| Supabase outage or price change | Tablets carry on offline; it's open-source Postgres, so it can be moved or self-hosted |
| The public API key in the app | It's designed to be public; row-level security and device credentials are what protect the data |

## Decisions needed before Phase 0
1. **Backend:** Supabase (recommended) or another option.
2. **Who owns the account:** you personally for the pilot, or the company from the start.
3. **Pilot sites:** which 2 or 3, and how many tablets each.
4. **Staff PINs:** on from day one, optional, or later.
5. **Dashboard sign-in:** magic-link email to start, or straight to Microsoft or Google single sign-on.
