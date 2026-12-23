const viteEnvironment = import.meta.env ?? {};

export function getApiConfig(environment = viteEnvironment) {
  const baseUrl = typeof environment.VITE_API_BASE_URL === 'string'
    ? environment.VITE_API_BASE_URL.trim()
    : '';

  return Object.freeze({
    baseUrl,
    isConfigured: Boolean(baseUrl),
  });
}

export const apiConfig = getApiConfig();
