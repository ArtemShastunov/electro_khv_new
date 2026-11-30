export default function AboutPage() {
  return (
    <main className="min-h-screen py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-bold text-white mb-8 flex items-center gap-4">
          <span className="w-8 h-1 bg-brand-accent block"></span> Обо мне
        </h1>
        <div className="bg-brand-card p-8 rounded-lg border border-gray-800 text-gray-300 text-lg leading-relaxed space-y-4">
          <p>Меня зовут [Имя]. Более 10 лет занимаюсь электромонтажом в Хабаровске. Специализируюсь на сборке низковольтных щитов (до 1000 В) и комплексном электромонтаже.</p>
          <p>Работаю с физическими и юридическими лицами. Оформляю самозанятость, работаю по договору, предоставляю гарантию на все виды выполненных работ.</p>
          <h3 className="text-white font-bold mt-8 mb-2">Мои принципы:</h3>
          <ul className="list-disc pl-5 space-y-2">
            <li>Аккуратность и чистота на объекте.</li>
            <li>Использование только качественных материалов и комплектующих.</li>
            <li>Соблюдение оговоренных сроков.</li>
            <li>Прозрачная смета без скрытых доплат.</li>
          </ul>
        </div>
      </div>
    </main>
  )
}