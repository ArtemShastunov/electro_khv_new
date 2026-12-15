'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<any>(null)
  const [status, setStatus] = useState<{type: 'error'|'success', text: string} | null>(null)

  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase.from('settings').select('*').limit(1).single()
      if (data) {
        setSettings(data)
      } else {
        setStatus({ type: 'error', text: 'Настройки не найдены в таблице settings: ' + (error?.message ?? 'пусто') })
      }
      setLoading(false)
    }
    fetchSettings()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setStatus(null)

    const { error } = await supabase
      .from('settings')
      .update({
        phone: settings.phone,
        email: settings.email,
        whatsapp: settings.whatsapp,
        telegram: settings.telegram,
        hero_title: settings.hero_title,
        hero_subtitle: settings.hero_subtitle,
        about_text: settings.about_text
      })
      .eq('id', settings.id)

    if (error) {
      setStatus({
        type: 'error',
        text: error.code === '42501'
          ? 'Отказано политикой RLS. Нужны политики для роли authenticated (см. supabase-setup.sql).'
          : 'Ошибка сохранения: ' + error.message
      })
    } else {
      setStatus({ type: 'success', text: 'Настройки успешно сохранены!' })
    }
    setSaving(false)
  }

  if (loading) return <p>Загрузка...</p>
  if (!settings) return <p className="text-red-400">Не удалось загрузить настройки.</p>

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold text-white mb-6">Настройки сайта</h1>
      
      {status && (
        <div className={`p-4 rounded mb-6 ${status.type === 'error' ? 'bg-red-900/50 text-red-200' : 'bg-green-900/50 text-green-200'}`}>
          {status.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 bg-brand-card p-6 rounded-lg border border-gray-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Номер телефона</label>
            <input type="text" value={settings.phone || ''} onChange={e => setSettings({...settings, phone: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Email</label>
            <input type="email" value={settings.email || ''} onChange={e => setSettings({...settings, email: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Ссылка на WhatsApp</label>
            <input type="text" value={settings.whatsapp || ''} onChange={e => setSettings({...settings, whatsapp: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Ссылка на Telegram</label>
            <input type="text" value={settings.telegram || ''} onChange={e => setSettings({...settings, telegram: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" />
          </div>
        </div>

        <hr className="border-gray-800" />

        <div>
          <label className="block text-sm text-gray-400 mb-2">Главный заголовок (Hero)</label>
          <input type="text" value={settings.hero_title || ''} onChange={e => setSettings({...settings, hero_title: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-2">Подзаголовок (Hero)</label>
          <textarea rows={3} value={settings.hero_subtitle || ''} onChange={e => setSettings({...settings, hero_subtitle: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-2">Текст "Обо мне"</label>
          <textarea rows={4} value={settings.about_text || ''} onChange={e => setSettings({...settings, about_text: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent focus:outline-none" />
        </div>

        <button type="submit" disabled={saving} className="bg-brand-accent text-white font-bold py-2 px-6 rounded hover:bg-brand-accent-hover transition-colors disabled:opacity-50">
          {saving ? 'Сохранение...' : 'Сохранить настройки'}
        </button>
      </form>
    </div>
  )
}