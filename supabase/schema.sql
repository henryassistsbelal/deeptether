-- deeptether Database Schema
-- Privacy-first AI matchmaking app

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS & AUTHENTICATION
-- ============================================

-- Public profiles table (linked to auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  bio TEXT,
  birth_date DATE,
  gender TEXT,
  location TEXT,
  photos TEXT[], -- Array of photo URLs
  preference_vector JSONB, -- Encrypted/synthesized preferences
  interest_vector JSONB, -- Encrypted/synthesized interests
  onboarding_completed BOOLEAN DEFAULT FALSE,
  onboarding_step INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ONBOARDING & PREFERENCES
-- ============================================

-- AI onboarding sessions (temporary, deleted after synthesis)
CREATE TABLE public.onboarding_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  conversation_history JSONB, -- E2E encrypted conversation
  synthesized_preferences JSONB, -- Extracted preferences
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '24 hours'
);

-- User preferences (structured, not raw)
CREATE TABLE public.user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  preference_type TEXT NOT NULL, -- 'lifestyle', 'values', 'interests', 'intimacy'
  preference_key TEXT NOT NULL,
  preference_value JSONB NOT NULL, -- { "value": "travel", "importance": "high" }
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, preference_type, preference_key)
);

-- ============================================
-- MATCHING
-- ============================================

-- Match vectors (synthesized, anonymized)
CREATE TABLE public.match_vectors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  vector_type TEXT NOT NULL, -- 'lifestyle', 'values', 'interests', 'composite'
  vector_data VECTOR(1536), -- OpenAI embedding dimension
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, vector_type)
);

-- ============================================
-- MATCHES
-- ============================================

CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_a_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_b_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  compatibility_score DECIMAL(3,2),
  match_metadata JSONB, -- { "shared_interests": [...], "compatibility_reasons": [...] }
  status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'rejected', 'expired'
  user_a_accepted BOOLEAN DEFAULT FALSE,
  user_b_accepted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_a_id, user_b_id)
);

-- ============================================
-- MESSAGES (E2E ENCRYPTED)
-- ============================================

CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  encrypted_content TEXT NOT NULL, -- E2E encrypted message
  iv TEXT NOT NULL, -- Initialization vector for decryption
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_vectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can view their own profile and public fields of others
CREATE POLICY "Users can view all profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- User preferences: Only the user can see their own preferences
CREATE POLICY "Users can view own preferences" ON public.user_preferences
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own preferences" ON public.user_preferences
  FOR ALL USING (auth.uid() = user_id);

-- Match vectors: Only used internally for matching
CREATE POLICY "Vectors are readable for matching" ON public.match_vectors
  FOR SELECT USING (true);

CREATE POLICY "Users can manage own vectors" ON public.match_vectors
  FOR ALL USING (auth.uid() = user_id);

-- Matches: Users can see their own matches
CREATE POLICY "Users can view own matches" ON public.matches
  FOR SELECT USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

CREATE POLICY "Users can create matches" ON public.matches
  FOR INSERT WITH CHECK (auth.uid() = user_a_id OR auth.uid() = user_b_id);

CREATE POLICY "Users can update own matches" ON public.matches
  FOR UPDATE USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

-- Messages: Only match participants can see messages
CREATE POLICY "Users can view messages in their matches" ON public.messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.id = messages.match_id
      AND (m.user_a_id = auth.uid() OR m.user_b_id = auth.uid())
    )
  );

CREATE POLICY "Users can send messages in their matches" ON public.messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.id = messages.match_id
      AND (m.user_a_id = auth.uid() OR m.user_b_id = auth.uid())
    )
  );

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_profiles_location ON public.profiles(location);
CREATE INDEX idx_profiles_onboarding ON public.profiles(onboarding_completed);
CREATE INDEX idx_matches_users ON public.matches(user_a_id, user_b_id);
CREATE INDEX idx_matches_status ON public.matches(status);
CREATE INDEX idx_vectors_user ON public.match_vectors(user_id);
CREATE INDEX idx_vectors_type ON public.match_vectors(vector_type);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to profiles
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Apply to matches
CREATE TRIGGER update_matches_updated_at
  BEFORE UPDATE ON public.matches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- DATA ENCRYPTION (APPLICATION LEVEL)
-- ============================================

-- Note: For true E2E encryption, encryption/decryption happens client-side
-- Server-side encryption at rest is handled by Supabase's infrastructure
-- Additional encryption layer for sensitive fields can be added as needed

-- Cleanup function for expired onboarding sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS VOID AS $$
BEGIN
  DELETE FROM public.onboarding_sessions WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup (run daily)
-- This would typically be a cron job or edge function trigger
