'use client'

import { useState } from 'react'
import type { PortfolioImage } from '../../lib/portfolio'

// Карточка работы с галереей: показываем обложку и даём пролистать
// остальные фото. Клиентский компонент, потому что нужен useState.
export default function PortfolioCard({
  item,
  images,
  categoryName,
}: {
  item: { id: number; title: string; description: string }
  images: PortfolioImage[]
  categoryName: string
}) {
  const [active, setActive] = useState(0)
  const current = images[active]

  return (
    <div className="group bg-brand-card rounded-lg overflow-hidden border border-gray-800 hover:border-brand-accent transition-colors flex flex-col">
      <div className="relative aspect-video overflow-hidden bg-brand-dark">
        {current ? (
          <img
            src={current.url}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">Нет фото</div>
        )}

        {/* Стрелки — только если фото больше одного */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Предыдущее фото"
              onClick={() => setActive((active - 1 + images.length) % images.length)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-brand-dark/80 text-white hover:bg-brand-accent transition-colors opacity-0 group-hover:opacity-100"
            >
              &lsaquo;
            </button>
            <button
              type="button"
              aria-label="Следующее фото"
              onClick={() => setActive((active + 1) % images.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-brand-dark/80 text-white hover:bg-brand-accent transition-colors opacity-0 group-hover:opacity-100"
            >
              &rsaquo;
            </button>
            <span className="absolute bottom-2 right-2 bg-brand-dark/80 text-white text-xs px-2 py-1 rounded">
              {active + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      <div className="p-5">
        <div className="text-xs font-bold text-brand-accent uppercase tracking-wider mb-2">
          {categoryName}
        </div>
        <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
        <p className="text-sm text-gray-400">{item.description}</p>
      </div>
    </div>
  )
}