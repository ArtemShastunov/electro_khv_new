'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLeads = async () => {
    const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false })
    if (data) setLeads(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchLeads()
  }, [])

  const deleteLead = async (id: number) => {
    if (!confirm('Удалить эту заявку?')) return
    await supabase.from('leads').delete().eq('id', id)
    fetchLeads() // Обновляем список
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">Входящие заявки</h1>
      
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
                <th className="p-4">Услуга</th>
                <th className="p-4">Комментарий</th>
                <th className="p-4">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-800/50">
                  <td className="p-4 whitespace-nowrap">{new Date(lead.created_at).toLocaleString('ru-RU')}</td>
                  <td className="p-4 font-medium text-white">{lead.name}</td>
                  <td className="p-4 text-brand-accent font-bold">{lead.phone}</td>
                  <td className="p-4">{lead.service_type || '-'}</td>
                  <td className="p-4 max-w-xs truncate" title={lead.comment}>{lead.comment || '-'}</td>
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