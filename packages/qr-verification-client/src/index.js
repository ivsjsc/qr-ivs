const ALLOWED_RESULTS = new Set(['GENUINE', 'SUSPECT', 'INVALID', 'VOIDED', 'EXPIRED']);

export class QrVerificationError extends Error {
  constructor(message, { status = null, cause = undefined } = {}) {
    super(message, { cause });
    this.name = 'QrVerificationError';
    this.status = status;
  }
}

function unwrapResponse(value) {
  if (value && typeof value === 'object' && 'data' in value) {
    return value.data;
  }
  return value;
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new QrVerificationError('The verification API returned invalid JSON.', {
      status: response.status,
      cause,
    });
  }
}

/**
 * Create a read-only client for IVS public QR verification.
 *
 * @param {{ baseUrl: string, fetchImpl?: typeof fetch }} options
 */
export function createQrVerificationClient({ baseUrl, fetchImpl = globalThis.fetch } = {}) {
  if (typeof baseUrl !== 'string' || !baseUrl.trim()) {
    throw new TypeError('baseUrl is required.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new TypeError('fetchImpl must be a function.');
  }

  const normalizedBaseUrl = baseUrl.trim().replace(/\/+$/, '');
  const parsedBaseUrl = new URL(normalizedBaseUrl);

  if (!['http:', 'https:'].includes(parsedBaseUrl.protocol)) {
    throw new TypeError('baseUrl must use HTTP or HTTPS.');
  }
  if (parsedBaseUrl.search || parsedBaseUrl.hash) {
    throw new TypeError('baseUrl must not contain a query string or fragment.');
  }

  return Object.freeze({
    /**
     * Verify a public QR token. This method makes one unauthenticated GET request.
     * @param {string} token
     */
    async verify(token) {
      if (typeof token !== 'string' || !token.trim()) {
        throw new TypeError('token must be a non-empty string.');
      }

      const url = `${normalizedBaseUrl}/verify/${encodeURIComponent(token.trim())}`;
      let response;

      try {
        response = await fetchImpl(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
      } catch (cause) {
        throw new QrVerificationError('Unable to reach the verification API.', { cause });
      }

      const body = await readJson(response);

      if (!response.ok) {
        const payload = unwrapResponse(body);
        const message = payload && typeof payload === 'object' && typeof payload.message === 'string'
          ? payload.message
          : `Verification API request failed with HTTP ${response.status}.`;
        throw new QrVerificationError(message, { status: response.status });
      }

      const result = unwrapResponse(body);
      if (!result || typeof result !== 'object' || !ALLOWED_RESULTS.has(result.result)) {
        throw new QrVerificationError('The verification API response does not match the supported public contract.', {
          status: response.status,
        });
      }

      return result;
    },
  });
}
