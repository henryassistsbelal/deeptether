# deeptether 🔗

**Privacy-first AI matchmaking app** — Discover meaningful connections through AI-powered conversations that respect your privacy.

## About

deeptether is a dating app that uses AI to help users discover compatible partners. Unlike traditional dating apps that rely on static bios, deeptether engages users in private conversations to understand their preferences, values, and interests.

### Key Privacy Principles

- **End-to-end encryption** — All conversations are encrypted
- **No raw data storage** — Only synthesized preference vectors are stored
- **User control** — Full data export and deletion capabilities
- **Transparent matching** — After mutual match, users see WHY they're compatible

## Tech Stack

- **Frontend:** Next.js 15 + React 19 + Tailwind CSS
- **Backend:** Supabase (Auth, Database, Edge Functions)
- **AI:** OpenAI GPT-4 for conversation, Embeddings for matching
- **Hosting:** Vercel + Supabase

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd deeptether
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Fill in your credentials in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase anon key
- `OPENAI_API_KEY` — Your OpenAI API key

5. Set up the database:
```bash
# Create a new Supabase project and run the schema:
supabase db push
```

6. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
deeptether/
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   ├── onboarding/        # AI conversation onboarding
│   ├── matches/           # Match discovery dashboard
│   └── api/               # API routes
├── components/            # React components
├── lib/                   # Utilities and helpers
│   └── supabase/          # Supabase client configuration
├── types/                 # TypeScript type definitions
└── supabase/              # Database schema and migrations
```

## Increments

### Increment 1: Foundation ✅ (in progress)
- User sign-up with email verification
- AI onboarding conversation (basic preferences)
- Profile creation (photos, bio, basic info)
- Simple vector-based matching
- Browse potential matches

### Increment 2: Matching & Discovery (planned)
- Two-way matching system
- Match notifications
- Basic encrypted messaging

### Increment 3: Match Revelation (planned)
- Reveal compatibility reasons after mutual match
- Compatibility score breakdown
- Shared interests visualization

### Increment 4: Advanced Features (planned)
- Video calls
- AI-powered icebreakers
- Relationship goals tracking
- Advanced preference tuning

## Database Schema

See `supabase/schema.sql` for the complete database schema including:

- `profiles` — User profiles (linked to auth.users)
- `user_preferences` — Structured preferences
- `match_vectors` — Synthesized embedding vectors
- `matches` — Two-way match records
- `messages` — E2E encrypted messages

## API Routes

- `POST /api/auth/*` — Authentication handlers
- `POST /api/onboarding/*` — AI conversation endpoints
- `POST /api/matches/*` — Matching algorithm

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License — see LICENSE file for details.

## Contact

Questions? Reach out to the team.
