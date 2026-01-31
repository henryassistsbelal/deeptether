import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function MatchesPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return redirect('/auth/login')
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile?.onboarding_completed) {
    return redirect('/onboarding')
  }

  // TODO: Get matches based on vector similarity
  // For now, show sample matches
  const sampleMatches = [
    {
      id: '1',
      display_name: 'Alex',
      age: 28,
      location: 'Berlin',
      bio: 'Coffee enthusiast, weekend hiker, looking for meaningful connections.',
      compatibility_score: 0.92,
      photos: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'],
    },
    {
      id: '2',
      display_name: 'Jordan',
      age: 31,
      location: 'Berlin',
      bio: 'Book lover, amateur chef, always up for trying new things.',
      compatibility_score: 0.87,
      photos: ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400'],
    },
    {
      id: '3',
      display_name: 'Sam',
      age: 26,
      location: 'Berlin',
      bio: 'Art, music, and deep conversations. Let\'s explore together.',
      compatibility_score: 0.85,
      photos: ['https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400'],
    },
  ]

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
            <span className="text-sm text-gray-600">{profile.display_name || 'User'}</span>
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
          <p className="text-gray-600">Based on your preferences, here are your top matches</p>
        </div>

        {/* Privacy reminder */}
        <div className="mb-8 p-4 bg-purple-50 rounded-lg flex items-center gap-3">
          <span className="text-2xl">🔒</span>
          <p className="text-sm text-purple-800">
            Your matches are based on synthesized preferences, not raw data. Your conversations remain private.
          </p>
        </div>

        {/* Matches Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sampleMatches.map((match) => (
            <div
              key={match.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Photo */}
              <div className="aspect-[4/5] relative">
                <img
                  src={match.photos[0]}
                  alt={match.display_name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium">
                  {Math.round(match.compatibility_score * 100)}% match
                </div>
              </div>

              {/* Info */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {match.display_name}, {match.age}
                    </h3>
                    <p className="text-sm text-gray-500">{match.location}</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{match.bio}</p>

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

        {/* Load More */}
        <div className="text-center mt-12">
          <button className="px-8 py-4 border-2 border-purple-600 text-purple-600 rounded-full font-semibold hover:bg-purple-50 transition-colors">
            Load More Matches
          </button>
        </div>
      </div>
    </main>
  )
}
