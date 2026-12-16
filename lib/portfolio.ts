export type PortfolioImage = {
  url: string
  name?: string
}

// Приводит к списку фото три формата, которые могут прийти из БД:
//   - images: [{url, name}]  (новый формат)
//   - image_url: "https://..." (старые записи до введения галереи)
//   - null / undefined / мусор
// Возвращает массив без пустых url — обложкой считается первый элемент.
export function getPortfolioImages(item: any): PortfolioImage[] {
  const raw = item?.images

  if (Array.isArray(raw)) {
    return raw
      .map((entry: any) =>
        typeof entry === 'string'
          ? { url: entry }
          : { url: entry?.url, name: entry?.name }
      )
      .filter((img: PortfolioImage) => typeof img.url === 'string' && img.url.trim() !== '')
  }

  // Fallback для записей, ещё не перенесённых в новый формат
  if (typeof item?.image_url === 'string' && item.image_url.trim() !== '') {
    return [{ url: item.image_url }]
  }

  return []
}