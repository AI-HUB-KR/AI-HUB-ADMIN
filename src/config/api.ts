const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? '';

export const apiBaseUrl = rawBaseUrl ? trimTrailingSlash(rawBaseUrl) : '';

export const withApiBaseUrl = (path: string): string => {
  if (!apiBaseUrl) {
    return path;
  }

  return `${apiBaseUrl}${path}`;
};
