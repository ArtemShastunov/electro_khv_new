import { NextResponse } from 'next/server'
import { supabase } from '../../../lib/supabase'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // 1. ПРОВЕРКА HONEYPOT (Если поле заполнено — это бот)
    if (body.website) {
      // Возвращаем фейковый успех, чтобы бот думал, что всё сработало
      return NextResponse.json({ success: true }) 
    }

    // 2. ВАЛИДАЦИЯ ДАННЫХ (защита от мусора и переполнения)
    const name = String(body.name || '').trim().slice(0, 50)
    const phone = String(body.phone || '').trim().slice(0, 20)
    const comment = String(body.comment || '').trim().slice(0, 500)
    const service_type = String(body.service_type || '').trim().slice(0, 100)

    if (!name || !phone) {
      return NextResponse.json({ error: 'Имя и телефон обязательны' }, { status: 400 })
    }

    // 3. Сохраняем в Supabase
    const { error } = await supabase.from('leads').insert([{
      name, phone, comment, service_type
    }])
    
    if (error) throw error

    // 4. Отправляем в Telegram
    try {
      const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN
      const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID
      const WORKER_URL = 'https://telegram-proxy.aleshes2.workers.dev'

      if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
        const text = `🔥 <b>Новая заявка!</b>\n\n<b>Имя:</b> ${name}\n<b>Телефон:</b> ${phone}\n${service_type ? `<b>Услуга:</b> ${service_type}\n` : ''}${comment ? `<b>Комментарий:</b> ${comment}` : ''}`
        const url = `${WORKER_URL}/bot${TELEGRAM_BOT_TOKEN}/sendMessage`
        
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, parse_mode: 'HTML' }),
          signal: AbortSignal.timeout(5000) 
        })
      }
    } catch (tgError) {
      console.warn('Telegram не ответил вовремя, но заявка сохранена:', tgError)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Ошибка при создании заявки:', error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}