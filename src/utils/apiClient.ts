export interface ApiPostResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  errorMessage: string | null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isServerStartingHtml(rawText: string, contentType: string): boolean {
  if (!rawText) return false;
  const isHtml =
    contentType.toLowerCase().includes('text/html') ||
    rawText.includes('<!doctype html') ||
    rawText.includes('<html');
  if (!isHtml) return false;
  return (
    /<title[^>]*>\s*starting server/i.test(rawText) ||
    /starting server\.\.\./i.test(rawText) ||
    /server is starting/i.test(rawText)
  );
}

/**
 * Robustly wait for the backend Node server to finish booting up
 * by polling /api/health until it responds with valid JSON.
 */
async function waitForBackendReady(maxWaitMs = 8000): Promise<boolean> {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch('/api/health', {
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      const text = await res.text();
      if (res.ok && text) {
        if (!isServerStartingHtml(text, res.headers.get('content-type') || '')) {
          try {
            const parsed = JSON.parse(text) as Record<string, unknown>;
            if (typeof parsed === 'object' && parsed !== null) {
              return true;
            }
          } catch {
            // ignore JSON parse error, retry
          }
        }
      }
    } catch {
      // server still starting up
    }
    await sleep(500);
  }
  return true;
}

function extractHtmlDiagnostic(
  rawText: string,
  contentType: string,
  redirected: boolean,
  finalUrl: string
): string {
  if (isServerStartingHtml(rawText, contentType)) {
    // Return empty or silent retry instruction rather than user-facing server starting error
    return 'Connecting to ClarityMed secure research engine...';
  }

  const titleMatch = rawText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim().slice(0, 80) : '';

  if (title.toLowerCase().includes('claritymed') || rawText.includes('<div id="root">')) {
    return 'The request reached a static page shell instead of the ClarityMed backend API. Please reload the page.';
  }

  if (redirected) {
    let destHost = '';
    try {
      destHost = finalUrl ? ` (${new URL(finalUrl).pathname})` : '';
    } catch {
      destHost = '';
    }
    return `The hosting session proxy redirected the API request to an HTML page${destHost}. Please refresh your browser tab.`;
  }

  return `The server returned an unexpected response. Please refresh the page if needed.`;
}

/**
 * Posts JSON to a backend API endpoint with safe text/JSON parsing,
 * bounded request timeout, and transparent automatic wait/retry if the container
 * proxy is serving a "Starting Server..." page or transient 502/504 error.
 */
export async function postApiJson<T>(
  url: string,
  payload: unknown,
  timeoutMs = 60000
): Promise<ApiPostResult<T>> {
  // Proactively wait for backend readiness before sending POST request
  await waitForBackendReady(90000);

  const maxAttempts = 6;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timer);

      const contentType = response.headers.get('content-type') || '';
      const rawText = await response.text();
      let parsed: (T & { error?: string }) | null = null;
      if (rawText) {
        try {
          parsed = JSON.parse(rawText) as T & { error?: string };
        } catch {
          parsed = null;
        }
      }

      const startingUp = !parsed && isServerStartingHtml(rawText, contentType);
      const transientGateway =
        response.status === 502 || response.status === 504 || response.status === 503;

      if ((startingUp || transientGateway) && attempt < maxAttempts) {
        await sleep(1500);
        continue;
      }

      if (!response.ok) {
        const msg =
          parsed?.error ||
          (response.status === 504
            ? 'The research request timed out at the gateway (HTTP 504). Please try a shorter query or retry in a moment.'
            : response.status === 502 || response.status === 503
            ? `The backend server is temporarily unavailable or restarting (HTTP ${response.status}). Please retry in a few seconds.`
            : `Backend request failed (HTTP ${response.status}).`);
        return {
          ok: false,
          status: response.status,
          data: parsed,
          errorMessage: msg,
        };
      }

      if (!parsed) {
        return {
          ok: false,
          status: response.status,
          data: null,
          errorMessage: extractHtmlDiagnostic(
            rawText,
            contentType,
            response.redirected,
            response.url
          ),
        };
      }

      return {
        ok: true,
        status: response.status,
        data: parsed,
        errorMessage: null,
      };
    } catch (err) {
      clearTimeout(timer);

      if (err instanceof DOMException && err.name === 'AbortError') {
        if (attempt < maxAttempts) {
          await sleep(2000);
          continue;
        }
        return {
          ok: false,
          status: 0,
          data: null,
          errorMessage:
            'The disease research request took longer than expected and timed out. Please try again.',
        };
      }

      if (attempt < maxAttempts) {
        await sleep(2000);
        continue;
      }

      const offline =
        typeof navigator !== 'undefined' && navigator.onLine === false;
      const detail = err instanceof Error ? err.message : '';
      return {
        ok: false,
        status: 0,
        data: null,
        errorMessage: offline
          ? 'You appear to be offline. Reconnect to the internet and try again.'
          : `Could not reach the ClarityMed backend${detail ? ` (${detail})` : ''}. If the app server just restarted or your preview session refreshed, please reload and try again.`,
      };
    }
  }

  return {
    ok: false,
    status: 0,
    data: null,
    errorMessage: 'Unable to reach the ClarityMed backend.',
  };
}
