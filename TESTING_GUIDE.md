# Testing Guide - Pixxel Operations

## Pre-Deployment Checklist

### 1. Local Testing (Dev Server)

```bash
# Terminal 1: Start dev server
npm run dev

# Terminal 2: Run build
npm run build

# Terminal 3: (optional) Run in production mode locally
NODE_ENV=production npm start
```

**Expected Output:**
- ✅ Build compiles without errors
- ✅ Dev server runs on http://localhost:3000
- ✅ No TypeScript errors
- ✅ All imports resolve

---

## Test Scenarios

### Scenario 1: User Authentication ✅

**Goal**: Verify signup, login, and logout work

```
1. Open http://localhost:3000
   → Should redirect to /login (no auth)

2. Click "Sign up"
   → Go to /signup

3. Fill signup form:
   - Email: test@example.com
   - Team Name: Test Team
   - Password: Test123456
   - Confirm: Test123456
   → Click "Sign Up"

4. Expected: Redirected to /login

5. Login with same credentials
   → Should redirect to /dashboard

6. Check dashboard
   → Should see "Dashboard" with 4 metric cards
   → Metrics should show: 0 Open, 0 Overdue, 0 In Review, 0 Published

7. Click "Log Out"
   → Should redirect to /login
```

**Success Criteria:**
- ✅ Signup creates user in Supabase Auth
- ✅ Login session persists (refresh page = still logged in)
- ✅ Logout clears session
- ✅ Unauthenticated users redirected to login

---

### Scenario 2: Create Ticket (Intake Form)

**Goal**: Create a ticket and see it in dashboard

```
1. Login as test@example.com

2. Sidebar → "New Ticket"
   → Go to /dashboard/tickets/new

3. Fill form:
   - Title: "Spring Promo Campaign"
   - Type: "Post"
   - Objective: "Engagement"
   - Description: "Promote spring collection with lifestyle photos"
   - CTA: "Shop now"
   - Materials: (skip for now)
   - Due Date: 5 days from today
   - Priority: "high"
   → Click "Create Ticket"

4. Expected: Success message → redirect to /dashboard

5. Check dashboard
   → New ticket should appear in table
   → Metrics: Open = 1, Priority = "high" (orange badge)

6. Click "View" on ticket
   → Should see ticket details page
   → Show title, description, objective, CTA
```

**Success Criteria:**
- ✅ Form validates (required fields)
- ✅ Ticket saved to database
- ✅ Appears in dashboard immediately
- ✅ Details page shows all info
- ✅ Status = "open" by default

---

### Scenario 3: Generate Content (AI Agent)

**Goal**: Test Claude content generation

```
Prerequisites:
- NEXT_PUBLIC_ANTHROPIC_API_KEY must be in .env.local
- Should already be configured from earlier setup

1. From ticket detail page (Scenario 2)

2. Scroll to "Content Generation" section
   → See "No content variants yet..."
   → Click "Generate Content"

3. Expected: Button → "Generating..."
   → 1-2 min wait (Claude API call)

4. After generation:
   → Should see 4 cards: Instagram, Facebook, LinkedIn, Twitter
   → Each shows:
     - Platform badge
     - Generated copy text
     - Hashtags
     - Hooks
     - CTA variant

5. Check content:
   → Should be platform-optimized
   → Instagram: longer caption with emojis
   → Twitter: shorter, concise
   → LinkedIn: professional tone
   → Facebook: conversational

6. Try Edit:
   → Click "Edit" on Instagram variant
   → Change some copy text
   → Click "Save Edit"
   → Should update without regenerating
```

**Success Criteria:**
- ✅ API call to `/api/agents/content` succeeds
- ✅ 4 variants generated (one per platform)
- ✅ Copy is coherent and platform-appropriate
- ✅ Edit functionality works
- ✅ No errors in console

---

### Scenario 4: Approve Content

**Goal**: Test approval workflow

```
1. From ticket detail, content variants visible

2. For each variant:
   → Click "Approve" button
   → Status changes from "draft" to "approved"
   → Badge color changes green

3. Reject one variant:
   → Click "Reject" on one platform (e.g., Twitter)
   → Status changes to "rejected"
   → Badge color changes red

4. Expected state:
   - Instagram: approved ✓
   - Facebook: approved ✓
   - LinkedIn: approved ✓
   - Twitter: rejected ✗
```

**Success Criteria:**
- ✅ Approval updates status in database
- ✅ UI reflects changes immediately
- ✅ Can approve/reject multiple times
- ✅ Rejected variants show as "rejected"

---

### Scenario 5: Schedule & Publish

**Goal**: Test one-click publishing (without real API credentials)

```
1. From ticket detail, scroll to "Publish Content"

2. See:
   - Blue box: "Ready to publish to 3 platforms"
   - Platforms: Instagram, Facebook, LinkedIn, Twitter
   - Date picker: default = today
   - Publish button

3. Change date:
   → Pick tomorrow's date

4. Click "Publish to X Platforms"
   → Button → "Publishing..."
   → After 5-10 sec, see status per platform:
     - Instagram: "Publishing..." → "Failed" (no credential) or "Published ✓"
     - Facebook: same
     - LinkedIn: same
     - Twitter: same

5. Expected behavior (without real APIs):
   → API calls made (check browser Network tab)
   → Returns error responses (credentials missing) → "Failed"
   → OR if env vars set: "Published ✓"

6. Check browser DevTools Network:
   → POST requests to:
     - /api/agents/schedule
     - /api/publish/instagram
     - /api/publish/facebook
     - /api/publish/linkedin
     - /api/publish/twitter
```

**Success Criteria:**
- ✅ Scheduling API called
- ✅ Publishing endpoints called
- ✅ No JavaScript errors
- ✅ Status displays for each platform
- ✅ Database updated with scheduled posts

---

### Scenario 6: Dashboard Real-Time Updates

**Goal**: Test real-time subscription

```
1. Open dashboard in 2 browser tabs/windows:
   - Tab A: Logged in at /dashboard
   - Tab B: Same

2. In Tab A, click on a ticket → detail page

3. Change status (if editable) or just wait

4. In Tab B, watch metrics/ticket list
   → Should update in real-time (within 2 sec)
   → Metrics should change
   → Ticket status should update

Alternative test:
1. Terminal: Insert test ticket
   ```sql
   INSERT INTO tickets (title, description, type, objective, due_date, priority, status)
   VALUES ('Test RT', 'test', 'Post', 'Engagement', NOW() + interval '7 days', 'high', 'open');
   ```

2. Dashboard should update automatically
   → New ticket appears
   → Metrics increment
```

**Success Criteria:**
- ✅ Supabase subscription active
- ✅ Changes appear within 1-2 sec
- ✅ No page refresh needed
- ✅ Multiple users see updates simultaneously

---

### Scenario 7: Filter Dashboard

**Goal**: Test dashboard filters

```
1. Create 3 tickets:
   - Ticket 1: status = "open"
   - Ticket 2: status = "in_review"
   - Ticket 3: status = "completed"

2. Dashboard filters:
   - Click "ALL" → see 3 tickets
   - Click "OPEN" → see 1 ticket
   - Click "IN REVIEW" → see 1 ticket
   - Click "COMPLETED" → see 1 ticket

3. Metrics should update:
   - Each filter shows correct counts
   - Total open/in-review/published correct
```

**Success Criteria:**
- ✅ Filters work correctly
- ✅ Count matches filtered results
- ✅ Can switch filters instantly
- ✅ Metrics align with filters

---

## Performance Testing

### Load Time
```
DevTools → Lighthouse
- First Contentful Paint < 2s
- Largest Contentful Paint < 3s
- Cumulative Layout Shift < 0.1
```

### Bundle Size
```
npm run build → check output
- Main bundle < 200KB
- Total JS < 500KB
```

---

## Error Handling Tests

### Invalid Input
```
1. Signup with invalid email → Error message
2. Submit form without required fields → Error message
3. Duplicate email signup → Error from Supabase
4. Invalid API response → Error displayed (not crash)
```

### Network Errors
```
1. Disconnect internet → API call fails gracefully
2. Slow network → Loading state shown
3. API timeout → Error message (not spinner forever)
```

---

## Database Integrity

### Check Supabase
```
1. Supabase Dashboard → Tables
2. Verify tables exist:
   - teams ✓
   - clients ✓
   - tickets ✓
   - content_generations ✓
   - scheduled_posts ✓
   - planning_calendars ✓

3. Check RLS policies:
   - Row Level Security enabled on all tables
   - Auth-based access control active
```

---

## Deployment Readiness Checklist

- [ ] npm run build succeeds
- [ ] No TypeScript errors
- [ ] All APIs called (check Network tab)
- [ ] Auth flow works (signup → login → logout)
- [ ] Create ticket works
- [ ] Generate content works (with valid ANTHROPIC key)
- [ ] Approve/reject works
- [ ] Dashboard real-time works
- [ ] Filters work
- [ ] Error messages display
- [ ] No console errors (except missing API credentials)
- [ ] Responsive design works (mobile/tablet/desktop)

---

## Deployment Steps

### Option 1: Vercel (Recommended)

```bash
# 1. Ensure you have Vercel CLI
npm i -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy
vercel --prod

# 4. Set Environment Variables in Vercel Dashboard
# Settings → Environment Variables → Add:
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY
# - SUPABASE_SERVICE_ROLE_KEY
# - NEXT_PUBLIC_ANTHROPIC_API_KEY
# - CLICKUP_API_TOKEN
# - CLICKUP_LIST_ID
# - META_ACCESS_TOKEN
# - INSTAGRAM_BUSINESS_ACCOUNT_ID
# - FACEBOOK_PAGE_ID
# - LINKEDIN_ACCESS_TOKEN
# - LINKEDIN_ORG_ID
# - TWITTER_BEARER_TOKEN
# - RESEND_API_KEY

# 5. Redeploy to apply environment variables
vercel --prod
```

### Option 2: Self-Hosted (Docker)

```bash
# Create Dockerfile
cat > Dockerfile << 'EOF'
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY .next ./.next
COPY public ./public
EXPOSE 3000
CMD ["npm", "start"]
EOF

# Build and run
docker build -t pixxel-ops .
docker run -p 3000:3000 --env-file .env.local pixxel-ops
```

---

## Post-Deployment Tests

After deploying to production:

1. Test on live URL (e.g., https://pixxel-ops.vercel.app)
2. Run full scenario tests again
3. Check performance metrics (Vercel Analytics)
4. Monitor error logs
5. Test with real API credentials (ClickUp, Meta, etc.)

---

## Monitoring Checklist

Post-launch:
- [ ] Set up error tracking (Sentry)
- [ ] Monitor API response times
- [ ] Check database query performance
- [ ] Set up uptime monitoring
- [ ] Review logs for errors
- [ ] Monitor cost (Supabase, Anthropic, Vercel)

---

**Ready to deploy!** 🚀
