export default function ContactsPage() {
  return (
    <main className="min-h-screen py-16">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-white mb-8 flex items-center gap-4">
          <span className="w-8 h-1 bg-brand-accent block"></span> Контакты
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-brand-card p-8 rounded-lg border border-gray-800">
            <h2 className="text-xl font-bold text-white mb-6">Связаться со мной</h2>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-500 mb-1">Телефон:</div>
                <a href="tel:+79141234567" className="text-2xl font-bold text-brand-accent hover:underline">+7 (914) 123-45-67</a>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-1">E-mail:</div>
                <a href="mailto:info@electro-khv.ru" className="text-white hover:text-brand-accent">info@electro-khv.ru</a>
              </div>
              <div className="pt-4 border-t border-gray-800 mt-4">
                <div className="text-sm text-gray-500 mb-2">Мессенджеры:</div>
                <div className="flex gap-4">
                  <a href="https://wa.me/79141234567" target="_blank" className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded text-sm font-bold transition-colors">WhatsApp</a>
                  <a href="https://t.me/electro_khv" target="_blank" className="bg-blue-500 hover:bg-blue-400 text-white px-4 py-2 rounded text-sm font-bold transition-colors">Telegram</a>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-brand-card p-8 rounded-lg border border-gray-800 flex flex-col justify-center items-center text-center">
            <h2 className="text-xl font-bold text-white mb-4">Районы работы</h2>
            <p className="text-gray-400 mb-2">Работаю по всему Хабаровску:</p>
            <p className="text-white font-medium mb-4">Центральный, Кировский, Северный, Южный, район Аэропорта.</p>
            <p className="text-gray-400 text-sm">Выезд за город — по договоренности.</p>
          </div>
        </div>
      </div>
    </main>
  )
}