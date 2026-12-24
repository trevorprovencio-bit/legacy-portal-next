# Cedar Grove Co-op · parent portal (Next.js)

A working prototype of a modern parent portal for homeschool co-ops, rebuilt in Next.js, React and Tailwind.
All names, families and data are made up.

**Live:** https://trevorprovencio-bit.github.io/legacy-portal-next/

## Run it

```bash
npm install
npm run dev      # http://localhost:3000/legacy-portal-next
npm run build    # static site in out/
```

The site is a static export, published to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.
To host at the root of a domain (for example on Vercel), set `NEXT_PUBLIC_BASE_PATH=""`.

## What's here

| Area | Routes |
| --- | --- |
| Parent portal | `/` Home, `/schedule`, `/calendar`, `/classes`, `/classes/[slug]` (23 classes), `/volunteering`, `/payments`, `/payments/checkout`, `/registration`, `/messages`, `/resources`, `/resources/charter-packet`, `/resources/handbook`, `/events`, `/lunch`, `/account`, `/sign-in` |
| Teacher | `/teacher`, `/teacher/attendance`, `/teacher/updates`, `/teacher/files`, `/teacher/payouts` |
| Admin | `/admin` (owner and volunteer coordinator views, calendar editor, teacher payouts, shift coverage, team and roles) |
| Phone | `/m`, `/m/schedule`, `/m/shift`, `/m/pay`, `/m/more` |
| Design | `/promos` |

The floating **All screens** button jumps to any of them.

## How the code is organized

```
src/
  app/                    one folder per route; pages are thin wrappers
  components/
    ui/                   shared kit: Button, ButtonLink, Card, Badge, Eyebrow, SegmentedToggle, Icon
    shell/                Sidebar (Tailwind + kit), All screens menu
    teacher/              the teacher screens
    boards/               the screens, ported from the clickable prototype
  lib/
    store.js            what the visitor has done so far, kept in this browser tab only
    family-bill.js, shifts.js, spring-catalog.js, class-data.js   sample data shared by several screens
    teaching.ts           updates, files, attendance and payouts: teachers change them, parent and admin screens read them
    file-store.ts         files teachers upload, kept in this browser only
    documents.js, files.js   sample documents, and the PDF, ZIP and calendar files
    routes.ts             every screen and its URL
    dc.js                 small base class the ported screens use for state
  app/globals.css         Tailwind and the design tokens (colors, radii, shadows)
  app/boards.css          styles carried over from the prototype, scoped per screen
scripts/port-prototype.mjs  the one-time port from the prototype (kept for reference)
```

**Design tokens** live in `globals.css` under `@theme`, so they work as Tailwind classes:
`bg-brand`, `text-ink-muted`, `border-line`, `rounded-card`, `shadow-card` and so on.

**Screens** in `components/boards/` were ported one-to-one from the prototype, so they still use inline
styles and keep their logic in a class (`class Component extends DCLogic`). They are normal React client
components: edit them directly. The Sidebar shows the target style, built only from Tailwind and the kit.

## Next steps

1. Move each screen onto the UI kit and Tailwind, starting with the top bar and Home.
2. Pull the mock data out of the screens into `src/lib/data/`, behind one typed API module.
3. Point that module at a real API over the co-op's existing SQL database.
4. Share components with a React Native app.
