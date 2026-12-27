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
| Parent portal | `/` Home, `/schedule`, `/calendar`, `/classes`, `/classes/[slug]` (23 classes), `/volunteering`, `/sign-ups`, `/payments`, `/payments/checkout`, `/registration`, `/messages`, `/resources`, `/resources/charter-packet`, `/resources/handbook`, `/events`, `/lunch`, `/absence`, `/account`, `/sign-in`, `/join` |
| Teacher | `/teacher`, `/teacher/attendance`, `/teacher/updates`, `/teacher/files`, `/teacher/payouts` |
| Admin | `/admin` (owner and volunteer coordinator views, calendar editor, teacher payouts, shift coverage, team and roles) |
| Check-in | `/check-in`, for an iPad at the coordinator desk. Parents tap their name when they arrive and leave. The office sees it under Shift coverage. |
| Phone | Every page works on a phone. `/more` is the phone menu. Old `/m/…` links forward to the matching page. |
| Design | `/promos` |
| Guided demo | `/demo`, a two-minute click-through to share. `/demo?step=3` opens it at one moment |

The floating **All screens** button jumps to any of them.

## How the code is organized

```
src/
  app/                    one folder per route; pages are thin wrappers
  components/
    ui/                   shared kit: Button, ButtonLink, Card, Badge, Eyebrow, SegmentedToggle, Icon
    shell/                Sidebar and phone tab bar (Tailwind + kit), All screens menu, Keys.tsx (skip link, Escape and arrow keys)
    teacher/              the teacher screens
    demo/                 the guided demo: steps.ts is the script, GuidedDemo.tsx plays it over the real screens
    boards/               the screens, ported from the clickable prototype
  lib/
    data/                 the co-op's data: the one place screens get it from (see below)
    store.js              what the visitor has done so far, kept in this browser only
    family-bill.js, shifts.js, spring-catalog.ts, families.ts, co-op-dates.ts   what screens work out from that data
    demo.ts               keeps what happens in the guided demo apart from the normal sample data
    who.ts, new-family.ts   who is signed in, and a new family's first days
    approval.ts           office approval for new families, switched on or off in Admin > Registration setup
    teaching.ts           updates, files, attendance and payouts: teachers change them, parent and admin screens read them
    file-store.ts         files teachers upload, kept in this browser only
    helping.ts            today's check-ins, sign-up sheets and year-long jobs
    documents.js, files.js   opening documents, and making PDF, ZIP and calendar files
    routes.ts             every screen and its URL
    dc.js                 small base class the ported screens use for state
  app/globals.css         Tailwind and the design tokens (colors, radii, shadows)
  app/boards.css          styles carried over from the prototype, scoped per screen
scripts/port-prototype.mjs  the one-time port from the prototype (kept for reference)
```

**Data** comes from `src/lib/data/`. Screens and the modules in `lib/` read one object, `coop`, from `data/index.ts`.
`data/types.ts` says what is in it, and `data/sample/` holds the made-up values. To use a real API:

1. Build an object of the same `CoopData` type from the API's answers and export it as `coop` in `data/index.ts`.
   Screens read it while they render, so it has to be loaded before the first screen shows.
2. Send changes (payments, sign-ups, admin edits) to the API from `store.js`, which keeps them in the browser for now.

Two things are still worked out from the data instead of listed in it: class rosters and teachers' payout amounts, both
in `teaching.ts`. The banner examples on `/promos` are a design sheet and keep their own text.

**Class photos** are free Unsplash photos in `public/img/classes/`, matched to classes in `data/sample/class-photos.ts`.

**Keyboard and screen readers.** `Keys.tsx` handles the shared parts. A button that opens a small pop-up needs `data-pop`
and `aria-expanded`, with the pop-up inside the same parent. Tabs and radio choices need `role="tab"` or `role="radio"`
in a `tablist` or `radiogroup`, with `tabIndex={0}` only on the chosen one. Phone confirmations use `components/Sheet.tsx`.

**Design tokens** live in `globals.css` under `@theme`, so they work as Tailwind classes:
`bg-brand`, `text-ink-muted`, `border-line`, `rounded-card`, `shadow-card` and so on.

**Screens** in `components/boards/` were ported one-to-one from the prototype, so they still use inline
styles and keep their logic in a class (`class Component extends DCLogic`). They are normal React client
components: edit them directly. The Sidebar shows the target style, built only from Tailwind and the kit.

## Next steps

1. Move each screen onto the UI kit and Tailwind, starting with the top bar and Home.
2. Point `src/lib/data/` and `store.js` at a real API.
3. Share components with a React Native app.
