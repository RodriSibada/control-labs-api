import { Response } from 'express';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const hasOnlyKeys = (value: Record<string, unknown>, allowed: readonly string[]): boolean =>
  Object.keys(value).every((key) => allowed.includes(key));

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_PATTERN.test(value);

export const isBoundedText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;

export const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

export const isEmail = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 255 && EMAIL_PATTERN.test(value);

// bcrypt solo procesa los primeros 72 bytes.
export const isPassword = (value: unknown): value is string =>
  typeof value === 'string' &&
  Buffer.byteLength(value, 'utf8') >= 8 &&
  Buffer.byteLength(value, 'utf8') <= 72;

export const isPositiveBigIntString = (value: string): boolean =>
  /^[1-9]\d*$/.test(value) && value.length <= 19 && BigInt(value) <= 9223372036854775807n;

export const isAbsentOr = <T>(value: unknown, guard: (candidate: unknown) => candidate is T): boolean =>
  value === undefined || guard(value);

export const rejectValidation = (res: Response, message: string): void => {
  res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: message });
};
