# Sumay Coffee Club — developer context for Claude Code

Sumay is a mobile-first PWA to discover cafés, decide where to go, send a café invitation to a friend, and collect a bean for every visit (ten beans = a cup). Born in Quito, expanding to Paris. Live at www.sumayclub.app. Currently in beta with a waitlist.
Product/marketing context lives in `docs/PRODUCT.md`. Read that first for the "why".

## Stack
- React 19 + Vite 8, React Router 7, Tailwind CSS 4 (`@tailwindcss/vite`), vite-plugin-pwa
- Supabase (auth via email magic link / 6-digit OTP; tables: `profiles`, `visitas`, `favoritos`, `recuerdos`, `cafeteros`, `invitaciones`, `waitlist`)
- Libraries: `page-flip` (swipe book), `canvas-confetti`, `html-to-image` (share image), `@phosphor-icons/react`
- Page views: Vercel Web Analytics (`<Analytics />` in `main.jsx`, cookieless; turn it on in the Vercel project's Analytics tab).
- Deploy: Vercel, auto-deploys on push to `main`. SPA rewrite in `vercel.json` (it skips `/api/`).
- Email: Resend, domain `sumayclub.app` verified (eu-west-1). `api/welcome.js` (Vercel function) sends the "You're on the list" email (`api/_lib/welcomeEmail.js`; the early-access email with the "Try the app" link to `/members` is `api/_lib/accessEmail.js`, not sent by anything yet; shared layout in `emailLayout.js`; preview with `node scripts/preview-welcome.mjs welcome|access en|es`); `lib/waitlist.js` calls it for every new address. Needs `RESEND_API_KEY` in the Vercel project's env vars; without it the function answers 503 and nothing is sent.

## Run
- `npm run dev` (needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`; without them the app crashes on boot. For UI-only work, dummy values like `http://127.0.0.1:9` / `dummy` are enough)
- `npm run build`, `npm run lint`. No test suite. Verify UI with Playwright/screenshots.
- Lint has older errors in files you did not touch (set-state-in-effect rules); do not treat them as regressions, but do not add new ones.

## Layout
- `src/App.jsx`: two worlds. Standalone pages `/landing` (`pages/ComingSoonV2.jsx`: one idea per screen — the name, then the pitch alone, then the café screen in a phone (`CafeScreenMock.jsx`), three short steps, the first Paris cafés as a carousel, the request box and the footer, plus a floating request button; pieces live in `ComingSoonSections.jsx`; `components/RequestBox.jsx` writes to the waitlist; the previous version is at `/landing-old` and the first full landing at `/landing-full`; `/landing-v2` redirects here), `/members` (the door for members: an Enter button that opens `/?app=1`; there is no access code yet, anyone can use it), `/quiz`, `/privacy` (own CSS, light/dark theme, no app shell) and `AppShell` for everything else (bottom nav, textured background per route).
- App navigation is three tabs: **Discover** (one feed at `/` for the installed app; in a browser `/` redirects to `/landing` until that browser has entered the app (installed app, `/?app=1`, the Enter button on `/members`, or any app screen like `/map`), then it remembers it in localStorage `sumay_in_app`; `/?landing=1` forgets it — `HomeGate` in App.jsx: filters and curated shelves from `lib/shelves.js` with "See all" at `/shelf/:id`, then a "Can't decide?" card with Swipe (`/decidir/swipe`, the book: built sideways and turned a quarter turn so you swipe up to turn the page; own swipe handler, page-flip mouse events are off) and Random (`/decidir/aleatorio`: tap the die or shake the phone, `lib/useShake.js`), then the endless Journey: `components/JourneyFeed.jsx`, slurp cards from `data/journey.js` joined by a dashed line, reader at `/journey/:id` that types itself line by line; `/decidir` and `/journey` redirect to `/`), **Map** (`/map`, full-screen map with a round chip showing stamped/total that toggles My Paris (`?mode=mine`); credits fold into a small i: `components/ParisMap.jsx` is the older drag/pinch hand-drawn parchment map of Paris with an X for every Paris café in `cafes.json`, an olive wax stamp for visited ones, pins that cluster into a numbered badge when too close, a café card with Invite / Been here / Details / Directions; no scratch fog; geometry in `lib/parisMap.js` from the real Paris boundary in `data/parisOutline.js`, with a hand-placed Seine; the default map is MapLibre GL (`components/MapLibreMap.jsx`), OpenFreeMap vector tiles repainted as parchment at runtime by `lib/parchmentStyle.js`, falls back to a boundary+Seine style, `&offline=1` forces the fallback; the hand-drawn SVG map (`components/ParisMap.jsx`) is used when the device has no WebGL or with `/map?engine=classic`; pins/decor are shared via `MapPins.jsx` and `MapDecor.jsx`; maplibre is lazy-loaded and its worker URL is set with `setWorkerUrl` for Vite), **Beans** (`/beans`, `pages/Beans.jsx`: the profile on top (`ProfileHead` in `pages/Perfil.jsx`: name, coffee friends, favourites, sign in/out), then the Collect body (`CollectBody` in `pages/Collect.jsx`: the card, souvenirs, a My Paris preview and the by-neighborhood list), then an Invitations section (`InviteBody` in `pages/Invite.jsx`: next plan, New invitation → `/invite/new` → `/invitacion/:id/setup`, then Received / Sent / Past). `/perfil`, `/collect` and `/invite` redirect to `/beans`; the unread badge of received invitations sits on the Beans tab; there is no profile avatar any more).
- City: `lib/city.js` (`useCity`, `useCityCafes`) + `context/CityContext.jsx` + `components/CitySwitch.jsx`; Paris is the default, choice kept in localStorage `sumay_city`. Discover, Swipe, Random, Shelves, Invite picker and Collect neighborhoods list only the chosen city's cafés; the Map tab is Paris only. Screens that look up a café by id still use all of `cafes.json`.
- Scratch-to-collect: `VisitasContext` sets `fresh` when a visit is added; `components/CollectReveal.jsx` (in AppShell) reuses the landing's playable card (`ScratchCard` + `lib/scratchCard.js`, `single` mode, styles in `components/scratchCollect.css` copied from landing.css under `.scx`): scratch the foil, the bean pops out and flies into its slot on the burlap card. If you change the card's CSS in landing.css, mirror it in scratchCollect.css.
- Other screens (`src/pages`): CafeDetalle, Seleccionados, Cafeteros, InvitacionSetup, InvitacionPage (the receiver's scratch-the-stamp reveal), Login.
- Data: `src/data/cafes.json` (3 Quito + 3 Paris cafés; each has `ciudad`, and Paris ones have `lat`/`lng`, `direccion`, and `coordsApprox: true` where the coordinates were estimated from the street number), contexts in `src/context` (Visitas, Invitaciones, Usuario, Auth, Cafeteros, Recuerdos, Favoritos). Anonymous users use localStorage; signed-in users use Supabase.
- Key components: `components/invitation/` (envelope reveal + landing demo), `components/LoyaltyCard.jsx` (+ `lib/beanArt.js` 3D bean/cup SVG), `components/ScratchCard.jsx` + `lib/scratchCard.js` (landing's playable card), `components/BottomNav.jsx` (4 tabs), `components/AppHeader.jsx` + `AvatarButton.jsx` + `Segmented.jsx` (shared header, profile avatar, iOS-style switch), `lib/parisMap.js` (placeholder Paris outline), `lib/plans.js` (next plan / past helpers).

## Design system
- Fonts (bundled via `@fontsource`, no CDN): Bricolage Grotesque = headings (`font-display`), Geist = body/UI (`font-sans`, default), Parisienne = rare handwritten note (`font-hand`). Scoped exceptions: Cormorant Garamond + Pinyon Script only inside the invitation letter, Finger Paint only on the landing card's crayon label. Do not add new families.
- Rule: text under ~14px uses Geist, not Bricolage.
- Colors: espresso browns (`#2a1a10`, `#3d2b1f`, `#6b4c3b`), cream/beige (`#f5f0e8`), single brand accent lime `#b8d04a`. Invitation letter is dark green with gold hairlines; envelope is cream silk with an olive wax stamp.
- Touch targets: 44px minimum (use `min-h-11`, or a `before:` pseudo-element to extend the hit area without changing the look). Respect `env(safe-area-inset-*)`.
- Always honor `prefers-reduced-motion`.

## Language
- Landing, quiz, privacy and the invitation flow are English. The rest of the app UI is still Spanish (Ecuadorian tone: "cafecito", "Pa trabajar"). Translating the app is an open decision, not done.

## Things that bite
- Invitation page locks body scroll (position fixed). It must stay a fixed scene; scratch uses a larger invisible touch pad.
- The share image captures only `.iv-letter`; the letter carries its own SVG `<defs>` so the export keeps the gold frame and stamp. Keep that when editing it.
- Landing CSS (`.sl h1/h2/p`) can leak into embedded components. Use `div`s and class selectors in anything embedded in the landing.
- The invitation reveal sizes itself to its container (`contained` prop) so it works full screen and in the landing phone.

## Git
- Develop on the branch you are told to use; pushing to `main` deploys to production, so only do it when the owner says so.

## Open items
Paris cafés still need photos, descriptions, price and occasions (they show placeholders); verify `coordsApprox` coordinates (Cuvée Noire, Forêt Forêt) from their full Google Maps place URLs; decide how Discover handles Quito vs Paris cafés ("Near you" lists both); the Seine path is approximate; burlap photo texture; delete unused Spanish copy files; verify the quiz bean board; optional scratch-to-collect when marking a visit in Perfil; decide on translating the app to English.
