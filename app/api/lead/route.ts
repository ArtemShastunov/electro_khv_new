import { NextResponse } from 'next/server'
import { supabase } from '../../../lib/supabase'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // 1. Сохраняем заявку в Supabase
    const { error } = await supabase.from('leads').insert([{
      name: body.name,
      phone: body.phone,
      comment: body.comment,
      service_type: body.service_type
    }])
    
    if (error) throw error

    // 2. Отправляем уведомление в Telegram
    const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN
    const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID

    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
      const text = `🔥 *Новая заявка!*\n\n*Имя:* ${body.name}\n*Телефон:* ${body.phone}\n${body.service_type ? `*Услуга:* ${body.service_type}\n` : ''}${body.comment ? `*Комментарий:* ${body.comment}` : ''}`
      
      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: text,
          parse_mode: 'Markdown'
        })
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Ошибка при создании заявки:', error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}