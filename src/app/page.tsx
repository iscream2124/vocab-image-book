import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import VocabBook from '@/components/VocabBook'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: words } = await supabase
    .from('words')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return <VocabBook initialWords={words ?? []} userEmail={user.email ?? ''} />
}
