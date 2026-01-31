#!/bin/bash

# deeptether Setup Script
# Run this after cloning the repository

echo "🔗 deeptether Setup"
echo "=================="

# Check for .env file
if [ ! -f .env.local ]; then
  echo "⚠️  No .env.local found. Creating from template..."
  cp .env.example .env.local
  echo "📝 Please fill in your credentials in .env.local"
  echo "   - NEXT_PUBLIC_SUPABASE_URL"
  echo "   - NEXT_PUBLIC_SUPABASE_ANON_KEY"
  echo "   - OPENAI_API_KEY"
  exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check Supabase CLI
if ! command -v supabase &> /dev/null; then
  echo "⚠️  Supabase CLI not found. Installing..."
  npm install -g supabase
fi

# Link Supabase project (if configured)
if [ -f supabase/config.json ]; then
  echo "🔗 Linking Supabase project..."
  supabase link
fi

# Run database migrations
echo "🗄️  Setting up database..."
supabase db push

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Start the development server:"
echo "   npm run dev"
echo ""
echo "2. For local testing with ngrok:"
echo "   npm run dev"
echo "   # In another terminal:"
echo "   ngrok http 3000"
echo ""
echo "3. Configure ngrok URL in Supabase:"
echo "   - Go to Authentication > URL Configuration"
echo "   - Add your ngrok URL to Site URL and Redirect URLs"
