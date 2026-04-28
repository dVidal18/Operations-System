# API Setup Guide - Pixxel Operations

Este archivo documenta todos los APIs externos y cómo configurarlos.

## 1. ClickUp Integration

### Configuración Requerida

```env
CLICKUP_API_TOKEN=pk_xxxxx
CLICKUP_LIST_ID=xxxxx  # The list where tickets will be created
```

### Pasos

1. Ve a ClickUp → Settings → Integrations → API
2. Generate API Token
3. Copia el token a `.env.local`
4. Ve a tu Workspace → selecciona el List para tickets
5. Copia el List ID (en la URL: `app.clickup.com/list/{LIST_ID}`)

### Webhooks

1. Settings → Integrations → Webhooks
2. Create New → https://tuapp.com/api/clickup/webhook
3. Events: `taskStatusUpdated`, `taskAssigneeUpdated`, `taskDeleted`

---

## 2. Meta/Facebook/Instagram (Graph API)

### Configuración Requerida

```env
META_ACCESS_TOKEN=xxxxx
INSTAGRAM_BUSINESS_ACCOUNT_ID=xxxxx
FACEBOOK_PAGE_ID=xxxxx
```

### Pasos

1. Facebook Developers → https://developers.facebook.com
2. Create App → Business
3. Add Instagram Basic Display + Graph API products
4. Settings → Basic → Copia App ID y Secret
5. Tools → Token Generator → Select Instagram/Facebook → Generate
6. Copia el Access Token (válido 60 días, luego usar Long-Lived Token)

**Para Long-Lived Token (válido 60 días):**
```
GET https://graph.instagram.com/oauth/access_token?
  client_id={APP_ID}
  &client_secret={APP_SECRET}
  &grant_type=fb_exchange_token
  &fb_exchange_token={SHORT_LIVED_TOKEN}
```

---

## 3. LinkedIn API

### Configuración Requerida

```env
LINKEDIN_ACCESS_TOKEN=xxxxx
LINKEDIN_ORG_ID=xxxxx  # Your organization ID
```

### Pasos

1. LinkedIn Developers → https://www.linkedin.com/developers
2. Create app
3. Go to Auth → OAuth 2.0 settings
4. Redirect URL: https://tuapp.com/api/linkedin/callback
5. Request Access → Marketing Developer Platform
6. My LinkedIn App → Generate access token (use Client Credentials for server-to-server)
7. Find your Org ID: https://api.linkedin.com/v2/me (get ID)

---

## 4. Twitter/X API v2

### Configuración Requerida

```env
TWITTER_BEARER_TOKEN=xxxxx
```

### Pasos

1. Twitter Developers → https://developer.twitter.com
2. Create App (requires Developer account)
3. Keys and Tokens → Generate Bearer Token
4. Copia el token a `.env.local`

**Nota:** Para publicar tweets, necesita Elevated access (requiere aprobación).

---

## 5. Email Notifications (Resend)

### Configuración Requerida

```env
RESEND_API_KEY=re_xxxxx
```

### Pasos

1. Resend → https://resend.com
2. Create account
3. API Keys → Copy
4. En `/src/app/api/notifications/email/route.ts` descomenta la sección Resend

---

## 6. Environment Variables Template

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
SUPABASE_SERVICE_ROLE_KEY=xxxxx

# Anthropic (Claude)
NEXT_PUBLIC_ANTHROPIC_API_KEY=sk-ant-xxxxx

# ClickUp
CLICKUP_API_TOKEN=pk_xxxxx
CLICKUP_LIST_ID=xxxxx

# Meta (Instagram + Facebook)
META_ACCESS_TOKEN=xxxxx
INSTAGRAM_BUSINESS_ACCOUNT_ID=xxxxx
FACEBOOK_PAGE_ID=xxxxx

# LinkedIn
LINKEDIN_ACCESS_TOKEN=xxxxx
LINKEDIN_ORG_ID=xxxxx

# Twitter/X
TWITTER_BEARER_TOKEN=xxxxx

# Email
RESEND_API_KEY=re_xxxxx

# App URL (for email links)
NEXT_PUBLIC_APP_URL=http://localhost:3000  # or production URL
```

---

## Testing

### Manual Test de Workflow Completo

1. **Create Ticket**: POST /api/tickets
   ```json
   {
     "title": "Test Post",
     "type": "Post",
     "objective": "Engagement",
     "description": "Test content",
     "cta": "Learn more",
     "due_date": "2026-04-20",
     "priority": "medium"
   }
   ```

2. **Generate Content**: POST /api/agents/content
   ```json
   {
     "ticketId": "{id from step 1}"
   }
   ```

3. **Approve Variants**: PATCH /api/content-generations/{id}
   - Set `status` to `approved`

4. **Schedule Posts**: POST /api/agents/schedule
   ```json
   {
     "ticketId": "{id from step 1}",
     "scheduledDate": "2026-04-20T12:00:00Z"
   }
   ```

5. **Publish**: POST /api/publish/{platform}
   ```json
   {
     "scheduledPostId": "{id from step 4}"
   }
   ```

---

## Troubleshooting

- **Instagram "Invalid OAuth": ** Refresh access token, use Long-Lived Token
- **LinkedIn "Not Authorized"**: Check org membership, ensure Marketing Developer Platform access
- **ClickUp "401 Unauthorized"**: Verify API token is current, regenerate if needed
- **Twitter "Can't Tweet"**: Ensure you have Elevated access approval from Twitter

---

## Production Checklist

- [ ] All API tokens in production `.env` (never commit to git)
- [ ] Long-lived tokens obtained for Meta/LinkedIn
- [ ] Email service (Resend) configured
- [ ] ClickUp webhooks pointing to production URL
- [ ] Supabase Auth configured with custom domain
- [ ] CORS settings correct for all APIs
- [ ] Rate limiting configured for agent APIs
- [ ] Logging/monitoring set up
- [ ] Database backups configured
