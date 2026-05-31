import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminDashboard() {
  const [customers, setCustomers] = useState([])
  const [stats, setStats] = useState({ total: 0, active: 0, views: 0 })
  const [showModal, setShowModal] = useState(false)
  const [newUser, setNewUser] = useState({ email: '', password: '', name: '', slug: '' })
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadCustomers()
  }, [])

  async function loadCustomers() {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_admin', false)
      .order('created_at', { ascending: false })
    if (data) {
      setCustomers(data)
      setStats({
        total: data.length,
        active: data.filter(c => c.active).length,
        views: data.reduce((sum, c) => sum + (c.views || 0), 0)
      })
    }
  }

  async function toggleActive(id, current) {
    await supabase.from('profiles').update({ active: !current }).eq('id', id)
    loadCustomers()
  }

  async function logout() {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen bg-[#0f0a1e] text-white p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">لوحة الأدمين 👑</h1>
          <button onClick={logout} className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-sm">
            خروج
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'إجمالي الزبائن', value: stats.total, icon: '👥' },
            { label: 'الحسابات النشطة', value: stats.active, icon: '✅' },
            { label: 'إجمالي المشاهدات', value: stats.views, icon: '👁' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
              <div className="text-3xl mb-2">{icon}</div>
              <div className="text-2xl font-bold text-purple-400">{value}</div>
              <div className="text-sm text-white/50 mt-1">{label}</div>
            </div>
          ))}
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-xl font-bold mb-6"
        >
          + إضافة زبون جديد
        </button>

        {message && <p className="text-green-400 mb-4">{message}</p>}

        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-white/10">
              <tr>
                <th className="p-4 text-right text-white/50 font-normal">الاسم</th>
                <th className="p-4 text-right text-white/50 font-normal">Slug</th>
                <th className="p-4 text-right text-white/50 font-normal">المشاهدات</th>
                <th className="p-4 text-right text-white/50 font-normal">الحالة</th>
                <th className="p-4 text-right text-white/50 font-normal">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.id} className="border-b border-white/5">
                  <td className="p-4">{c.name || '—'}</td>
                  <td className="p-4">
                    <a href={'/card/' + c.slug} target="_blank" className="text-purple-400">{c.slug}</a>
                  </td>
                  <td className="p-4">{c.views || 0}</td>
                  <td className="p-4">
                    <span className={'px-3 py-1 rounded-full text-xs ' + (c.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400')}>
                      {c.active ? 'نشط' : 'معطّل'}
                    </span>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleActive(c.id, c.active)}
                      className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg"
                    >
                      {c.active ? 'تعطيل' : 'تفعيل'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-[#1a0f2e] border border-white/10 rounded-2xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">إضافة زبون جديد</h2>
              <div className="space-y-3">
                {[
                  { key: 'name', label: 'الاسم', type: 'text' },
                  { key: 'slug', label: 'Slug (مثل: ABC123)', type: 'text' },
                  { key: 'email', label: 'البريد الإلكتروني', type: 'email' },
                  { key: 'password', label: 'كلمة المرور', type: 'password' },
                ].map(({ key, label, type }) => (
                  <div key={key}>
                    <label className="text-sm text-white/60 block mb-1">{label}</label>
                    <input
                      type={type}
                      value={newUser[key]}
                      onChange={e => setNewUser(p => ({ ...p, [key]: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                ))}
              </div>
              <p className="text-white/40 text-xs mt-3">* بعد الإنشاء أضف الـ profile يدوياً من Supabase</p>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowModal(false)} className="flex-1 bg-white/5 py-3 rounded-xl">
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}