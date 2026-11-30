export default function PrivacyPage() {
  return (
    <main className="min-h-screen py-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="text-3xl font-bold text-white mb-6">Политика конфиденциальности</h1>
        <div className="text-gray-400 space-y-4 text-sm leading-relaxed">
          <p>Настоящая Политика конфиденциальности действует в отношении всей информации, которую сайт может получить о Пользователе во время использования сайта.</p>
          <h3 className="text-white text-lg mt-6">1. Какие данные мы собираем</h3>
          <p>При заполнении формы заявки мы собираем следующие данные: Имя, номер телефона, адрес электронной почты (если указан), комментарий к заявке.</p>
          <h3 className="text-white text-lg mt-6">2. Цели обработки данных</h3>
          <p>Данные используются исключительно для связи с вами для уточнения деталей заказа и предоставления консультаций. Мы не передаем ваши данные третьим лицам.</p>
        </div>
      </div>
    </main>
  )
}