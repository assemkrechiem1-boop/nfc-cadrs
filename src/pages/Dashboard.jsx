import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const [profile, setProfile] = useState({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [user, setUser] = useState(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) loadProfile(user.id)
    })
  }, [])

  async function loadProfile(userId) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single()
    if (data) setProfile(data)
  }

  async function saveProfile() {
    setSaving(true)
    await supabase.from('profiles').update(profile).eq('user_id', user.id)
    setMessage('تم الحفظ ✓')
    setSaving(false)
    setTimeout(() => setMessage(''), 3000)
  }

  async function logout() {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen bg-[#0f0a1e] text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">لوحة التحكم</h1>
          <div className="flex gap-3">
            {profile.slug && (
              <a href={'/card/' + profile.slug} target="_blank"
                className="bg-purple-600/20 border border-purple-500/30 text-purple-300 px-4 py-2 rounded-xl text-sm">
                👁 عرض بطاقتي
              </a>
            )}
            <button onClick={logout} className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-sm">
              خروج
            </button>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-4 space-y-4">
          <h2 className="font-bold text-purple-300">المعلومات الأساسية</h2>
          {[
            { key: 'name', label: 'الاسم' },
            { key: 'title', label: 'المسمى الوظيفي' },
            { key: 'company', label: 'الشركة' },
            { key: 'phone', label: 'الهاتف' },
            { key: 'location', label: 'الموقع' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="text-sm text-white/60 block mb-1">{label}</label>
              <input
                type="text"
                value={profile[key] || ''}
                onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          ))}
          <div>
            <label className="text-sm text-white/60 block mb-1">نبذة عني</label>
            <textarea
              value={profile.bio || ''}
              onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 h-24 resize-none"
            />
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-4 space-y-4">
          <h2 className="font-bold text-purple-300">روابط التواصل الاجتماعي</h2>
          {[
            { key: 'instagram', label: 'Instagram' },
            { key: 'facebook', label: 'Facebook' },
            { key: 'tiktok', label: 'TikTok' },
            { key: 'snapchat', label: 'Snapchat' },
            { key: 'twitter', label: 'X (Twitter)' },
            { key: 'linkedin', label: 'LinkedIn' },
            { key: 'youtube', label: 'YouTube' },
            { key: 'whatsapp', label: 'WhatsApp' },
            { key: 'telegram', label: 'Telegram' },
            { key: 'website', label: 'الموقع الإلكتروني' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="text-sm text-white/60 block mb-1">{label}</label>
              <input
                type="text"
                value={profile[key] || ''}
                onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))}
                placeholder="https://..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          ))}
        </div>

        {message && <p className="text-center text-green-400 mb-4">{message}</p>}
        <button
          onClick={saveProfile}
          disabled={saving}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl mb-8"
        >
          {saving ? 'جاري الحفظ...' : '💾 حفظ التغييرات'}
        </button>
      </div>
    </div>
  )
}