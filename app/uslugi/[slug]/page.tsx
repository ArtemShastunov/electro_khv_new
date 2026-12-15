import { supabase } from '../../../lib/supabase'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import LeadForm from '../../components/LeadForm'

// Данные меняются через админку — отключаем кэш, иначе правки не видны
export const dynamic = 'force-dynamic'

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  
  const { data: service } = await supabase
    .from('services')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!service) {
    notFound()
  }

  return (
    <main className="min-h-screen">
      <section className="py-16">
        <div className="container mx-auto px-4">
          
          <nav className="text-sm text-gray-500 mb-8">
            <Link href="/" className="hover:text-white">Главная</Link> 
            <span className="mx-2">/</span> 
            <span className="text-gray-300">{service.title}</span>
          </nav>

          <div className="flex flex-col lg:flex-row gap-12">
            {/* Левая часть */}
            <div className="lg:w-2/3">
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-6">{service.title}</h1>
              
              <div className="bg-brand-card p-6 md:p-8 rounded-lg border border-gray-800 mb-8">
                <h2 className="text-xl font-bold text-white mb-4">Описание работ</h2>
                <div className="text-gray-300 leading-relaxed space-y-4">
                  <p>{service.full_description || service.short_description}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-brand-card border border-gray-800 p-6 rounded-lg">
                <div className="text-2xl font-bold text-white">Стоимость:</div>
                <div className="text-3xl font-bold text-brand-accent">{service.price_from}</div>
              </div>
            </div>

            {/* Правая часть (форма) */}
            <div className="lg:w-1/3">
              <div className="sticky top-24">
                <LeadForm defaultService={service.title} />
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  )
}