'use client'

import { useState } from 'react'

export default function Calculator() {
  const [type, setType] = useState<'apartment' | 'house' | 'office'>('apartment')
  const [area, setArea] = useState(50)

  const rates = { apartment: 500, house: 700, office: 600 }
  const total = area * rates[type]

  return (
    <section id="calculator" className="py-20 bg-brand-card border-t border-gray-800 relative overflow-hidden">
      {/* Свечение на фоне */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-accent/5 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto bg-brand-dark/80 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-gray-700/50 hover:border-brand-accent/30 transition-colors duration-500">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-4">
              <span className="w-8 h-1 bg-brand-accent block"></span> Калькулятор <span className="w-8 h-1 bg-brand-accent block"></span>
            </h2>
            <p className="text-gray-400">Узнайте предварительную стоимость работ за пару кликов.</p>
          </div>

          <div className="space-y-8">
            {/* Выбор типа */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-3">Тип объекта</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'apartment', label: 'Квартира' },
                  { id: 'house', label: 'Дом' },
                  { id: 'office', label: 'Офис' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setType(item.id as any)}
                    className={`py-3 rounded-lg border transition-all duration-300 ${
                      type === item.id 
                        ? 'border-brand-accent text-white bg-brand-accent/10 shadow-[0_0_15px_rgba(249,115,22,0.2)]' 
                        : 'border-gray-700 bg-brand-card text-gray-400 hover:bg-gray-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Площадь */}
            <div>
              <div className="flex justify-between items-end mb-4">
                <label className="block text-sm font-medium text-gray-400">Площадь объекта (м²)</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="number" value={area} onChange={(e) => setArea(Number(e.target.value))}
                    className="w-20 bg-brand-card border border-gray-700 rounded px-2 py-1 text-white text-center focus:border-brand-accent focus:outline-none transition-colors" 
                  />
                  <span className="text-gray-500 text-sm">м²</span>
                </div>
              </div>
              <input 
                type="range" min="10" max="300" step="5" value={area} onChange={(e) => setArea(Number(e.target.value))}
                className="w-full accent-brand-accent cursor-pointer" 
              />
            </div>

            {/* Результат */}
            <div className="bg-brand-card/50 p-8 rounded-xl border border-gray-700/50 text-center relative overflow-hidden group hover:border-brand-accent/30 transition-colors duration-500">
              <div className="absolute inset-0 bg-gradient-to-r from-brand-accent/0 via-brand-accent/5 to-brand-accent/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="text-gray-400 mb-2 font-medium relative z-10">Предварительная стоимость:</div>
              
              {/* Сама цена с анимацией */}
              <div className="text-5xl font-bold text-brand-accent relative z-10 transition-all duration-300 transform scale-100 hover:scale-105">
                {total.toLocaleString('ru-RU')} ₽
              </div>
              
              <p className="text-xs text-gray-500 mt-4 max-w-sm mx-auto relative z-10">
                * Точная стоимость определяется Мастером после бесплатного осмотра объекта и составления сметы.
              </p>
              <a href="#lead-form" className="inline-block mt-6 relative z-10 bg-brand-accent text-white font-bold py-3 px-8 rounded hover:bg-brand-accent-hover hover:shadow-lg hover:shadow-brand-accent/30 transition-all transform hover:-translate-y-1">
                Вызвать мастера
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}