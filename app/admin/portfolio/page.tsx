'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

export default function AdminPortfolioPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<any>({})
  const [uploading, setUploading] = useState(false)

  const fetchItems = async () => {
    const { data } = await supabase.from('portfolio').select('*').order('id', { ascending: false })
    if (data) setItems(data)
    setLoading(false)
  }

  useEffect(() => { fetchItems() }, [])

  const handleEdit = (item: any) => {
    setFormData(item)
    setIsEditing(true)
  }

  const handleAddNew = () => {
    setFormData({ title: '', category: 'shield', description: '', image_url: '' })
    setIsEditing(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true)
      if (!e.target.files || e.target.files.length === 0) return
      
      const file = e.target.files[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      
      // Загружаем в Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('portfolio')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      // Получаем публичную ссылку
      const { data } = supabase.storage.from('portfolio').getPublicUrl(fileName)
      
      setFormData({ ...formData, image_url: data.publicUrl })
    } catch (error: any) {
      alert('Ошибка загрузки фото: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.id) {
      await supabase.from('portfolio').update(formData).eq('id', formData.id)
    } else {
      await supabase.from('portfolio').insert([formData])
    }
    setIsEditing(false)
    fetchItems()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить работу из портфолио?')) return
    await supabase.from('portfolio').delete().eq('id', id)
    fetchItems()
  }

  if (loading) return <p>Загрузка...</p>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Портфолио</h1>
        {!isEditing && (
          <button onClick={handleAddNew} className="bg-brand-accent text-white px-4 py-2 rounded hover:bg-brand-accent-hover transition-colors font-bold">
            + Добавить работу
          </button>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSave} className="bg-brand-card p-6 rounded-lg border border-gray-800 space-y-4 max-w-2xl">
          <h2 className="text-xl font-bold text-white mb-4">{formData.id ? 'Редактировать' : 'Новая'} работу</h2>
          
          <div>
            <label className="block text-sm text-gray-400 mb-1">Название объекта</label>
            <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Категория</label>
              <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent">
                <option value="apartment">Квартира</option>
                <option value="house">Дом</option>
                <option value="office">Офис</option>
                <option value="shield">Щиты</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Фотография</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-brand-accent file:text-white hover:file:bg-brand-accent-hover" />
              {uploading && <p className="text-brand-accent text-xs mt-1">Загрузка...</p>}
              {formData.image_url && <img src={formData.image_url} className="mt-4 h-32 rounded object-cover border border-gray-700" />}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Описание работ</label>
            <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
          </div>

          <div className="flex gap-4 pt-2">
            <button type="submit" disabled={uploading} className="bg-brand-accent text-white font-bold py-2 px-6 rounded hover:bg-brand-accent-hover disabled:opacity-50">Сохранить</button>
            <button type="button" onClick={() => setIsEditing(false)} className="bg-gray-700 text-white font-bold py-2 px-6 rounded hover:bg-gray-600">Отмена</button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className="bg-brand-card rounded-lg overflow-hidden border border-gray-800 flex flex-col">
              {item.image_url && <img src={item.image_url} className="w-full h-48 object-cover" />}
              <div className="p-4 flex-grow flex flex-col">
                <h3 className="font-bold text-white text-lg">{item.title}</h3>
                <p className="text-sm text-gray-400 mb-4 flex-grow">{item.description}</p>
                <div className="flex gap-4 mt-auto pt-4 border-t border-gray-800">
                  <button onClick={() => handleEdit(item)} className="text-blue-400 hover:text-blue-300 text-sm">Редактировать</button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-300 text-sm">Удалить</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}