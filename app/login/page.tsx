'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError('Неверный email или пароль')
    } else {
      router.push('/admin') // Перекидываем в админку
      router.refresh()
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-brand-dark px-4">
      <div className="max-w-md w-full bg-brand-card p-8 rounded-xl border border-gray-800 shadow-2xl">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">Вход в панель управления</h1>
        
        {error && <div className="bg-red-900/50 text-red-200 p-3 rounded mb-4 text-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input 
              type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" 
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Пароль</label>
            <input 
              type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" 
            />
          </div>
          <button type="submit" className="w-full bg-brand-accent text-white font-bold py-3 rounded hover:bg-brand-accent-hover transition-colors">
            Войти
          </button>
        </form>
        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-gray-500 hover:text-white">Вернуться на сайт</Link>
        </div>
      </div>
    </main>
  )
}