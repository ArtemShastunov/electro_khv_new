'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/login')
      } else {
        setLoading(false)
      }
    }
    checkAuth()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return <div className="min-h-screen bg-brand-dark flex items-center justify-center text-white">Проверка доступа...</div>

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className="w-64 bg-brand-dark text-white flex flex-col border-r border-gray-800">
        <div className="p-6 text-xl font-bold border-b border-gray-800 text-brand-accent">
          Админ-панель
        </div>
        <nav className="flex-grow p-4 space-y-2">
          <Link href="/admin" className={`block px-4 py-2 rounded transition-colors ${pathname === '/admin' ? 'bg-brand-accent text-white' : 'hover:bg-brand-card'}`}>📋 Заявки</Link>
          <Link href="/admin/services" className={`block px-4 py-2 rounded transition-colors ${pathname === '/admin/services' ? 'bg-brand-accent text-white' : 'hover:bg-brand-card'}`}>🛠 Услуги</Link>
          <Link href="/admin/portfolio" className={`block px-4 py-2 rounded transition-colors ${pathname === '/admin/portfolio' ? 'bg-brand-accent text-white' : 'hover:bg-brand-card'}`}>🖼 Портфолио</Link>
          <Link href="/admin/settings" className={`block px-4 py-2 rounded transition-colors ${pathname === '/admin/settings' ? 'bg-brand-accent text-white' : 'hover:bg-brand-card'}`}>⚙️ Настройки сайта</Link>
        </nav>
        <div className="p-4 border-t border-gray-800">
          <Link href="/" target="_blank" className="block text-sm text-gray-400 hover:text-white mb-2">Открыть сайт ↗</Link>
          <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-red-400 hover:bg-red-900/20 rounded transition-colors">Выйти</button>
        </div>
      </aside>
      <main className="flex-grow p-8 bg-brand-dark text-gray-300">
        {children}
      </main>
    </div>
  )
}