/** Хүсэлт бүрт хугацааны хязгаар — сүлжээ гацвал товч "юу ч хийхгүй" мэт харагдахгүй. */
export const REQUEST_TIMEOUT_MS = 15_000;

export class TimeoutError extends Error {
  constructor() {
    super('Сервертэй холбогдож чадсангүй (хугацаа дууслаа). Дахин оролдоно уу.');
    this.name = 'TimeoutError';
  }
}

export const fetchWithTimeout: typeof fetch = async (input, init) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  // Дуудагчийн signal-ийг ч хүндэтгэнэ.
  init?.signal?.addEventListener('abort', () => controller.abort());
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (error) {
    if (controller.signal.aborted && !init?.signal?.aborted) throw new TimeoutError();
    if (error instanceof TypeError) {
      throw new Error('Сүлжээний алдаа: сервертэй холбогдож чадсангүй.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
};
