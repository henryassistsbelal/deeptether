'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

type Match = {
  id: string
  display_name: string
  birth_date: string
  location: string
  bio: string
  photos: string[]
  compatibility_score: number
}

export default function MatchesClient() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
        return
      }

      // Get profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      setProfile(profileData)

      if (!profileData?.onboarding_completed) {
        router.push('/onboarding')
        return
      }

      // Fetch matches from API
      const response = await fetch(`/api/matches?user_id=${user.id}&limit=20`)
      const data = await response.json()

      if (data.matches) {
        setMatches(data.matches)
      }
    } catch (error) {
      console.error('Error loading matches:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return '?'
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <span className="text-4xl animate-pulse">🔗</span>
          <p className="mt-4 text-gray-600">Finding your matches...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🔗</span>
            <h1 className="text-xl font-bold text-gray-900">deeptether</h1>
          </div>
          <div className="flex items-center gap-4">
            <a href="/profile" className="text-sm text-gray-600 hover:text-gray-900">
              Profile
            </a>
            <form action="/auth/logout" method="post">
              <button className="text-sm text-gray-600 hover:text-gray-900">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Discover your connections</h2>
          <p className="text-gray-600">
            {matches.length > 0 
              ? `Based on your preferences, here are ${matches.length} potential matches`
              : 'Complete your profile to see matches'}
          </p>
        </div>

        {/* Privacy reminder */}
        <div className="mb-8 p-4 bg-purple-50 rounded-lg flex items-center gap-3">
          <span className="text-2xl">🔒</span>
          <p className="text-sm text-purple-800">
            Your matches are based on synthesized preferences, not raw data. Your conversations remain private.
          </p>
        </div>

        {/* Empty state */}
        {matches.length === 0 && (
          <div className="text-center py-12">
            <span className="text-6xl mb-4 block">👥</span>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No matches yet</h3>
            <p className="text-gray-600 mb-6">
              More people are joining deeptether every day. Check back soon!
            </p>
            <a href="/profile" className="inline-block px-6 py-3 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition-colors">
              Complete Your Profile
            </a>
          </div>
        )}

        {/* Matches Grid */}
        {matches.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match) => (
              <div
                key={match.id}
                className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Photo */}
                <div className="aspect-[4/5] relative">
                  {match.photos && match.photos.length > 0 ? (
                    <img
                      src={match.photos[0]}
                      alt={match.display_name || 'Match'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                      <span className="text-6xl">👤</span>
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium">
                    {Math.round(match.compatibility_score * 100)}% match
                  </div>
                </div>

                {/* Info */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {match.display_name || 'User'}, {calculateAge(match.birth_date)}
                      </h3>
                      {match.location && (
                        <p className="text-sm text-gray-500">{match.location}</p>
                      )}
                    </div>
                  </div>
                  {match.bio && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{match.bio}</p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button className="flex-1 py-3 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition-colors">
                      Connect
                    </button>
                    <button className="p-3 border-2 border-gray-200 rounded-full hover:border-gray-300 transition-colors">
                      <span className="text-xl">💬</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More */}
        {matches.length > 0 && (
          <div className="text-center mt-12">
            <button className="px-8 py-4 border-2 border-purple-600 text-purple-600 rounded-full font-semibold hover:bg-purple-50 transition-colors">
              Load More Matches
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
