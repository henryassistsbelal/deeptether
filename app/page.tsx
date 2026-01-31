import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    // Check if user has completed onboarding
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarding_completed')
      .eq('id', user.id)
      .single()

    if (!profile?.onboarding_completed) {
      return Response.redirect(new URL('/onboarding', request.url))
    }

    return Response.redirect(new URL('/matches', request.url))
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-b from-purple-50 to-pink-50">
      <div className="max-w-2xl text-center space-y-8">
        {/* Logo */}
        <div className="text-6xl mb-4">🔗</div>
        
        {/* Headline */}
        <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          deeptether
        </h1>
        
        {/* Subheadline */}
        <p className="text-xl text-gray-600 leading-relaxed">
          Discover meaningful connections through AI-powered conversations.
          <br />
          Your privacy is our priority — only synthesized compatibility data is stored, never your raw conversations.
        </p>

        {/* CTA Buttons */}
        <div className="flex gap-4 justify-center mt-8">
          <Link
            href="/auth/signup"
            className="px-8 py-4 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/auth/login"
            className="px-8 py-4 border-2 border-purple-600 text-purple-600 rounded-full font-semibold hover:bg-purple-50 transition-colors"
          >
            Sign In
          </Link>
        </div>

        {/* Privacy Badge */}
        <div className="mt-12 flex items-center justify-center gap-2 text-sm text-gray-500">
          <span className="text-2xl">🔒</span>
          <span>End-to-end encrypted • No raw data stored • You control your data</span>
        </div>
      </div>
    </main>
  )
}
