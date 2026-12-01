'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { IMaskInput } from 'react-imask'

export default function LeadForm({ defaultService = '' }: { defaultService?: string }) {
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{ show: boolean, message: string, type: 'success' | 'error' }>({ show: false, message: '', type: 'success' })
  
  // Добавляем поле website (это наш honeypot)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    comment: '',
    service_type: defaultService,
    website: '' // <--- Ловушка
  })

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type }), 5000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Если бот заполнил скрытое поле "website", мы просто делаем вид, что всё ок,
    // но никуда ничего не отправляем.
    if (formData.website) {
      showToast('Заявка успешно отправлена!', 'success') // Обманываем бота
      return
    }

    setLoading(true)

    const res = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })

    if (res.ok) {
      showToast('Заявка успешно отправлена! Мы свяжемся с вами.', 'success')
      setFormData({ name: '', phone: '', comment: '', service_type: defaultService, website: '' })
    } else {
      showToast('Ошибка отправки. Попробуйте позже.', 'error')
    }
    setLoading(false)
  }

  return (
    <>
      {/* Toast */}
      <div className={`fixed top-24 right-4 z-[100] max-w-sm p-4 rounded-lg shadow-2xl border-l-4 flex items-center gap-3 backdrop-blur-md transition-all duration-300 ${
          toast.show ? 'translate-x-0 opacity-100' : 'translate-x-[120%] opacity-0'
        } ${toast.type === 'success' ? 'bg-green-900/90 border-green-500 text-green-100' : 'bg-red-900/90 border-red-500 text-red-100'}`}>
        {toast.type === 'success' ? (
          <svg className="w-6 h-6 text-green-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        ) : (
          <svg className="w-6 h-6 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        )}
        <span className="font-medium text-sm">{toast.message}</span>
        <button onClick={() => setToast({ ...toast, show: false })} className="ml-auto text-white/50 hover:text-white"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
      </div>

      <section id="lead-form" className="py-20 bg-brand-card border-t border-gray-800">
        <div className="container mx-auto px-4">
          <div className="max-w-xl mx-auto bg-brand-dark p-8 rounded-xl shadow-2xl border border-gray-700 hover:border-brand-accent/50 transition-colors duration-500">
            <h2 className="text-2xl font-bold text-white mb-2">Нужен электрик?</h2>
            <p className="text-gray-400 mb-6 text-sm">Оставьте заявку, и я свяжусь с вами в ближайшее время.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* HONEYPOT (Скрытое поле для ботов) */}
              <input 
                type="text" 
                name="website" 
                value={formData.website}
                onChange={(e) => setFormData({...formData, website: e.target.value})}
                className="hidden" 
                tabIndex={-1} 
                autoComplete="off" 
              />

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Имя *</label>
                <input required type="text" maxLength={50} value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 rounded bg-brand-card border border-gray-700 text-white focus:border-brand-accent focus:outline-none transition-colors" placeholder="Ваше имя" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Телефон *</label>
                <IMaskInput
                  mask="+{7} (000) 000-00-00"
                  required
                  value={formData.phone}
                  onAccept={(value: string) => setFormData({...formData, phone: value})}
                  className="w-full px-4 py-3 rounded bg-brand-card border border-gray-700 text-white focus:border-brand-accent focus:outline-none transition-colors"
                  placeholder="+7 (___) ___-__-__"
                />
              </div>
              
              {formData.service_type && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Выбранная услуга</label>
                  <input type="text" readOnly value={formData.service_type} className="w-full px-4 py-3 rounded bg-gray-800 border border-gray-700 text-gray-400 cursor-not-allowed" />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Комментарий</label>
                <textarea rows={3} maxLength={500} value={formData.comment} onChange={(e) => setFormData({...formData, comment: e.target.value})}
                  className="w-full px-4 py-3 rounded bg-brand-card border border-gray-700 text-white focus:border-brand-accent focus:outline-none transition-colors resize-none" placeholder="Опишите задачу"></textarea>
              </div>
              
              <button type="submit" disabled={loading} className="w-full bg-brand-accent text-white font-bold py-3 px-4 rounded hover:bg-brand-accent-hover hover:-translate-y-0.5 disabled:opacity-50 transition-all mt-2 shadow-lg shadow-brand-accent/20">
                {loading ? 'Отправка...' : 'Отправить заявку'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}