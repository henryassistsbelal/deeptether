import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import MatchesClient from './MatchesClient'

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

  return <MatchesClient />
}
