'use client'

import { useState } from 'react'
import type { PortfolioImage } from '../../lib/portfolio'

// Порог свайпа в пикселях. Меньше — случайные касания будут листать фото.
const SWIPE_THRESHOLD = 40

type Props = {
  item: { id: number; title: string; description?: string }
  images: PortfolioImage[]
  categoryName?: string
  // variant="cover" — режим главной страницы: фото на весь блок,
  // подпись поверх градиента, без текстового описания под карточкой.
  variant?: 'full' | 'cover'
}

// Карточка работы с галереей. Листается стрелками (десктоп),
// свайпом влево/вправо (мобильные) и клавишами стрелок.
export default function PortfolioCard({
  item,
  images,
  categoryName,
  variant = 'full',
}: Props) {
  const [active, setActive] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)

  const isCover = variant === 'cover'
  const hasGallery = images.length > 1
  const current = images[active]

  const goTo = (index: number) => {
    setActive((index + images.length) % images.length)
  }

  // Отслеживаем, где палец коснулся экрана, и листаем по отпусканию.
  // preventDefault не вызываем — иначе ломается вертикальный скролл страницы.
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || !hasGallery) return

    const deltaX = e.changedTouches[0].clientX - touchStartX
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD) {
      // Свайп влево (deltaX < 0) — следующее фото
      goTo(active + (deltaX < 0 ? 1 : -1))
    }
    setTouchStartX(null)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!hasGallery) return
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(active - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(active + 1)
    }
  }

  const media = current ? (
    <img
      src={current.url}
      alt={item.title}
      className="w-full h-full object-cover"
      draggable={false}
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center text-gray-600">Нет фото</div>
  )

  return (
    <div
      role={hasGallery ? 'group' : undefined}
      aria-label={hasGallery ? `${item.title}, фото ${active + 1} из ${images.length}` : undefined}
      tabIndex={hasGallery ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`group bg-brand-card rounded-lg overflow-hidden border border-gray-800 hover:border-brand-accent transition-colors flex flex-col focus:outline-none focus:ring-2 focus:ring-brand-accent ${
        isCover ? 'relative aspect-video' : ''
      }`}
    >
      {/* Фото */}
      <div className={`relative overflow-hidden bg-brand-dark ${isCover ? 'absolute inset-0' : 'aspect-video'}`}>
        {media}

        {isCover && (
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent opacity-90 pointer-events-none"></div>
        )}

        {hasGallery && (
          <>
            {/* Стрелки: на десктопе при наведении, на тач-устройствах видны всегда */}
            <button
              type="button"
              aria-label="Предыдущее фото"
              onClick={(e) => { e.stopPropagation(); goTo(active - 1) }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-brand-dark/80 text-white text-xl leading-none hover:bg-brand-accent transition-colors md:opacity-0 md:group-hover:opacity-100"
            >
              &lsaquo;
            </button>
            <button
              type="button"
              aria-label="Следующее фото"
              onClick={(e) => { e.stopPropagation(); goTo(active + 1) }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-brand-dark/80 text-white text-xl leading-none hover:bg-brand-accent transition-colors md:opacity-0 md:group-hover:opacity-100"
            >
              &rsaquo;
            </button>

            {/* Точки-индикаторы: на тач-устройствах основной способ понять, что фото несколько */}
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
              {images.map((img, i) => (
                <span
                  key={img.url}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    i === active ? 'bg-brand-accent' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Подпись */}
      {isCover ? (
        <div className="absolute bottom-0 left-0 p-6 w-full pointer-events-none">
          <div className="text-xs font-bold text-brand-accent uppercase tracking-wider mb-1">
            {categoryName}
          </div>
          <h3 className="text-lg font-bold text-white">{item.title}</h3>
        </div>
      ) : (
        <div className="p-5">
          <div className="text-xs font-bold text-brand-accent uppercase tracking-wider mb-2">
            {categoryName}
          </div>
          <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
          {item.description && <p className="text-sm text-gray-400">{item.description}</p>}
        </div>
      )}
    </div>
  )
}