import { ApiError } from './ApiError.js';
import { apiConfig } from './config.js';

const DEFAULT_TIMEOUT_MS = 15000;
const HTTP_METHOD_TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;

function configurationError(message, code) {
  return new ApiError({
    type: 'configuration',
    message,
    code,
  });
}

function buildUrl(baseUrl, path) {
  if (typeof baseUrl !== 'string' || !baseUrl.trim()) {
    throw configurationError(
      'API base URL is not configured.',
      'API_BASE_URL_MISSING',
    );
  }

  let base;
  try {
    base = new URL(baseUrl);
  } catch {
    throw configurationError(
      'API base URL must be a valid absolute URL.',
      'API_BASE_URL_INVALID',
    );
  }

  if (
    !['http:', 'https:'].includes(base.protocol)
    || base.username
    || base.password
    || base.search
    || base.hash
  ) {
    throw configurationError(
      'API base URL must be an HTTP(S) URL without credentials or query parameters.',
      'API_BASE_URL_INVALID',
    );
  }

  if (
    typeof path !== 'string'
    || /^[a-z][a-z\d+.-]*:/i.test(path)
    || path.startsWith('//')
  ) {
    throw configurationError(
      'API request paths must be relative to the configured base URL.',
      'API_PATH_INVALID',
    );
  }

  base.pathname = `${base.pathname.replace(/\/+$/, '')}/`;
  const resolved = new URL(path.replace(/^\/+/, ''), base);
  if (!resolved.pathname.startsWith(base.pathname)) {
    throw configurationError(
      'API request paths must remain within the configured base URL.',
      'API_PATH_INVALID',
    );
  }
  return resolved.toString();
}

function isFormData(value) {
  return typeof FormData !== 'undefined' && value instanceof FormData;
}

function isJsonContentType(contentType) {
  return /(?:^|\/)(?:[\w.-]+\+)?json(?:\s*;|$)/i.test(contentType);
}

function createRequestError(type, message, code, status = null) {
  return new ApiError({ type, message, code, status });
}

function requestValidationError(message, code) {
  return createRequestError('request-validation', message, code);
}

function normalizeMethod(method, body) {
  if (typeof method !== 'string' || !HTTP_METHOD_TOKEN.test(method)) {
    throw requestValidationError(
      'HTTP method must be a valid method token.',
      'REQUEST_METHOD_INVALID',
    );
  }

  const normalizedMethod = method.toUpperCase();
  if (['CONNECT', 'TRACE', 'TRACK'].includes(normalizedMethod)) {
    throw requestValidationError(
      'HTTP method is not supported by Fetch.',
      'REQUEST_METHOD_INVALID',
    );
  }

  if ((normalizedMethod === 'GET' || normalizedMethod === 'HEAD') && body !== undefined) {
    throw requestValidationError(
      `${normalizedMethod} requests cannot include a body.`,
      'REQUEST_BODY_NOT_ALLOWED',
    );
  }

  return normalizedMethod;
}

function createAbortError(cause) {
  const timedOut = cause === 'timeout';
  return createRequestError(
    timedOut ? 'timeout' : 'cancelled',
    timedOut ? 'The API request timed out.' : 'The API request was cancelled.',
    timedOut ? 'REQUEST_TIMEOUT' : 'REQUEST_CANCELLED',
  );
}

export function createApiClient({
  baseUrl = apiConfig.baseUrl,
  fetchImpl = globalThis.fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
} = {}) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw configurationError(
      'API request timeout must be a positive number.',
      'API_TIMEOUT_INVALID',
    );
  }

  async function request(path, {
    method = 'GET',
    headers: inputHeaders,
    body,
    signal,
    timeoutMs: requestTimeoutMs = timeoutMs,
  } = {}) {
    const url = buildUrl(baseUrl, path);
    const requestMethod = normalizeMethod(method, body);

    if (typeof fetchImpl !== 'function') {
      throw configurationError(
        'Fetch is not available in this environment.',
        'FETCH_UNAVAILABLE',
      );
    }

    if (!Number.isFinite(requestTimeoutMs) || requestTimeoutMs <= 0) {
      throw configurationError(
        'API request timeout must be a positive number.',
        'API_TIMEOUT_INVALID',
      );
    }

    let requestHeaders;
    try {
      requestHeaders = new Headers(inputHeaders);
    } catch {
      throw requestValidationError(
        'Request headers must be valid Fetch headers.',
        'REQUEST_HEADERS_INVALID',
      );
    }

    if (!requestHeaders.has('Accept')) {
      requestHeaders.set('Accept', 'application/json');
    }

    let requestBody;
    if (body !== undefined) {
      if (isFormData(body)) {
        requestBody = body;
        requestHeaders.delete('Content-Type');
      } else {
        try {
          requestBody = JSON.stringify(body);
        } catch {
          throw createRequestError(
            'request',
            'The request body could not be serialized as JSON.',
            'REQUEST_SERIALIZATION',
          );
        }

        if (requestBody === undefined) {
          throw createRequestError(
            'request',
            'The request body could not be serialized as JSON.',
            'REQUEST_SERIALIZATION',
          );
        }

        if (!requestHeaders.has('Content-Type')) {
          requestHeaders.set('Content-Type', 'application/json');
        }
      }
    }

    const controller = new AbortController();
    let abortCause = null;
    const abortFromCaller = () => {
      if (!abortCause) {
        abortCause = 'caller';
        controller.abort();
      }
    };

    if (signal) {
      if (signal.aborted) {
        abortFromCaller();
      } else {
        signal.addEventListener('abort', abortFromCaller, { once: true });
      }
    }

    const timeoutId = setTimeout(() => {
      if (!abortCause) {
        abortCause = 'timeout';
        controller.abort();
      }
    }, requestTimeoutMs);

    try {
      if (abortCause) {
        throw createAbortError(abortCause);
      }

      const response = await fetchImpl(url, {
        method: requestMethod,
        headers: requestHeaders,
        ...(body !== undefined ? { body: requestBody } : {}),
        signal: controller.signal,
      });

      if (abortCause) {
        throw createAbortError(abortCause);
      }

      if (response.status === 204 || response.status === 205) {
        return null;
      }

      const responseText = await response.text();

      if (abortCause) {
        throw createAbortError(abortCause);
      }

      if (!response.ok) {
        throw createRequestError(
          'http',
          `The API request failed with status ${response.status}.`,
          `HTTP_${response.status}`,
          response.status,
        );
      }

      if (!responseText.trim()) {
        return null;
      }

      const contentType = response.headers.get('content-type') ?? '';
      if (!isJsonContentType(contentType)) {
        return responseText;
      }

      try {
        return JSON.parse(responseText);
      } catch {
        throw createRequestError(
          'parse',
          'The API returned an invalid JSON response.',
          'RESPONSE_PARSE',
        );
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      if (abortCause || signal?.aborted) {
        throw createAbortError(abortCause ?? 'caller');
      }

      throw createRequestError(
        'network',
        'Unable to reach the API.',
        'NETWORK_ERROR',
      );
    } finally {
      clearTimeout(timeoutId);
      signal?.removeEventListener('abort', abortFromCaller);
    }
  }

  return Object.freeze({ request });
}

export const apiClient = createApiClient();
export default apiClient;
