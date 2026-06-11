import { isSupabaseConfigured } from '@/lib/supabase'

/** Shown when env vars are missing so the deploy isn't silently broken. */
export function ConfigBanner() {
  if (isSupabaseConfigured) return null
  return (
    <div className="border-b border-neon-amber/40 bg-neon-amber/10 px-4 py-2 text-center text-xs text-neon-amber">
      ⚠ Supabase не настроен. Задайте{' '}
      <code className="rounded bg-term-850 px-1">VITE_SUPABASE_URL</code> и{' '}
      <code className="rounded bg-term-850 px-1">VITE_SUPABASE_ANON_KEY</code> в переменных
      окружения Netlify (см. README).
    </div>
  )
}
