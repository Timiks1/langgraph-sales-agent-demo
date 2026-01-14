import { z } from 'zod';
import { Result, success, failure } from './result.js';

/**
 * Validate data against a Zod schema
 */
export const validate = <T>(
  schema: z.Schema<T>,
  data: unknown
): Result<T, z.ZodError> => {
  const result = schema.safeParse(data);
  return result.success ? success(result.data) : failure(result.error);
};

/**
 * Validate data and throw on error
 */
export const validateOrThrow = <T>(schema: z.Schema<T>, data: unknown): T => {
  return schema.parse(data);
};
