'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { getPortfolioImages, type PortfolioImage } from '../../../lib/portfolio'

export default function AdminPortfolioPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<any>({})
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  // Галерея в редактировании живёт отдельно от formData: это ещё не
  // сохранённое состояние, отменять его нужно вместе с формой.
  const [gallery, setGallery] = useState<PortfolioImage[]>([])

  const fetchItems = async () => {
    const { data, error } = await supabase.from('portfolio').select('*').order('id', { ascending: false })
    if (error) {
      setStatus({ type: 'error', text: 'Ошибка загрузки портфолио: ' + error.message })
    } else {
      setItems(data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => { fetchItems() }, [])

  const handleEdit = (item: any) => {
    setStatus(null)
    setFormData(item)
    setGallery(getPortfolioImages(item))
    setIsEditing(true)
  }

  const handleAddNew = () => {
    setStatus(null)
    setFormData({ title: '', category: 'shield', description: '' })
    setGallery([])
    setIsEditing(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return

    try {
      setUploading(true)
      setStatus(null)

      const uploaded: PortfolioImage[] = []

      for (const file of files) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`

        const { error: uploadError } = await supabase.storage
          .from('portfolio')
          .upload(fileName, file, { cacheControl: '3600', upsert: false })

        if (uploadError) {
          throw new Error(
            uploadError.message.includes('not found')
              ? 'Бакет "portfolio" не найден в Supabase Storage. Выполните supabase-setup.sql.'
              : `Файл ${file.name}: ${uploadError.message}`
          )
        }

        const { data } = supabase.storage.from('portfolio').getPublicUrl(fileName)
        uploaded.push({ url: data.publicUrl, name: file.name })
      }

      setGallery((prev) => [...prev, ...uploaded])
      setStatus({
        type: 'success',
        text: `Загружено фото: ${uploaded.length}. Не забудьте нажать "Сохранить".`,
      })
    } catch (error: any) {
      setStatus({ type: 'error', text: 'Ошибка загрузки фото: ' + error.message })
    } finally {
      setUploading(false)
      // Позволяет выбрать те же файлы повторно
      e.target.value = ''
    }
  }

  const handleRemoveImage = (index: number) => {
    setGallery((prev) => prev.filter((_, i) => i !== index))
  }

  const handleMakeCover = (index: number) => {
    setGallery((prev) => {
      const next = [...prev]
      const [picked] = next.splice(index, 1)
      return [picked, ...next]
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSaving(true)
      setStatus(null)

      // Отправляем только поля формы: id, created_at и прочее из строки БД ломать запись
      const payload = {
        title: formData.title?.trim(),
        category: formData.category,
        description: formData.description,
        images: gallery,
        // Обложка дублируется в image_url для совместности со старым выводом
        image_url: gallery[0]?.url || null,
      }

      if (!payload.title) throw new Error('Название объекта не может быть пустым')

      const { error } = formData.id
        ? await supabase.from('portfolio').update(payload).eq('id', formData.id)
        : await supabase.from('portfolio').insert([payload])

      if (error) {
        throw new Error(
          error.code === '42501'
            ? 'Отказано политикой RLS. Выполните supabase-setup.sql.'
            : error.code === '42703'
              ? 'Колонка images отсутствует. Выполните supabase-setup.sql в SQL Editor.'
              : error.message
        )
      }

      setIsEditing(false)
      setStatus({ type: 'success', text: formData.id ? 'Работа обновлена!' : 'Работа добавлена!' })
      fetchItems()
    } catch (error: any) {
      setStatus({ type: 'error', text: 'Ошибка сохранения: ' + error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить работу из портфолио?')) return
    const { error } = await supabase.from('portfolio').delete().eq('id', id)
    if (error) {
      setStatus({ type: 'error', text: 'Ошибка удаления: ' + error.message })
      return
    }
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

          {status && (
            <div className={`p-3 rounded text-sm ${status.type === 'error' ? 'bg-red-900/50 text-red-200' : 'bg-green-900/50 text-green-200'}`}>
              {status.text}
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-400 mb-1">Название объекта</label>
            <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
          </div>
          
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
            <label className="block text-sm text-gray-400 mb-1">
              Фотографии ({gallery.length})
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={handleImageUpload}
              className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-brand-accent file:text-white hover:file:bg-brand-accent-hover"
            />
            <p className="text-xs text-gray-500 mt-1">
              Можно выбрать несколько файлов сразу. Первое фото — обложка карточки.
            </p>
            {uploading && <p className="text-brand-accent text-xs mt-1">Загрузка...</p>}

            {gallery.length > 0 && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {gallery.map((img, index) => (
                  <div key={img.url} className="relative group">
                    <img
                      src={img.url}
                      alt={img.name || `Фото ${index + 1}`}
                      className="w-full h-24 object-cover rounded border border-gray-700"
                    />
                    {index === 0 && (
                      <span className="absolute top-1 left-1 bg-brand-accent text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        Обложка
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 flex bg-brand-dark/90 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
                      {index !== 0 && (
                        <button
                          type="button"
                          onClick={() => handleMakeCover(index)}
                          className="flex-1 py-1 text-blue-300 hover:text-blue-200"
                        >
                          В обложку
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="flex-1 py-1 text-red-400 hover:text-red-300"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Описание работ</label>
            <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-2 bg-brand-dark border border-gray-700 rounded text-white focus:border-brand-accent" />
          </div>

          <div className="flex gap-4 pt-2">
            <button type="submit" disabled={uploading || saving} className="bg-brand-accent text-white font-bold py-2 px-6 rounded hover:bg-brand-accent-hover disabled:opacity-50">{saving ? 'Сохранение...' : 'Сохранить'}</button>
            <button type="button" onClick={() => setIsEditing(false)} className="bg-gray-700 text-white font-bold py-2 px-6 rounded hover:bg-gray-600">Отмена</button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.length === 0 && <p className="text-gray-500">Работ пока нет.</p>}
          {items.map((item) => {
            const photos = getPortfolioImages(item)
            return (
            <div key={item.id} className="bg-brand-card rounded-lg overflow-hidden border border-gray-800 flex flex-col">
              {photos[0] ? (
                <img src={photos[0].url} alt={item.title} className="w-full h-48 object-cover" />
              ) : (
                <div className="w-full h-48 flex items-center justify-center text-gray-600 bg-brand-dark">Нет фото</div>
              )}
              <div className="p-4 flex-grow flex flex-col">
                <h3 className="font-bold text-white text-lg">{item.title}</h3>
                {photos.length > 1 && (
                  <span className="text-xs text-brand-accent font-medium mb-2">{photos.length} фото</span>
                )}
                <p className="text-sm text-gray-400 mb-4 flex-grow">{item.description}</p>
                <div className="flex gap-4 mt-auto pt-4 border-t border-gray-800">
                  <button onClick={() => handleEdit(item)} className="text-blue-400 hover:text-blue-300 text-sm">Редактировать</button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-300 text-sm">Удалить</button>
                </div>
              </div>
            </div>
            )
          })}
        </div>
      )}
    </div>
  )
}