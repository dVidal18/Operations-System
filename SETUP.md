# Week 1 Setup Checklist

## Step 1: Project Scaffolding & Supabase Setup ✅
- [x] Next.js project created with TypeScript, Tailwind, App Router
- [x] Dependencies installed: `@supabase/supabase-js`, `@anthropic-ai/sdk`, `zod`
- [x] Supabase client configured (`src/lib/supabase.ts`)
- [x] Environment variables template (`.env.local.example`)

**To complete:**
1. Create Supabase project at https://supabase.com
2. Copy your Supabase credentials to `.env.local`
3. Test: `npm run dev` — app should run on http://localhost:3000

---

## Step 2: Database Schema ✅
- [x] SQL schema created (`database.sql`)
- [x] Tables: `teams`, `clients`, `tickets`, `planning_calendars`, `content_generations`, `approvals`
- [x] Indexes created for performance
- [x] Row-level security enabled

**To complete:**
1. Log into Supabase dashboard
2. Go to SQL Editor
3. Copy all SQL from `database.sql` and run it
4. Verify tables appear in your Supabase project

---

## Step 3: Auth Setup ✅
- [x] Login page (`src/app/(auth)/login/page.tsx`)
- [x] Signup page (`src/app/(auth)/signup/page.tsx`)
- [x] Middleware for session checking (`src/middleware.ts`)
- [x] Auth utilities (`src/lib/supabase.ts`)
- [x] Dashboard layout with logout button

**To complete:**
1. Verify Supabase Auth is enabled
2. Test signup → creates user + team
3. Test login → redirects to `/dashboard`
4. Test logout → redirects to `/login`

---

## Step 4: Intake Form & Ticket Creation ✅
- [x] Intake form page (`src/app/(dashboard)/tickets/new/page.tsx`)
- [x] Form component with validation (`src/components/tickets/IntakeForm.tsx`)
- [x] Form fields: title, type, objective, description, cta, materials, due_date, priority
- [x] `POST /api/tickets` endpoint for ticket creation
- [x] File upload support (to Supabase Storage)

**To complete:**
1. Set up Supabase Storage bucket `ticket-materials`
2. Test form submission
3. Verify ticket saved to database
4. TODO: Add ClickUp integration (API call in intake form)

---

## Step 5: Ticket List & Dashboard ✅
- [x] Dashboard page (`src/app/(dashboard)/page.tsx`)
- [x] Ticket list component with sorting/filtering (`src/components/dashboard/TicketList.tsx`)
- [x] Metrics cards (open, overdue, in review) (`src/components/dashboard/MetricsCard.tsx`)
- [x] Real-time status/filter updates
- [x] Column filters: status, client, assigned_to

**To complete:**
1. Test dashboard loads
2. Create test tickets
3. Verify filters work correctly
4. Check metrics update in real-time

---

## Step 6: Ticket Detail View ✅
- [x] Detail page (`src/app/(dashboard)/tickets/[id]/page.tsx`)
- [x] Tabs: Details, Scheduling, Status
- [x] Status dropdown (update ticket status)
- [x] Assignment dropdown (assign to team member)
- [x] SLA timer display
- [x] ClickUp task link (if integrated)

**To complete:**
1. Click ticket from dashboard
2. Verify all details display correctly
3. Test status update
4. Test assignment update
5. Verify SLA timer shows correct countdown

---

## Post-Setup Verification

Run this after completing all steps:

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Check:
# 1. Home page loads (http://localhost:3000)
# 2. Login/signup pages work
# 3. Can create ticket
# 4. Dashboard shows metrics
# 5. Can view ticket details
# 6. Can update status/assignment
```

---

## Files Created

**Configuration:**
- `package.json` — Dependencies
- `tsconfig.json` — TypeScript config
- `next.config.js` — Next.js config
- `tailwind.config.js` — Tailwind CSS config
- `postcss.config.js` — PostCSS config
- `.env.local.example` — Environment variables template
- `.gitignore` — Git ignore rules

**Code:**
- `src/lib/supabase.ts` — Supabase client
- `src/middleware.ts` — Auth middleware
- `src/app/layout.tsx` — Root layout
- `src/app/globals.css` — Global styles
- `src/app/page.tsx` — Home page
- `src/app/(auth)/layout.tsx` — Auth layout
- `src/app/(auth)/login/page.tsx` — Login page
- `src/app/(auth)/signup/page.tsx` — Signup page
- `src/app/(dashboard)/layout.tsx` — Dashboard layout
- `src/app/(dashboard)/page.tsx` — Dashboard page
- `src/app/(dashboard)/tickets/new/page.tsx` — New ticket page
- `src/app/(dashboard)/tickets/[id]/page.tsx` — Ticket detail page
- `src/components/dashboard/TicketList.tsx` — Ticket list component
- `src/components/dashboard/MetricsCard.tsx` — Metrics card component
- `src/components/tickets/IntakeForm.tsx` — Intake form component
- `src/app/api/tickets/route.ts` — Tickets API endpoint

**Database:**
- `database.sql` — Database schema

**Documentation:**
- `README.md` — Project README
- `SETUP.md` — This file

---

## Next Steps

Once Week 1 is complete and verified:
- **Week 2**: Planning Agent + Content Generation
- **Week 3**: Approvals + Notifications
