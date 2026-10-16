const API_URL = "http://10.0.2.2:8000/api/v1";

export function getApiErrorMessage(
  error: any,
  fallback = "Something went wrong"
) {
  const toMessage = (value: unknown): string | undefined => {
    if (typeof value === "string") {
      return value;
    }

    if (Array.isArray(value)) {
      const messages = value
        .map(item => {
          if (typeof item === "string") {
            return item;
          }

          if (item && typeof item === "object" && "msg" in item) {
            return toMessage(item.msg);
          }

          return undefined;
        })
        .filter((message): message is string => Boolean(message));

      return messages.length > 0 ? messages.join(", ") : undefined;
    }

    if (value && typeof value === "object") {
      const record = value as Record<string, unknown>;
      return (
        toMessage(record.message) ??
        toMessage(record.detail) ??
        toMessage(record.msg)
      );
    }

    return undefined;
  };

  return (
    toMessage(error?.response?.data?.message) ??
    toMessage(error?.response?.data?.detail) ??
    toMessage(error?.message) ??
    fallback
  );
}

export function getInitials(text: string): string {
  const name = text ?? 'Muvie Live';
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0][0].toUpperCase();

  return (
    parts[0][0] + parts[parts.length - 1][0]
  ).toUpperCase();
}

export function getMediaUrl(movieId: string, imageName: string): string | null {
  if (!movieId) {
    return null;
  }

  return `${API_URL.replace(/\/$/, "")}/movies/media/${movieId}/${imageName}/image`;
}

export function getVideoUrl(movieId: string, videoName: string): string | null {
  if (!movieId) {
    return null;
  }

  return `${API_URL.replace(/\/$/, "")}/movies/media/${movieId}/${videoName}/video`;
}

export function getCastImageUrl(castId: string): string | null {
  if (!castId) {
    return null;
  }

  return `${API_URL.replace(/\/$/, "")}/movies/cast/${castId}/image`;
}

export function capWords(str: string): string {
  return str.replace(/(^\w|\s\w)/g, (match) => match.toUpperCase());
}

export const toInteger = (value: number | undefined = 0): number => Math.trunc(value);

export function formatMoney(
  amount: number,
  currency: string = 'USD',
  locale: string = navigator.language || 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    currencyDisplay: 'symbol',
  }).format(amount);
}

type NumberFormatOptions = {
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
};

export function formatNumber(
  value: number | string,
  options: NumberFormatOptions = {}
): string {
  const numericValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numericValue)) {
    return '';
  }

  const {
    locale = 'en-US',
    minimumFractionDigits,
    maximumFractionDigits,
  } = options;

  return new Intl.NumberFormat(locale, {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(numericValue);
}

