# Deploy & Test - Pixxel Operations

**Status**: ✅ Build Complete, Ready for Testing & Deployment

---

## Quick Start (Testing Locally)

### 1. Verify Build

```bash
npm run build
# Expected: ✅ Compiled successfully, No errors
```

### 2. Start Dev Server

```bash
npm run dev
# Opens: http://localhost:3000
```

### 3. Test Full Workflow

**Scenario: Client Brief → Content Generated → Published in 10 minutes**

#### Step 1: Sign Up (1 min)
```
1. http://localhost:3000 → Sign up
2. Email: test@pixxel.com
3. Team: Pixxel Team
4. Password: Test123456
5. Confirm password: Test123456
6. ✅ Redirected to login
```

#### Step 2: Login (30 sec)
```
1. Login with test@pixxel.com / Test123456
2. ✅ See dashboard with 4 metric cards
3. All metrics = 0 (no tickets yet)
```

#### Step 3: Create Ticket (2 min)
```
1. Sidebar → New Ticket
2. Form:
   - Title: "Spring Collection Campaign"
   - Type: Post
   - Objective: Engagement
   - Description: "Promote new spring collection with lifestyle imagery"
   - CTA: "Shop now"
   - Due Date: 5 days from now
   - Priority: High
3. Click "Create Ticket"
4. ✅ Appears in dashboard
```

#### Step 4: Generate Content (2 min)
```
1. Click "View" on ticket
2. Scroll to "Content Generation"
3. Click "Generate Content"
4. Wait 1-2 min (Claude AI generating)
5. ✅ See 4 content variants:
   - Instagram (with emojis, hashtags)
   - Facebook (longer form)
   - LinkedIn (professional tone)
   - Twitter (concise)
```

#### Step 5: Approve & Publish (3 min)
```
1. Click "Approve" on each variant
   (or "Reject" to skip a platform)
2. Scroll to "Publish Content"
3. Keep default date (today)
4. Click "Publish to X Platforms"
5. See status per platform:
   - Instagram: Publishing... → Published ✓
   - Facebook: Publishing... → Published ✓
   - LinkedIn: Publishing... → Published ✓
   - Twitter: Publishing... → Published ✓
6. ✅ Dashboard updates automatically
```

#### Step 6: Verify Dashboard Update (1 min)
```
1. Click "Dashboard" in sidebar
2. Metrics update:
   - Open: 0
   - Overdue: 0
   - In Review: 0
   - Published: 1 ✓
3. Ticket status: "completed"
```

**Total Time: ~10 minutes**

---

## Testing Checklist

Run through these tests before deployment:

### Authentication ✅
- [ ] Signup works (creates user + team)
- [ ] Login works (redirects to dashboard)
- [ ] Logout works (redirects to login)
- [ ] Refresh page = still logged in (session persists)
- [ ] Invalid credentials = error message

### Ticket Management ✅
- [ ] Create ticket = appears in dashboard
- [ ] Ticket detail loads all info
- [ ] Can view multiple tickets
- [ ] Filters work (all/open/in-review/published)
- [ ] Metrics update correctly

### AI Content Generation ✅
- [ ] Generate Content button visible
- [ ] API call succeeds (1-2 min wait)
- [ ] 4 variants generated (all platforms)
- [ ] Each variant is coherent
- [ ] Platform-specific optimization visible
- [ ] Can edit content
- [ ] Edited content saves

### Content Approval ✅
- [ ] Can approve variants
- [ ] Status badge updates (blue→green)
- [ ] Can reject variants
- [ ] Status badge updates (blue→red)
- [ ] Multiple approvals work

### Publishing ✅
- [ ] Publish button appears (when approved variants exist)
- [ ] Can change scheduled date
- [ ] Publishing starts (button shows "Publishing...")
- [ ] Status shown per platform
- [ ] Database updated (check Supabase)

### Real-Time Dashboard ✅
- [ ] Open dashboard in 2 tabs
- [ ] Change ticket status in one tab
- [ ] Other tab updates automatically (<2 sec)
- [ ] Metrics update in real-time

### Error Handling ✅
- [ ] No errors in browser console
- [ ] Missing API keys = error message (not crash)
- [ ] Network errors handled gracefully
- [ ] Form validation works

---

## Deployment Steps

### Option 1: Vercel (Recommended - 5 min)

**Prerequisites:**
- GitHub account
- Vercel account (free at vercel.com)

**Steps:**

```bash
# 1. Push to GitHub
git remote add origin https://github.com/your-username/pixxel-operations
git branch -M main
git push -u origin main

# 2. Deploy to Vercel
npm i -g vercel
vercel login
vercel --prod

# 3. Add environment variables
# Go to Vercel Dashboard → Project Settings → Environment Variables
# Add these (from your .env.local):
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
# SUPABASE_SERVICE_ROLE_KEY
# NEXT_PUBLIC_ANTHROPIC_API_KEY
# CLICKUP_API_TOKEN (optional)
# META_ACCESS_TOKEN (optional)
# LINKEDIN_ACCESS_TOKEN (optional)
# TWITTER_BEARER_TOKEN (optional)
# RESEND_API_KEY (optional)

# 4. Redeploy to apply env vars
vercel --prod

# Result: Your app is live at: https://pixxel-operations-xxx.vercel.app
```

### Option 2: Using Deploy Script

```bash
# Make script executable
chmod +x deploy.sh

# Deploy to production
./deploy.sh production

# Or staging
./deploy.sh staging
```

### Option 3: Self-Hosted

```bash
# Build
npm run build

# Start (production)
NODE_ENV=production npm start

# Will run on port 3000
# Access: http://your-server:3000
```

---

## Post-Deployment Testing

After deploying to production:

### 1. Verify Deployment
```
1. Visit your production URL
2. Should see login page (not error)
3. Sign up with test account
4. Verify auth works
5. Create a test ticket
6. Generate content
7. Check all features work
```

### 2. Performance Check
```
DevTools → Lighthouse → Generate Report
Targets:
- First Contentful Paint < 2s
- Largest Contentful Paint < 3s
- Cumulative Layout Shift < 0.1
```

### 3. Monitor Errors
```
Check browser console for errors
Check Network tab for failed requests
```

---

## Configuring External APIs (Optional)

For full functionality, add real API credentials:

### ClickUp
```
1. Get token: https://app.clickup.com/settings/integrations/api
2. Get List ID: Copy from URL when in a List
3. Add to .env.local:
   CLICKUP_API_TOKEN=pk_xxxxx
   CLICKUP_LIST_ID=xxxxx
```

### Meta (Instagram + Facebook)
```
1. Go to https://developers.facebook.com
2. Create Business App
3. Add Instagram + Graph API products
4. Get Access Token
5. Add to .env.local:
   META_ACCESS_TOKEN=xxxxx
   INSTAGRAM_BUSINESS_ACCOUNT_ID=xxxxx
   FACEBOOK_PAGE_ID=xxxxx
```

See `API_SETUP.md` for complete guide.

---

## Troubleshooting

### Build Fails
```
npm install
npm run build
# Check for TypeScript errors
```

### Dev Server Won't Start
```
pkill -f "next dev"
rm -rf .next
npm run dev
```

### Tests Fail
```
1. Check .env.local exists and has SUPABASE keys
2. Verify Supabase project accessible
3. Check database tables exist (run database.sql)
4. Clear browser cache (DevTools → Settings → Clear)
```

### "Module not found" Error
```
npm install
npm i --save-dev typescript
npm run build
```

### API Calls Return 400
```
Check if required env vars are set:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- NEXT_PUBLIC_ANTHROPIC_API_KEY
```

---

## Success Criteria

✅ Project is ready when:

- [ ] Build passes: `npm run build` succeeds
- [ ] Dev server runs: `npm run dev` works
- [ ] Auth flow works: signup → login → logout
- [ ] Create ticket: appears in dashboard
- [ ] Generate content: 4 variants created in <2 min
- [ ] Approve content: status updates
- [ ] Publish: endpoints called (check Network tab)
- [ ] Dashboard updates: real-time subscription works
- [ ] No console errors: except missing API credentials
- [ ] Responsive design: works on mobile/tablet/desktop

---

## What's Next

### Immediate (Before Production)
- [ ] Run full test scenario 3-5 times
- [ ] Deploy to staging (Vercel)
- [ ] Test on production URL
- [ ] Add real API credentials (see API_SETUP.md)

### After Launch
- [ ] Monitor error logs
- [ ] Collect user feedback
- [ ] Optimize performance (if needed)
- [ ] Add monitoring/analytics
- [ ] Plan iterations/features

---

## Support

**Documentation:**
- `TESTING_GUIDE.md` - 7 detailed test scenarios
- `API_SETUP.md` - Configure external APIs
- `PROJECT_COMPLETE.md` - Feature summary
- `pixxel-operations-blueprint.md` - Full architecture

**Questions?** Check the relevant docs above.

---

**Ready to deploy!** 🚀

```bash
# Final check
npm run build && npm run dev

# When ready:
./deploy.sh production
```
