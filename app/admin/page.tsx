'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

// Экранирование HTML для защиты от XSS при выводе пользовательского контента
function escapeHtml(text: string | null | undefined): string {
  if (text == null) return ''
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const fetchLeads = async () => {
    const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false })
    if (error) {
      setStatus({ type: 'error', text: 'Ошибка загрузки заявок: ' + error.message })
    } else {
      setLeads(data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchLeads()
  }, [])

  const deleteLead = async (id: number) => {
    if (!confirm('Удалить эту заявку?')) return
    const { error } = await supabase.from('leads').delete().eq('id', id)
    if (error) {
      setStatus({ type: 'error', text: 'Ошибка удаления: ' + error.message })
      return
    }
    setStatus({ type: 'success', text: 'Заявка удалена.' })
    fetchLeads() // Обновляем список
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Входящие заявки</h1>

      {status && (
        <div className={`p-4 rounded mb-6 ${status.type === 'error' ? 'bg-red-900/50 text-red-200' : 'bg-green-900/50 text-green-200'}`}>
          {status.text}
        </div>
      )}
      
      {loading ? (
        <p>Загрузка...</p>
      ) : leads.length === 0 ? (
        <p className="text-gray-500">Заявок пока нет.</p>
      ) : (
        <div className="bg-brand-card rounded-lg border border-gray-800 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-800 text-gray-400">
              <tr>
                <th className="p-4">Дата</th>
                <th className="p-4">Имя</th>
                <th className="p-4">Телефон</th>
                <th className="p-4">Email</th>
                <th className="p-4">Услуга</th>
                <th className="p-4">Комментарий</th>
                <th className="p-4">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-800/50">
                  <td className="p-4 whitespace-nowrap">{new Date(lead.created_at).toLocaleString('ru-RU')}</td>
                  <td className="p-4 font-medium text-white">{escapeHtml(lead.name)}</td>
                  <td className="p-4 text-brand-accent font-bold">{escapeHtml(lead.phone)}</td>
                  <td className="p-4 text-gray-400">{escapeHtml(lead.email)}</td>
                  <td className="p-4">{escapeHtml(lead.service_type)}</td>
                  <td className="p-4 max-w-xs truncate" title={escapeHtml(lead.comment || '-')}>{escapeHtml(lead.comment || '-')}</td>
                  <td className="p-4">
                    <button onClick={() => deleteLead(lead.id)} className="text-red-400 hover:text-red-300">Удалить</button>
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