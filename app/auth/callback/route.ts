'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code')
      const next = searchParams.get('next') || '/onboarding'

      if (code) {
        try {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) throw error

          // Create profile if it doesn't exist
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            const { data: existingProfile } = await supabase
              .from('profiles')
              .select('id')
              .eq('id', user.id)
              .single()

            if (!existingProfile) {
              await supabase.from('profiles').insert({
                id: user.id,
                email: user.email,
                onboarding_completed: false,
                onboarding_step: 0,
              })
            }
          }

          router.push(next)
        } catch (err: any) {
          setError(err.message)
        }
      } else {
        setError('No authorization code received')
      }
    }

    handleCallback()
  }, [searchParams, router, supabase])

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Authentication Error</h1>
          <p className="text-gray-600">{error}</p>
          <a href="/auth/login" className="mt-4 inline-block text-purple-600 hover:text-purple-700">
            Return to login
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Confirming your account...</h1>
        <p className="text-gray-600">Please wait while we verify your email.</p>
      </div>
    </div>
  )
}
