import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function PublicCard() {
  const { slug } = useParams()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCard() {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('slug', slug)
        .eq('active', true)
        .single()
      if (data) {
        setProfile(data)
        await supabase
          .from('profiles')
          .update({ views: (data.views || 0) + 1 })
          .eq('slug', slug)
      }
      setLoading(false)
    }
    fetchCard()
  }, [slug])
  function downloadVCard() {
    const lines = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + profile.name, 'END:VCARD']
    const blob = new Blob([vcard], { type: 'text/vcard' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = profile.name + '.vcf'
    a.click()
  }

  if (loading) return (
    <div className="min-h-screen bg-[#0f0a1e] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!profile) return (
    <div className="min-h-screen bg-[#0f0a1e] flex items-center justify-center text-white">
      <p>البطاقة غير موجودة</p>
    </div>
  )
  const SOCIAL = [
    { key: 'instagram', label: 'Instagram', color: '#E1306C', emoji: '📸' },
    { key: 'facebook', label: 'Facebook', color: '#1877F2', emoji: '👥' },
    { key: 'tiktok', label: 'TikTok', color: '#010101', emoji: '🎵' },
    { key: 'snapchat', label: 'Snapchat', color: '#FFFC00', emoji: '👻' },
    { key: 'twitter', label: 'X', color: '#1DA1F2', emoji: '🐦' },
    { key: 'linkedin', label: 'LinkedIn', color: '#0A66C2', emoji: '💼' },
    { key: 'youtube', label: 'YouTube', color: '#FF0000', emoji: '▶️' },
    { key: 'whatsapp', label: 'WhatsApp', color: '#25D366', emoji: '💬' },
    { key: 'telegram', label: 'Telegram', color: '#229ED9', emoji: '✈️' },
    { key: 'website', label: 'Website', color: '#6B46C1', emoji: '🌐' },
  ]

  return (
    <div className="min-h-screen bg-[#0f0a1e] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
        <div className="bg-gradient-to-br from-purple-900 to-purple-600 h-32 relative">
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
           <img src={profile.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=' + profile.name} alt={profile.name} className="w-24 h-24 rounded-full border-4 border-white object-cover" />
          </div>
        </div>
        <div className="pt-14 pb-6 px-6 text-center">
          <h1 className="text-2xl font-bold text-white">{profile.name}</h1>
          {profile.title && <p className="text-purple-400 mt-1">{profile.title}</p>}
          {profile.company && <p className="text-white/60 text-sm mt-1">{profile.company}</p>}
          {profile.bio && <p className="text-white/70 text-sm mt-3">{profile.bio}</p>}
          <button onClick={downloadVCard} className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl transition-all">
            💾 حفظ جهة الاتصال
          </button>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {SOCIAL.map(({ key, color, emoji, label }) =>
              profile[key] ? (
                <a key={key} href={profile[key]} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl" style={{ backgroundColor: color }}>{emoji}</div>
                  <span className="text-white/50 text-xs">{label}</span>
                </a>
              ) : null
            )}
          </div>
         {profile.phone && <a href={'tel:' + profile.phone} className="mt-4 block text-purple-400">📞 {profile.phone}</a>}
        </div>
      </div>
    </div>
  )
}