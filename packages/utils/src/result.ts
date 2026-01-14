/**
 * Result type for functional error handling
 * Based on Rust's Result<T, E> pattern
 */

export type Result<T, E = Error> =
  | { success: true; value: T }
  | { success: false; error: E };

/**
 * Create a successful result
 */
export const success = <T>(value: T): Result<T, never> => ({
  success: true,
  value,
});

/**
 * Create a failed result
 */
export const failure = <E>(error: E): Result<never, E> => ({
  success: false,
  error,
});

/**
 * Type guard for successful results
 */
export const isSuccess = <T, E>(result: Result<T, E>): result is { success: true; value: T } => {
  return result.success === true;
};

/**
 * Type guard for failed results
 */
export const isFailure = <T, E>(result: Result<T, E>): result is { success: false; error: E } => {
  return result.success === false;
};

/**
 * Unwrap a result value (throws if error)
 */
export const unwrap = <T, E>(result: Result<T, E>): T => {
  if (isSuccess(result)) {
    return result.value;
  }
  throw result.error;
};

/**
 * Unwrap a result value or return default
 */
export const unwrapOr = <T, E>(result: Result<T, E>, defaultValue: T): T => {
  return isSuccess(result) ? result.value : defaultValue;
};

/**
 * Map a result value
 */
export const map = <T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => U
): Result<U, E> => {
  return isSuccess(result) ? success(fn(result.value)) : result;
};

/**
 * FlatMap a result value
 */
export const flatMap = <T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, E>
): Result<U, E> => {
  return isSuccess(result) ? fn(result.value) : result;
};
