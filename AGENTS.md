<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# MentorLagbe [CLIENT] - Agent Handoff

## Project (short)
Tuition finder platform. Roles: student, tutor, admin. Plans: free, pro (Stripe).
Client: Next.js App Router + TypeScript + shadcn/ui + BetterAuth + sonner.
Server (separate repo): Express + MongoDB (collections: users, tuitions, applications, payments).
API base URL comes from NEXT_PUBLIC_API_URL.

## Rules (follow strictly)
1. Read ONLY this file first. Do not scan the whole repo. Open only files you need.
2. Do exactly ONE unchecked task from the checklist below, then STOP.
3. After the task: run `npm run build` (or `npm run lint` if build is slow). Fix errors.
4. Then run: `git add -A` and `git commit -m "<type>: <short message>"`.
   Types: feat, fix, style, refactor, chore, docs. Never commit .env files.
5. Tick the task in the checklist, update "Session Notes", commit that too (docs: update handoff).
6. Do NOT push. Do NOT run `/init`. Do NOT rewrite existing working files.
7. Keep replies short. No long explanations. No repeating code back to me.
8. Secrets only in .env.local (client) / .env (server). Never hardcode keys.
9. UI: one consistent theme, same button style, same heading style, equal-height cards, fully responsive.
10. Use sonner toasts for every submit / CRUD / auth action. Add loading + error states.

## Session Notes (latest first)
- C10: Pricing. `components/pricing/pricing-plans.tsx` (client) = Tutors/Students segmented toggle (`aria-pressed`, role-aware default: signed-in student opens Students, else Tutors) + two equal-height cards per audience: Free $0 and Pro (Pro Tutor **$15**/mo: unlimited posts, verified Pro badge, priority placement, fast-track approval; Pro Student **$10**/mo: priority booking, unlimited saved tuitions, early access, Pro badge). CTA states: guest → free = "Create free account" (`/sign-up`), Pro = "Sign in to subscribe" (`/sign-in?redirect=%2Fpricing`); signed-in + wrong role (or admin) → both buttons disabled + inline note with a "Show … plans" switcher; `plan==="pro"` → Pro card "Current plan" (Free card reads "Included in Pro"); free user → free "Current plan", Pro enabled. Pro button calls `api.post<CheckoutResponse>("/payments/checkout")` (no body, server derives plan from role), sonner success/loading, then `window.location.assign(url)`; failures toast via `getErrorMessage`, 404 gets a "payment service still being set up" message. While the session resolves the guest CTAs render (no skeleton jump) — the sign-in page already bounces signed-in users to the dashboard. Mounted twice: `components/home/pricing-section.tsx` (`id="pricing"`, muted band after Testimonials, "Compare plans" link) and `src/app/(site)/pricing/page.tsx` (h1 heading, billing-points strip). ⚠️ SERVER: `POST /api/payments/checkout` is still 404 (S10 pending; its checklist draft calls it `/payments/create-checkout-session` — client follows the API Contract name `/payments/checkout`). Verified `/pricing` + `/` SSR: toggle, both prices/feature lists, guest CTAs, 200 status.
- C9: Home extra sections, all using `SectionHeading`/`Container`. Order in `src/app/(site)/page.tsx`: hero → featured tuitions → `HowItWorks` (`id="how-it-works"`, 4 numbered steps each with lucide icon + explicit audience label, grid 1/2/4, CTA row) → `TopSubjects` (`id="top-subjects"`, 8 subject cards deep-linking `/tuitions?subject=<name>`: Mathematics, Physics, Chemistry, Biology, English, IELTS, Programming, Bangla; icon tint per subject, 1/2/4 grid) → `PlatformStats` (`id="stats"`, client: brand `bg-primary` band, 4 counters 8,000+/1,200+/12,000+/4.9/5 that count up once via IntersectionObserver + framer-motion `animate`, SSR paints the final number so it's readable pre-JS, `useReducedMotion` keeps it static) → `Testimonials` (`id="testimonials"`, 3 equal-height quote cards with stars, initials avatar, role · area). Verified `/` SSR contains every section id/heading/counter and `subject=Physics` links; build + eslint clean. ⚠️ C11 must accept `?subject=` and match these exact subject strings; the stats numbers are marketing copy (no API).
- C8: Home "Featured tuitions" section. `lib/tuitions.ts` — tolerant normalisers (`normalizeTuition` maps `approvalStatus`, falls back `salary`→`budget`, keeps `id`+`_id`) + `getLatestTuitions(6)` / `getTuitions()` (for C11) + `formatTaka` (৳ grouped, 0/NaN → "Negotiable") / `formatMode`. `types/index.ts` now has `Tuition.id`, `approvalStatus`, `TuitionMode` incl. `both|hybrid|home`. UI: `components/tuition/tuition-card.tsx` — `TuitionCard` (server-safe, no "use client": `h-full` flex card, 16:10 banner via `next/image` with subject-initial gradient + BookOpen fallback, mode + students pills, subject/class chips, `line-clamp-2 min-h-[2.75rem]` title, location/schedule row, tutor initials or "MentorLagbe tutor", ৳/month, outline "View details" link using `buttonVariants`) plus `TuitionCardSkeleton`; both equal height in `grid gap-5 sm:grid-cols-2 lg:grid-cols-3`. `components/home/featured-tuitions.tsx` is an async server component wrapped in `<Suspense fallback={<FeaturedTuitionsFallback/>}>` in `src/app/(site)/page.tsx` (route is now ◐ Partial Prerender): try/catch → "Tuitions are unavailable" + `components/shared/refresh-button.tsx` (`router.refresh()` in a transition), zero rows → "No tuitions posted yet" CTA; heading + Browse-all link shared by fallback. Verified: inserted 2 temp approved docs into Mongo → `/` rendered both cards (banner image, ৳4,500 /month, both name fallbacks); deleted them → empty state returns. API is still empty so the empty state is what users see today. ⚠️ C11/C12 should reuse `TuitionCard` + `getTuitions()`; card links to `/tuitions/<id>` (404 until C12).
- C7: Home hero in `components/home/hero.tsx`, mounted from `src/app/(site)/page.tsx` (C8–C10 sections stack below it). Headline "Find Your Ideal Tutor or Mentorship Batch Today" + gradient highlight, search form (`/tuitions?search=<q>`, empty → `/tuitions`), popular-subject chips, secondary CTA (Browse all tuitions) + "Create a free account", trust badges, Unsplash photo via `next/image` with floating rating/tutor cards animated with framer-motion. `next.config.ts` gained `images.remotePatterns` for `images.unsplash.com` and `i.ibb.co` (ImgBB, needed by C14/C16). Animations only animate transform (no `opacity:0` in SSR) so the hero is readable before hydration; `useReducedMotion` respected. Verified: `/` renders h1/copy/image, `/_next/image` returns a 200 JPEG. ⚠️ Home is now a static prerender that fetches nothing yet — C8 must add the API fetch behind Suspense.
- C6: /sign-in built. `components/auth/sign-in-form.tsx` (RHF + `signInSchema`, show/hide password, inline + root errors, sonner, loading button, `rememberMe: true`, trims/lowercases email, redirects to `?redirect=` when it's a safe path else `dashboardPathFor(role)`; already-signed-in visitors bounce to their dashboard once per mount). Demo quick-fill: `lib/demo-accounts.ts` — `admin@/tutor@/student@mentorlagbe.com`, password `password123` (⚠️ server S14 seed must create exactly these). Guard: `components/auth/protected-route.tsx` — renders `SessionLoading` while `isPending` and never redirects then (reload-safe), anonymous → `/sign-in?redirect=<path>`, wrong role → own dashboard; use `<ProtectedRoute roles={["tutor"]}>` inside the C13 dashboard layout. Helpers: `lib/dashboard.ts` (`dashboardPathFor`, `safeRedirectPath` blocks `//`, `/sign-in`, `/sign-up`), `components/auth/session-loading.tsx`. Sign-up now uses `dashboardPathFor` too. Verified against the live API: sign-up→sign-in returns `user.role`, bad password → `401 {"message":"Invalid email or password"}`, test user removed from Mongo afterwards. ⚠️ SERVER: `.env` has no `JWT_SECRET`, so `GET /api/jwt` returns 500 "JWT_SECRET is not configured" — protected client calls will surface that until the server adds the secret.
- C5: /sign-up built. Added deps `react-hook-form`, `zod` (v4), `@hookform/resolvers`. Layouts restructured: root layout is chrome-free again; public pages now live in `src/app/(site)/` (its layout renders header/footer) and auth screens in `src/app/(auth)/` — put future public routes in `(site)` and the dashboard in its own group. New `components/auth/auth-shell.tsx` (split screen: form left, fixed deep-indigo illustration panel with mock tuition card on `lg+`, logo + back-home link) reused by C6. `lib/validations/auth.ts` (signUpSchema + signInSchema, zod v4 `z.email`, no transforms so RHF resolver types line up). `components/auth/sign-up-form.tsx` (RHF + zodResolver, name/email/password with show-hide, accessible radio-card role picker Student/Tutor, Field/FieldError from `ui/field`, loading button, root error, sonner success/error, `clearJwtCache()` then redirect to `/dashboard`, trims/lowercases email). `/dashboard` 404s until C13 — expected.
- C4: Footer + chrome wired into the ROOT layout. `components/layout/site-footer.tsx` (brand + "Find the right tutor, faster." tagline, Explore = NAV_LINKS, Account = Sign In/Sign Up/Dashboard/Update Profile, contact hello@mentorlagbe.com / +880 1700-000000 / Dhanmondi Dhaka, 4 social icon buttons, copyright + tagline bar) in a `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` layout. Social marks live in `components/shared/icons.tsx` as inline SVGs (`XLogoIcon` is the new X, not the bird; Facebook/LinkedIn/GitHub too) because lucide v1 dropped brand icons. `lib/site.ts` → `getCopyrightYear()` uses `"use cache"` + `cacheLife("max")` (Next 16 blocks `new Date()` during prerender). `layout.tsx` now renders `<SiteHeader /> <main class="flex-1"> <SiteFooter />`; the `(public)` group was removed and `page.tsx` moved back to `src/app/`. ⚠️ C13: dashboard/payment routes will inherit this chrome — move the header/footer into a `(site)` route group (or hide for `/dashboard`) when building the dashboard layout.
- C3: Navbar shipped. New `(public)` route group (`src/app/(public)/layout.tsx` + `page.tsx`, old `src/app/page.tsx` moved there) renders `<SiteHeader />` + `<main>`; add the footer inside that layout in C4. Files: `components/layout/site-header.tsx` (sticky blur header, active pill links via `nav-links.ts`, auth area), `components/layout/mobile-nav.tsx` (Sheet, closes on navigate, auth block), `components/layout/user-menu.tsx` (avatar dropdown: name/email/role badge, Dashboard, Update Profile, Sign Out), `components/shared/logo.tsx` (single brand mark + wordmark, sizes sm/default/lg), `components/shared/role-badge.tsx`, `hooks/use-sign-out.ts` (toast + clearJwtCache + redirect `/`), `lib/format.ts` (`initialsOf`). Desktop nav/auth use `lg` breakpoint; below that everything lives in the sheet. Session pending → skeletons in both bar and sheet (no flicker). `ThemeToggleSlot` in the header reserves 36px, hidden until C23.
- C2: `src/lib/api.ts` (API_ORIGIN from `NEXT_PUBLIC_API_URL`, `getJwt()` cached in memory + de-duped, auto-refresh-and-retry once on 401, typed `ApiError` with `.isUnauthorized`/`.isForbidden`, `getErrorMessage()` for toasts, `api.get/post/patch/put/delete`, `params` query helper, FormData support, `auth:false` to skip the JWT for public routes). `src/lib/auth-client.ts` (better-auth react client, baseURL = API origin → `/api/auth`, `inferAdditionalFields` for role/phone/bio/plan, credentials include, clears JWT on sign-in/up/out). `src/types/index.ts` (Role, Plan, User, UpdateProfileInput, Tuition, TuitionInput, TuitionFilters, Review, Application, Payment, CheckoutResponse, Paginated, ApiErrorBody). `src/components/providers.tsx` (ThemeProvider + sonner Toaster themed via next-themes) wired in `layout.tsx`. `src/hooks/use-auth.ts` → `{ user, role, isPending, isAuthenticated, refetch }`, clears JWT when id/role/plan change. Verified live against the API: public call OK, `/jwt` + protected route return the real 401 message. NOTE: `nextConfig.cacheComponents` is on — `export const dynamic` etc. are not allowed; rely on Suspense/`connection()`.
- C1: deps added (better-auth, sonner, next-themes, framer-motion; lucide-react already present). All needed shadcn components already existed in `src/components/ui` (they import `cn` from the `cn` package, not `@/lib/utils`). Theme lives in `src/app/globals.css`: indigo/violet primary, warm amber accent, lavender-tinted surfaces, full light+dark token set + `@custom-variant dark`. Fonts: Inter (body) + Plus Jakarta Sans (headings) via `next/font`, exposed as `font-sans` / `font-heading`. Shared UI: `Container` + `SectionHeading` in `src/components/shared/` — use these everywhere instead of ad-hoc max-width/heading markup. `.env.local.example` added; `.gitignore` now allows it (`!.env.local.example`). Stripe.js skipped on purpose (checkout returns a redirect URL). Note: `auth` and `better` are stray unused packages in package.json — leave or prune later.

## Checklist
- [x] C1  Inspect package.json. Install missing: better-auth, sonner, lucide-react, next-themes, stripe-js if needed. Add shadcn components as needed (button, card, input, select, dialog, table, badge, dropdown-menu, skeleton, sheet). Create .env.local.example. Set theme colors + fonts in globals.css.
- [x] C2  lib: api client (fetch wrapper adding JWT), auth-client (BetterAuth), types. Providers: Toaster, ThemeProvider.
- [x] C3  Navbar (logo MentorLagbe, public links, auth state: avatar, name, role badge, Dashboard, Update Profile, Sign Out). Mobile menu.
- [x] C4  Footer (logo, tagline, links, contact, copyright, social with new X logo).
- [x] C5  Sign Up page (name, email, password, role Student/Tutor, validation, toast).
- [x] C6  Sign In page (validation, toast, error). JWT fetched after login. Private routes must NOT redirect to login on reload (wait for session before redirect).
- [x] C7  Home: Hero + CTA search.
- [x] C8  Home: Featured 6 latest tuitions (equal height cards) from API + skeleton.
- [x] C9  Home: How It Works, Top Subjects, Stats, Testimonials.
- [x] C10 Home: Pricing section + /pricing page (Free vs Pro for tutor/student).
- [ ] C11 /tuitions browse: server-side search + filters + pagination, equal-size grid, loading skeleton.
- [ ] C12 /tuitions/[id] details + Apply modal (students only; tutor/admin see notice; duplicate handled).
- [ ] C13 Dashboard layout: collapsible sidebar, topbar, profile summary, role-based menu, route guards, responsive.
- [ ] C14 Shared: /dashboard/profile with ImgBB upload (+ URL fallback).
- [ ] C15 Student: overview stats + my-applications (cancel pending).
- [ ] C16 Tutor: overview + post-tuition form (ImgBB banner, plan limit message).
- [ ] C17 Tutor: my-tuitions CRUD (edit, delete, toggle active, status badges).
- [ ] C18 Tutor: applicants page (accept/reject).
- [ ] C19 Admin: overview stats + users role management.
- [ ] C20 Admin: tuitions approve/reject + transactions table.
- [ ] C21 Stripe checkout flow from pricing; /payment/success (verify session) and /payment/cancel.
- [ ] C22 Student bookmarks (saved tuitions tab, free limit 5).
- [ ] C23 Dark/light toggle across landing + dashboard.
- [ ] C24 Reviews/ratings for accepted students on tuition details.
- [ ] C25 loading.tsx for routes, not-found.tsx, error.tsx (Back to Home).
- [ ] C26 Final polish: responsiveness, alignment, consistent buttons/headings, README, deploy fixes (reload on any route works).

## API Contract (source of truth, do not rename)
Base: {API_URL}/api. Auth header for protected routes: `Authorization: Bearer <jwt>`.
Auth: BetterAuth at /api/auth/* (cookie session). GET /api/jwt -> { token } (needs session).
Users: GET/PATCH /users/me | GET /admin/users | PATCH /admin/users/:id/role
Public tuitions: GET /tuitions?search=&subject=&classLevel=&mode=&page=1&limit=9 -> { items,total,page,pages }
  GET /tuitions/latest (6) | GET /tuitions/filters (distinct subjects, classLevels) | GET /tuitions/:id | GET /tuitions/:id/reviews
Tutor (verifyTutor): POST/GET /tutor/tuitions | PATCH/DELETE /tutor/tuitions/:id | PATCH /tutor/tuitions/:id/toggle
  GET /tutor/applicants | PATCH /tutor/applications/:id/status | GET /tutor/stats
Student (verifyStudent): POST/GET /student/applications | DELETE /student/applications/:id (pending only) | GET /student/stats
  GET /student/bookmarks | POST/DELETE /student/bookmarks/:tuitionId | POST /student/tuitions/:id/reviews
Admin (verifyAdmin): GET /admin/tuitions | PATCH /admin/tuitions/:id/status | GET /admin/payments | GET /admin/stats
Payments: POST /payments/checkout (plan from user role) | POST /payments/verify {sessionId} | POST /payments/webhook (raw body)
Only 4 collections: users (bookmarks[] inside), tuitions (reviews[] inside), applications, payments.
Errors: JSON { message }. Status codes: 401 no token, 403 wrong role, 404, 409 duplicate, 402/403 plan limit.
