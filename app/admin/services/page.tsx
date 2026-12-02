'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

export default function AdminServicesPage() {
  const [services, setServices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<any>({})

  const fetchServices = async () => {
    const { data } = await supabase.from('services').select('*').order('order')
    if (data) setServices(data)
    setLoading(false)
  }

  useEffect(() => { fetchServices() }, [])

  const handleEdit = (service: any) => {
    setFormData(service)
    setIsEditing(true)
  }

  const handleAddNew = () => {
    setFormData({ title: '', slug: '', short_description: '', price_from: '', order: services.length + 1 })
    setIsEditing(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.id) {
      // Обновляем существующую
      await supabase.from('services').update(formData).eq('id', formData.id)
    } else {
      // Создаем новую
      await supabase.from('services').insert([formData])
    }
    setIsEditing(false)
    fetchServices()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить услугу?')) return
    await supabase.from('services').delete().eq('id', id)
    fetchServices()
  }

  if (loading) return <p>Загрузка...</p>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Управление услугами</h1>
        {!isEditing && (
          <button onClick={handleAddNew} className="bg-brand-accent text-white px-4 py-2 rounded hover:bg-brand-accent-hover transition-colors font-bold">
            + Добавить услугу
          </button>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSave} className="bg-brand-card p-6 rounded-lg border border-gray-800 space-y-4 max-w-2xl">
          <h2 className="text-xl font-bold text-white mb-4">{formData.id ? 'Редактировать' : 'Новая'} услугу</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Название</label>
              <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">URL (slug) на английском</label>
              <input required type="text" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Цена (от)</label>
              <input required type="text" value={formData.price_from} onChange={e => setFormData({...formData, price_from: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Порядок вывода</label>
              <input type="number" value={formData.order} onChange={e => setFormData({...formData, order: parseInt(e.target.value)})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Краткое описание</label>
            <textarea required rows={3} value={formData.short_description} onChange={e => setFormData({...formData, short_description: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
          </div>
          <div className="flex gap-4 pt-2">
            <button type="submit" className="bg-brand-accent text-white font-bold py-2 px-6 rounded hover:bg-brand-accent-hover">Сохранить</button>
            <button type="button" onClick={() => setIsEditing(false)} className="bg-gray-700 text-white font-bold py-2 px-6 rounded hover:bg-gray-600">Отмена</button>
          </div>
        </form>
      ) : (
        <div className="bg-brand-card rounded-lg border border-gray-800 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-800 text-gray-400">
              <tr>
                <th className="p-4">Порядок</th>
                <th className="p-4">Название</th>
                <th className="p-4">Цена</th>
                <th className="p-4">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-gray-800/50">
                  <td className="p-4">{s.order}</td>
                  <td className="p-4 font-medium text-white">{s.title}</td>
                  <td className="p-4 text-brand-accent">{s.price_from}</td>
                  <td className="p-4 flex gap-4">
                    <button onClick={() => handleEdit(s)} className="text-blue-400 hover:text-blue-300">Редактировать</button>
                    <button onClick={() => handleDelete(s.id)} className="text-red-400 hover:text-red-300">Удалить</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}