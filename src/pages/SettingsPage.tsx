import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, BUCKET_AVATARS, BUCKET_BANNERS } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { uploadImage } from '@/lib/utils'
import { Avatar } from '@/components/ui/Avatar'
import { FullSpinner } from '@/components/ui/Spinner'

export function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [bannerUrl, setBannerUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState(false)
  const avatarInput = useRef<HTMLInputElement>(null)
  const bannerInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name)
      setUsername(profile.username)
      setBio(profile.bio ?? '')
      setAvatarUrl(profile.avatar_url)
      setBannerUrl(profile.banner_url)
    }
  }, [profile])

  if (!profile || !user) return <FullSpinner label="profile" />

  async function handleUpload(kind: 'avatar' | 'banner', file: File) {
    setError(null)
    const bucket = kind === 'avatar' ? BUCKET_AVATARS : BUCKET_BANNERS
    const { url, error } = await uploadImage(bucket, user!.id, file)
    if (error) {
      setError(error)
      return
    }
    if (kind === 'avatar') setAvatarUrl(url)
    else setBannerUrl(url)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setOk(false)

    const cleanUser = username.trim().toLowerCase()
    if (!/^[a-z0-9_]{3,20}$/.test(cleanUser)) {
      setError('username: только a-z, 0-9, _, длина 3–20')
      setBusy(false)
      return
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName.trim() || 'anon',
        username: cleanUser,
        bio: bio.trim() || null,
        avatar_url: avatarUrl,
        banner_url: bannerUrl,
      })
      .eq('id', user!.id)

    setBusy(false)
    if (error) {
      setError(error.message.includes('duplicate') ? 'Этот @username уже занят' : error.message)
      return
    }
    await refreshProfile()
    setOk(true)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="panel">
        <div className="panel-header">
          <span className="tui-dots" />
          <span>~/settings/profile</span>
        </div>

        <form onSubmit={save} className="space-y-5 p-4">
          {/* banner + avatar preview */}
          <div className="overflow-hidden rounded-lg border border-term-700/60">
            <div
              className="relative h-32 grid-bg bg-term-850"
              style={
                bannerUrl
                  ? { backgroundImage: `url(${bannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                  : undefined
              }
            >
              <button
                type="button"
                onClick={() => bannerInput.current?.click()}
                className="absolute right-2 top-2 btn btn-ghost py-1 text-xs"
              >
                ✎ banner
              </button>
              <input
                ref={bannerInput}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => e.target.files?.[0] && handleUpload('banner', e.target.files[0])}
              />
            </div>
            <div className="flex items-end gap-3 p-3">
              <button type="button" onClick={() => avatarInput.current?.click()} className="-mt-10 rounded-lg border-2 border-term-900">
                <Avatar src={avatarUrl} name={displayName || 'a'} size={72} />
              </button>
              <input
                ref={avatarInput}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => e.target.files?.[0] && handleUpload('avatar', e.target.files[0])}
              />
              <button
                type="button"
                onClick={() => avatarInput.current?.click()}
                className="btn btn-ghost py-1 text-xs"
              >
                ✎ avatar
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-dim">$ display_name (ник)</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={40}
              className="input"
              placeholder="Твоё имя"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-dim">$ username (@handle)</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neon-green">@</span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                maxLength={20}
                className="input pl-7"
                placeholder="example"
              />
            </div>
            <p className="mt-1 text-xs text-ink-faint">a-z, 0-9, _ — длина 3–20</p>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-dim">$ bio (описание)</label>
            <textarea
              rows={4}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input resize-y"
              placeholder="// расскажи о себе"
            />
            <p className="mt-1 text-right text-xs text-ink-faint">{bio.length}/500</p>
          </div>

          {error && <p className="text-sm text-neon-red">✗ {error}</p>}
          {ok && <p className="text-sm text-neon-green">✓ профиль сохранён</p>}

          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn btn-primary">
              {busy ? 'saving…' : '> save'}
            </button>
            <button type="button" onClick={() => navigate(`/u/${profile.username}`)} className="btn btn-ghost">
              view profile
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
