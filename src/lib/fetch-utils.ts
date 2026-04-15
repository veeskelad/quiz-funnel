/**
 * Fetch with timeout and abort support.
 * Composes an external AbortSignal (e.g. from useEffect cleanup)
 * with an internal timeout signal.
 */
export async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeout?: number } = {},
  timeoutMs = 10000
): Promise<Response> {
  const { timeout = timeoutMs, signal: externalSignal, ...rest } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  // If caller passed a signal, abort our controller when it fires
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", () => controller.abort(), { once: true });
    }
  }

  try {
    const response = await fetch(url, { ...rest, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}
