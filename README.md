# MentorLagbe Client

Frontend web app for **MentorLagbe**, a tuition finder and tutor–student matching platform built with Next.js (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, BetterAuth and Stripe-powered Pro plans.

- **Live URL:** `https://your-client-domain.vercel.app` (replace with the deployed URL)
- **Backend API:** separate `mentor-lagbe-server` repository (Express 5 + MongoDB)

## Admin Credentials (Seeded Demo)

- **Email:** `admin@mentorlagbe.com`
- **Password:** `<SEED_DEMO_PASSWORD>` (defaults to `Mentor@2026` when the backend is seeded locally with `npm run seed`; override via `SEED_DEMO_PASSWORD` on the server for non-local use)
- The sign-in page also has a **Demo accounts** quick-fill for admin, tutor and student users created by the server seed script (`admin@mentorlagbe.com`, `nafis.tutor@mentorlagbe.com`, `ayan.student@mentorlagbe.com`).

## Core Features

- **Public site:** landing page (hero search, featured tuitions, how it works, top subjects, platform stats, testimonials, pricing), browse tuitions with server-side search/filters/pagination, tuition details with reviews and apply flow, pricing page with Tutor/Student Free vs Pro plans.
- **Authentication & roles:** BetterAuth email/password sign-up and sign-in (Student/Tutor), session-backed JWT for API calls, role guards for student, tutor and admin areas, password visibility toggles and validation with inline + toast errors.
- **Student dashboard:** overview stats, my applications (apply / withdraw pending), saved tuitions/bookmarks (free limit 5, Pro unlimited), submit and update reviews for accepted tuitions, profile editing with ImgBB upload or image URL fallback.
- **Tutor dashboard:** overview stats, post a tuition (free plan capped at 2 posts, Pro unlimited), manage tuitions (edit, delete, toggle active, approval status badges), review and accept/reject applicants, profile editing.
- **Admin dashboard:** platform overview stats with tuition approvals chart, user management with role changes (confirm dialog, self-change guard), tuition approval/rejection with preview dialog, transactions/payment history.
- **Pro upgrades:** pricing CTAs start Stripe Checkout; `/payment/success` verifies the session and shows a receipt, `/payment/cancel` handles abandoned checkout; Pro/Verified badges across the UI.
- **UX polish:** fully responsive layouts, equal-height cards, dark/light theme toggle with persisted preference, loading skeletons, empty/error states, 404 page, toast notifications (sonner) for every action, accessible labels and alt text, per-page metadata.

## Packages Used

| Package | Purpose |
| --- | --- |
| `next` (16.5.1) | App Router, server components, images, metadata, partial prefetching |
| `react` / `react-dom` (19) | UI runtime |
| `typescript` | Type checking |
| `tailwindcss` v4 + `@tailwindcss/turbopack` + `tw-animate-css` | Styling and theme tokens |
| `shadcn` + `@base-ui/react` + `class-variance-authority` + `cn` | Accessible UI primitives and variants |
| `lucide-react` | Icons |
| `better-auth` | Email/password auth client and session handling |
| `react-hook-form` + `zod` + `@hookform/resolvers` | Form state and schema validation |
| `sonner` | Toast notifications |
| `next-themes` | Dark/light theme switching |
| `framer-motion` | Landing page animations (respects reduced motion) |
| `recharts` | Admin tuition approvals chart |
| `date-fns` | Date formatting helpers |
| `embla-carousel-react`, `cmdk`, `input-otp`, `react-day-picker`, `react-resizable-panels`, `shiki` | Supporting shadcn/ui components |
| `eslint` + `eslint-config-next` + `babel-plugin-react-compiler` | Linting and React Compiler support |

## Environment Variables

Copy `.env.local.example` to `.env.local` and fill in the values. Never commit `.env.local` or any other `.env*` file.

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Express API base URL without `/api` (e.g. `http://localhost:5000` or the deployed API URL) |
| `NEXT_PUBLIC_IMGBB_KEY` | Optional | ImgBB API key for tuition banner and profile photo uploads. Leave empty to fall back to pasting an image URL |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional | Only needed if an embedded Stripe.js checkout is added later; the current flow redirects to Stripe Checkout |

Backend (separate repo) variables for reference: `PORT`, `MONGODB_URI`, `MONGODB_DB`, `CLIENT_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SEED_DEMO_PASSWORD`.

## Setup & Run

```bash
npm install
cp .env.local.example .env.local   # then set NEXT_PUBLIC_API_URL (and optional ImgBB key)
npm run dev                        # http://localhost:3000
```

Other scripts:

```bash
npm run build   # production build
npm start       # serve the production build
npm run lint    # eslint
```

The client expects the backend API to be running (locally at `http://localhost:5000` by default) and `CLIENT_URL` on the server to include the client origin.

### Deployment Notes

- Set `NEXT_PUBLIC_API_URL` (and optionally `NEXT_PUBLIC_IMGBB_KEY`) in the hosting provider's environment variables.
- On the server, update `CLIENT_URL` to the deployed client domain and set `BETTER_AUTH_URL` to the deployed API origin.
- All routes (including nested dashboard and tuition detail paths) render on direct load and reload; ensure the host forwards all paths to Next.js as normal.
- `next.config.ts` allows remote images from `images.unsplash.com` and `i.ibb.co`; add any extra image hosts there.
