import Link from 'next/link'
import { supabase } from '../lib/supabase'
import { getPortfolioImages } from '../lib/portfolio'
import Calculator from './components/Calculator'
import LeadForm from './components/LeadForm'

export const dynamic = 'force-dynamic'

export default async function Home() {
  // Загружаем данные из БД
  const { data: services } = await supabase.from('services').select('*').order('order', { ascending: true })
  const { data: portfolio } = await supabase.from('portfolio').select('*').limit(3)
  const { data: settings } = await supabase.from('settings').select('*').limit(1).single()

  // Подставляем тексты из настроек (или дефолтные, если база пустая)
  const heroTitle = settings?.hero_title || 'Электромонтажные работы и сборка электрощитов'
  const heroSubtitle = settings?.hero_subtitle || 'Частный мастер с 10-летним опытом. Работаю с квартирами, домами и коммерческими объектами в Хабаровске. Договор, гарантия, аккуратность.'
  const aboutText = settings?.about_text || 'Меня зовут [Имя]. Более 10 лет занимаюсь электромонтажом в Хабаровске. Специализируюсь на сборке низковольтных щитов (до 1000 В) и комплексном электромонтаже.'

  return (
    <main className="min-h-screen overflow-hidden">
      
      {/* Hero секция */}
      <section className="py-20 md:py-32 relative">
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-brand-accent/20 rounded-full blur-3xl opacity-50"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl animate-fade-in-up">
            <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
              {heroTitle}
            </h1>
            <p className="text-lg md:text-xl text-gray-400 mb-8 max-w-2xl">
              {heroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#lead-form" className="bg-brand-accent text-white font-bold py-3 px-8 rounded text-center hover:bg-brand-accent-hover transition-all shadow-lg shadow-brand-accent/30 hover:-translate-y-1">
                Оставить заявку
              </a>
              <Link href="/portfolio" className="border border-gray-700 text-white font-bold py-3 px-8 rounded text-center hover:bg-gray-800 transition-all hover:-translate-y-1">
                Смотреть работы
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Преимущества */}
      <section className="py-10 bg-brand-card border-y border-gray-800">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center animate-fade-in">
          <div className="hover:-translate-y-1 transition-transform duration-300">
            <div className="text-3xl font-bold text-brand-accent mb-1">10+</div>
            <div className="text-sm text-gray-400">Лет опыта</div>
          </div>
          <div className="hover:-translate-y-1 transition-transform duration-300">
            <div className="text-3xl font-bold text-brand-accent mb-1">100%</div>
            <div className="text-sm text-gray-400">По договору</div>
          </div>
          <div className="hover:-translate-y-1 transition-transform duration-300">
            <div className="text-3xl font-bold text-brand-accent mb-1">До 1000В</div>
            <div className="text-sm text-gray-400">Сборка щитов</div>
          </div>
          <div className="hover:-translate-y-1 transition-transform duration-300">
            <div className="text-3xl font-bold text-brand-accent mb-1">Гарантия</div>
            <div className="text-sm text-gray-400">На все работы</div>
          </div>
        </div>
      </section>

      {/* Услуги */}
      <section id="services" className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-10 animate-fade-in-up">
            <h2 className="text-3xl font-bold text-white flex items-center gap-4">
              <span className="w-8 h-1 bg-brand-accent block"></span> Услуги
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services?.map((service) => (
              <div key={service.id} className="bg-brand-card p-6 rounded-lg border border-gray-800 hover:border-brand-accent transition-all duration-300 group flex flex-col h-full hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(249,115,22,0.15)] animate-fade-in-up">
                <h3 className="text-lg font-bold text-white mb-3 group-hover:text-brand-accent transition-colors">{service.title}</h3>
                <p className="text-sm text-gray-400 mb-6 flex-grow">{service.short_description}</p>
                <div className="mt-auto pt-4 border-t border-gray-800 flex justify-between items-center">
                  <span className="text-brand-accent font-bold">{service.price_from}</span>
                  <Link href={`/uslugi/${service.slug}`} className="text-white hover:text-brand-accent text-sm transition-colors">
                    Подробнее &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Как я работаю */}
      <section className="py-20 bg-brand-card border-t border-gray-800">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-white mb-10 flex items-center gap-4 animate-fade-in-up">
            <span className="w-8 h-1 bg-brand-accent block"></span> Как я работаю
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 text-center">
            {[
              { step: '01', title: 'Заявка', desc: 'Вы оставляете заявку на сайте или звоните' },
              { step: '02', title: 'Звонок', desc: 'Обсуждаем задачу и договариваемся о встрече' },
              { step: '03', title: 'Замер', desc: 'Выезжаю на объект, оцениваю объем работ' },
              { step: '04', title: 'Смета', desc: 'Составляю прозрачную смету и график работ' },
              { step: '05', title: 'Гарантия', desc: 'Выполняю работы, сдаю объект и даю гарантию' }
            ].map((item, i) => (
              <div key={i} className="relative group animate-fade-in-up">
                <div className="text-5xl font-bold text-gray-800 mb-2 group-hover:text-brand-accent/20 transition-colors duration-300">{item.step}</div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-gray-400 px-2">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Портфолио превью */}
      <section id="portfolio" className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-10 animate-fade-in-up">
            <h2 className="text-3xl font-bold text-white flex items-center gap-4">
              <span className="w-8 h-1 bg-brand-accent block"></span> Последние работы
            </h2>
            <Link href="/portfolio" className="text-brand-accent hover:text-white transition-colors text-sm font-medium">
              Все работы &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolio?.map((item) => {
              const photos = getPortfolioImages(item)
              return (
              <div key={item.id} className="group relative overflow-hidden rounded-lg bg-brand-card aspect-video border border-gray-800 animate-fade-in-up cursor-pointer">
                {photos[0] ? (
                  <img src={photos[0].url} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600">Нет фото</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent opacity-90"></div>
                <div className="absolute bottom-0 left-0 p-6 w-full transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                  <div className="text-xs font-bold text-brand-accent uppercase tracking-wider mb-1">
                    {item.category === 'shield' ? 'Щиты' : item.category === 'house' ? 'Дом' : item.category === 'office' ? 'Офис' : 'Квартира'}
                  </div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  {photos.length > 1 && (
                    <span className="text-xs text-gray-300">{photos.length} фото</span>
                  )}
                </div>
              </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Калькулятор */}
      <Calculator />

      {/* Блок Обо мне */}
      <section id="about" className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center animate-fade-in-up">
            <h2 className="text-3xl font-bold text-white mb-6">Обо мне</h2>
            <p className="text-lg text-gray-400 leading-relaxed whitespace-pre-line">
              {aboutText}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ (Вопросы и ответы) */}
      <section className="py-20 bg-brand-card border-t border-gray-800">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl font-bold text-white mb-10 text-center flex items-center justify-center gap-4 animate-fade-in-up">
            <span className="w-8 h-1 bg-brand-accent block"></span> Частые вопросы <span className="w-8 h-1 bg-brand-accent block"></span>
          </h2>
          <div className="space-y-4">
            {[
              { q: 'Работаете ли вы с юридическими лицами?', a: 'Да, работаю с ООО и ИП по договору. Оформлена самозанятость, предоставляю все закрывающие документы.' },
              { q: 'Даете ли вы гарантию на работы?', a: 'Да, на все электромонтажные работы предоставляется гарантия. Срок обсуждается индивидуально в зависимости от объема.' },
              { q: 'Как рассчитывается стоимость?', a: 'Предварительную стоимость можно узнать в калькуляторе на сайте. Точная сумма определяется после бесплатного осмотра объекта.' }
            ].map((item, i) => (
              <div key={i} className="bg-brand-dark p-6 rounded-lg border border-gray-800 hover:border-brand-accent/50 transition-colors duration-300 animate-fade-in-up">
                <h3 className="text-lg font-bold text-white mb-2">{item.q}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Форма заявки */}
      <LeadForm />

    </main>
  )
}