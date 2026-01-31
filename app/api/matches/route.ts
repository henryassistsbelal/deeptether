import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Simple similarity matching (to be enhanced with vector embeddings)
function calculateSimilarity(userA: any, userB: any): number {
  let score = 0
  let factors = 0

  // Location matching
  if (userA.location && userB.location && 
      userA.location.toLowerCase() === userB.location.toLowerCase()) {
    score += 0.3
  }
  factors += 0.3

  // Age proximity (within 5 years = full match)
  if (userA.birth_date && userB.birth_date) {
    const ageA = new Date().getFullYear() - new Date(userA.birth_date).getFullYear()
    const ageB = new Date().getFullYear() - new Date(userB.birth_date).getFullYear()
    const ageDiff = Math.abs(ageA - ageB)
    if (ageDiff <= 5) {
      score += 0.3
    } else if (ageDiff <= 10) {
      score += 0.15
    }
    factors += 0.3
  }

  // Gender preference matching (simplified)
  // In production, this would use proper vector similarity
  score += 0.4
  factors += 0.4

  return score / factors
}

export async function GET(request: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get('limit') || '10')
  const userId = searchParams.get('user_id')

  if (!userId) {
    return NextResponse.json({ error: 'user_id required' }, { status: 400 })
  }

  try {
    // Get current user's profile
    const { data: currentUser } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get other users who have completed onboarding
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', userId)
      .eq('onboarding_completed', true)
      .limit(100) // Get candidates first

    if (error) throw error

    // Calculate compatibility scores
    const scoredProfiles = profiles
      .map(profile => ({
        ...profile,
        compatibility_score: calculateSimilarity(currentUser, profile),
      }))
      .sort((a, b) => b.compatibility_score - a.compatibility_score)
      .slice(0, limit)

    return NextResponse.json({ matches: scoredProfiles })
  } catch (error: any) {
    console.error('Matching error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
