export async function register() {
  // Применяем прокси только на сервере (не в браузере)
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY;
    if (!proxyUrl) {
      console.warn('[Proxy] Переменные HTTP_PROXY / HTTPS_PROXY не заданы. Прокси не используется.');
      return;
    }

    const { ProxyAgent, setGlobalDispatcher } = await import('undici');
    const dispatcher = new ProxyAgent(proxyUrl);
    setGlobalDispatcher(dispatcher);
    console.log(`[Proxy] Глобальный прокси установлен: ${proxyUrl}`);
  }
}