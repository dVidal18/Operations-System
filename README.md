# Pixxel Operations

A content operations management system built with Next.js, Supabase, and Claude API.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Copy `.env.local.example` to `.env.local` and fill in your keys:
```bash
cp .env.local.example .env.local
```

Required environment variables:
- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key
- `NEXT_PUBLIC_ANTHROPIC_API_KEY` — Anthropic API key (for Claude)
- `CLICKUP_API_TOKEN` — ClickUp API token (optional)

### 3. Set Up Database
1. Create a new Supabase project at https://supabase.com
2. Go to SQL Editor
3. Copy and run the SQL from `database.sql`

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
pixxel-operations/
├── src/
│   ├── app/           # Next.js app router pages
│   ├── components/    # React components
│   └── lib/           # Utilities and config
├── public/            # Static assets
├── database.sql       # Database schema
└── package.json
```

## Features

- **Auth** — Email login/signup with Supabase
- **Tickets** — Create and manage content requests
- **Dashboard** — View tickets with filters and metrics
- **Planning Agent** — AI-powered content planning (Week 2)
- **Content Generation** — AI content creation (Week 2)
- **Approvals** — Review and approval workflow (Week 3)

## Development

### Build for Production
```bash
npm run build
npm start
```

### Run Linter
```bash
npm run lint
```

## Next Steps

See `output/pixxel-operations-blueprint.md` for the complete architecture and build order.
