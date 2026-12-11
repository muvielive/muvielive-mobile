import { SelectOption } from "../components/form/SelectDropdown";


import axios from "axios";
import { API_URL, conditions, currencies } from "./constants";

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

export function getApiErrorMessage(
  error: unknown,
  fallback = DEFAULT_ERROR_MESSAGE,
): string {

  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data?.error?.message === "string") {
      return data.error.message;
    }

    if (typeof data?.message === "string") {
      return data.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}


export function getApiErrorMessage2(
  error: any,
  fallback = "Something went wrong"
): string {
  const toMessage = (value: unknown): string | undefined => {
    if (typeof value === "string") {
      return value;
    }

    if (Array.isArray(value)) {
      const messages = value
        .map(toMessage)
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

  const data = error?.response?.data;

  return (
    toMessage(data?.error?.message) ??
    toMessage(data?.message) ??
    toMessage(data?.detail) ??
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

export function getMediaUrl(movieId: string | undefined, imageName: string): string | null {
  if (!movieId) {
    return null;
  }

  return `${API_URL.replace(/\/$/, "")}/movies/media/${movieId}/${imageName}/image`;
}

export const fetchImage = async (
  imageUrl: string,
  token?: string | null,
): Promise<string> => {
  const headers: Record<string, string> = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(imageUrl, { headers });

  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.status}`);
  }

  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert image to Base64.'));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read image data.'));
    };

    reader.readAsDataURL(blob);
  });
};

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

export function capWords(str: string | undefined): string {
  if (str === undefined) {
    return '';
  }
  return str.replace(/(^\w|\s\w)/g, (match) => match.toUpperCase());
}

export const toInteger = (value: number | string | undefined = 0): number | string => {
  if (value === undefined) {
    return '';
  }

  return Math.trunc(Number(value));
}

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
  value: number | string | undefined,
  options: NumberFormatOptions = {}
): string {

  if (typeof value === 'undefined') {
    return '';
  }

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

export const toSelectOptions = <T extends { id: string; name: string }>(
  data: T[],
): SelectOption<string>[] =>
  data.map(({ id, name }) => ({
    label: name,
    value: id,
  }));


/**
 * Validates an email address.
 */
export const validateEmail = (email: string): boolean => {
  const normalizedEmail = email.trim();

  const emailRegex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/;

  return (
    normalizedEmail.length <= 254 &&
    emailRegex.test(normalizedEmail)
  );
};

/**
 * Validates a password against security requirements.
 *
 * Requirements:
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 */

interface PasswordValidationResult {
  isValid: boolean;
  message: string;
}

export const validatePassword = (
  password: string,
): PasswordValidationResult => {

  if (!/[A-Z]/.test(password)) {
    return {
      isValid: false,
      message: 'Password must contain at least one uppercase letter',
    };
  }

  if (!/[a-z]/.test(password)) {
    return {
      isValid: false,
      message: 'Password must contain at least one lowercase letter',
    };
  }

  if (!/\d/.test(password)) {
    return {
      isValid: false,
      message: 'Password must contain at least one number',
    };
  }

  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return {
      isValid: false,
      message: 'Password must contain at least one special character',
    };
  }

  if (/\s/.test(password)) {
    return {
      isValid: false,
      message: 'Password must not contain whitespace',
    };
  }

  if (password.length < 8) {
    return {
      isValid: false,
      message: 'Password must be at least 8 characters long',
    };
  }

  return {
    isValid: true,
    message: 'Password is strong',
  };
};

/**
 * Validates that a string contains only letters and numbers.
 * Allows uppercase and lowercase letters, and digits.
 */
export const isAlpha = (value: string): boolean => {
  return /^[a-zA-Z0-9]+$/.test(value);
};

type DateInput = Date | string | number;

interface FormatOptions extends Intl.DateTimeFormatOptions {
  locale?: string;
}

type upper = boolean | null;

export function formatDate(
  dateInput: DateInput,
  options: FormatOptions = {},
  upper: upper = true
): string {
  const { locale = 'en-GB', ...intlOptions } = options;

  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);

  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date provided: ${dateInput}`);
  }
  if (upper) {
    return new Intl.DateTimeFormat(locale, intlOptions).format(date).toLocaleUpperCase();
  } else {
    return new Intl.DateTimeFormat(locale, intlOptions).format(date);
  }
}

export function formatDateToYMD(dateString: string | Date | null): string {
  if (dateString === null) {
    return '';
  }
  const date = new Date(dateString);

  // Ensure the date is valid before processing
  if (isNaN(date.getTime())) {
    throw new Error("Invalid date string provided");
  }

  const year = date.getFullYear();
  // Months are 0-indexed, so add 1
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}


export function currentYear() {
  const year: number = new Date().getFullYear();

  return year;
}

export function formatFullDate(
  input: DateInput,
  locale: string = 'en-US',
  includeTime: boolean = false
): string {
  const date = input instanceof Date ? input : new Date(input);

  // Check if the parsed date is valid
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date provided: "${input}"`);
  }

  const options: Intl.DateTimeFormatOptions = {
    dateStyle: 'full',
    ...(includeTime && { timeStyle: 'short' }),
  };

  return new Intl.DateTimeFormat(locale, options).format(date);
}

export function getYearFromDate(input: Date | string | number): number {
  const date = new Date(input);

  // Check if the provided input resulted in a valid date
  if (isNaN(date.getTime())) {
    throw new Error("Invalid date provided");
  }

  return date.getFullYear();
}


export function subString(text: string | undefined, length: number = 10) {

  if (text === undefined) {
    return '';
  }

  const shortText = text.length > length
    ? text.substring(0, text.lastIndexOf(' ', length)) + '...'
    : text;

  return shortText;
}

export const getCurrency = (
  field: keyof typeof currencies[number],
  value: string,
) => {
  return currencies.find(
    currency => currency[field] === value
  );
};

export const getCurrencyField = <
  K extends keyof typeof currencies[number]
>(
  searchField: keyof typeof currencies[number],
  searchValue: string,
  returnField: K,
): typeof currencies[number][K] | undefined => {
  return currencies.find(
    currency => currency[searchField] === searchValue
  )?.[returnField];
};

export const getCondition = (
  field: keyof typeof conditions[number],
  value: string,
) => {
  return conditions.find(
    condition => condition[field] === value
  );
};

export const getConditionField = <
  K extends keyof typeof conditions[number]
>(
  searchField: keyof typeof conditions[number],
  searchValue: string,
  returnField: K,
): typeof conditions[number][K] | undefined => {
  return conditions.find(
    condition => condition[searchField] === searchValue
  )?.[returnField];
};

export function titleToSlug(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s_-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function slugToTitle(slug: string): string {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, char => char.toUpperCase());
}

export const getHoursSince = (date: string | Date): number => {
  const dateAt = new Date(date).getTime();

  if (isNaN(dateAt)) return 0;

  return Math.floor(
    (Date.now() - dateAt) / (1000 * 60 * 60)
  );
};

export const cleanNumber = (value: string | number): string => {
    return String(value)
        .replace(/[^\d.]/g, '')
        .replace(/^(\d*\.\d*)\..*$/, '$1');
};

export function shortNumber(num: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  })
    .format(num)
    .toLowerCase(); // Converts '1K' -> '1k', '1M' -> '1m', '1B' -> '1b'
}