import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

// ============================================================
// Rate limiting (in-memory, для production рекомендуется Redis)
// ============================================================
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 минута
const RATE_LIMIT_MAX_REQUESTS = 5; // максимум запросов с одного IP за минуту

const ipRequestMap = new Map<string, { count: number; firstRequest: number }>();

function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = ipRequestMap.get(ip);

  if (!record) {
    ipRequestMap.set(ip, { count: 1, firstRequest: now });
    return { allowed: true };
  }

  // Сброс счетчика если окно истекло
  if (now - record.firstRequest > RATE_LIMIT_WINDOW_MS) {
    ipRequestMap.set(ip, { count: 1, firstRequest: now });
    return { allowed: true };
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfter = Math.ceil((record.firstRequest + RATE_LIMIT_WINDOW_MS - now) / 1000);
    return { allowed: false, retryAfter: retryAfter > 0 ? retryAfter : 1 };
  }

  record.count++;
  return { allowed: true };
}

// ============================================================
// CSRF-защита — проверка Origin / Referer
// ============================================================
function isValidOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  const allowedHosts = [
    "localhost:3000",
    "127.0.0.1:3000",
    process.env.NEXT_PUBLIC_SUPABASE_URL?.replace("https://", "").replace("http://", ""),
  ].filter(Boolean);

  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (allowedHosts.includes(originUrl.host)) {
        return true;
      }
    } catch {
      return false;
    }
  }

  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (allowedHosts.includes(refererUrl.host)) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}

export async function POST(request: Request) {
  try {
    // --- 1. Rate limiting ---
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const rateLimit = checkRateLimit(ip);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Слишком много запросов. Попробуйте позже." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter ?? 60) } }
      );
    }

    // --- 2. CSRF-защита ---
    if (!isValidOrigin(request)) {
      return NextResponse.json({ error: "Неверный источник запроса" }, { status: 403 });
    }

    // --- 3. Парсинг тела ---
    const body = await request.json();

    // --- 4. Honeypot (защита от ботов) ---
    if (body.website) {
      return NextResponse.json({ success: true });
    }

    // --- 5. Валидация и очистка данных ---
    const name = String(body.name || "").trim().slice(0, 50);
    const phone = String(body.phone || "").trim().slice(0, 20);
    const comment = String(body.comment || "").trim().slice(0, 500);
    const service_type = String(body.service_type || "").trim().slice(0, 100);

    if (!name || !phone) {
      return NextResponse.json({ error: "Имя и телефон обязательны" }, { status: 400 });
    }

    // --- 6. Сохранение в Supabase ---
    const { error } = await supabase.from("leads").insert([
      { name, phone, comment, service_type },
    ]);

    if (error) throw error;

    // --- 7. Отправка в Telegram (твой сторонний сервис) ---
    try {
      const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
      const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
      const WORKER_URL = "https://telegram-proxy.aleshes2.workers.dev";

      if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
        const text = `🔥 <b>Новая заявка!</b>\n\n<b>Имя:</b> ${name}\n<b>Телефон:</b> ${phone}${service_type ? `\n<b>Услуга:</b> ${service_type}` : ""}${comment ? `\n<b>Комментарий:</b> ${comment}` : ""}`;
        const url = `${WORKER_URL}/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

        await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, parse_mode: "HTML" }),
          signal: AbortSignal.timeout(5000),
        });
      }
    } catch (tgError) {
      console.warn("Telegram не ответил вовремя, но заявка сохранена:", tgError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Ошибка при создании заявки:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}