import { supabase } from '../../lib/supabase'
import Link from 'next/link'

// Данные меняются через админку — отключаем кэш, иначе правки не видны
export const dynamic = 'force-dynamic'

export default async function PortfolioPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ category?: string }> 
}) {
  const { category } = await searchParams
  
  let query = supabase.from('portfolio').select('*')
  if (category) {
    query = query.eq('category', category)
  }
  const { data: items } = await query

  const categories = [
    { id: '', name: 'Все работы' },
    { id: 'apartment', name: 'Квартиры' },
    { id: 'house', name: 'Дома' },
    { id: 'office', name: 'Офисы' },
    { id: 'shield', name: 'Щиты' },
  ]

  return (
    <main className="min-h-screen py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Мои работы</h1>
          <p className="text-lg text-gray-400">Реальные объекты в Хабаровске и крае.</p>
        </div>

        {/* Фильтры */}
        <div className="flex flex-wrap gap-3 mb-10">
          {categories.map((cat) => (
            <Link 
              key={cat.id} 
              href={cat.id ? `/portfolio?category=${cat.id}` : '/portfolio'}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                (category === cat.id || (!category && !cat.id))
                  ? 'bg-brand-accent text-white' 
                  : 'bg-brand-card text-gray-300 hover:bg-gray-700'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Сетка */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items?.map((item) => (
            <div key={item.id} className="group bg-brand-card rounded-lg overflow-hidden border border-gray-800 hover:border-brand-accent transition-colors">
              <div className="relative aspect-video overflow-hidden">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600 bg-brand-dark">Нет фото</div>
                )}
              </div>
              <div className="p-5">
                <div className="text-xs font-bold text-brand-accent uppercase tracking-wider mb-2">
                  {categories.find(c => c.id === item.category)?.name || item.category}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-400">{item.description}</p>
              </div>
            </div>
          ))}
          {items?.length === 0 && (
            <div className="col-span-full text-center py-20 text-gray-500">
              В этой категории пока нет работ.
            </div>
          )}
        </div>
      </div>
    </main>
  )
}