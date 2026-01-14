/**
 * Functional programming utilities
 */

/**
 * Compose functions from right to left
 */
export const compose = <T>(...fns: Array<(arg: T) => T>) => {
  return (arg: T): T => fns.reduceRight((acc, fn) => fn(acc), arg);
};

/**
 * Pipe functions from left to right
 */
export const pipe = <T>(...fns: Array<(arg: T) => T>) => {
  return (arg: T): T => fns.reduce((acc, fn) => fn(acc), arg);
};

/**
 * Partial application
 */
export const partial = <T extends unknown[], U>(
  fn: (...args: T) => U,
  ...args: Partial<T>
) => {
  return (...restArgs: unknown[]): U => {
    return fn(...([...args, ...restArgs] as T));
  };
};

/**
 * Memoize a function
 */
export const memoize = <T extends unknown[], U>(
  fn: (...args: T) => U
): ((...args: T) => U) => {
  const cache = new Map<string, U>();
  return (...args: T): U => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

/**
 * Curry a function
 */
export const curry = <T extends unknown[], U>(
  fn: (...args: T) => U,
  arity: number = fn.length
): unknown => {
  return function curried(...args: unknown[]): unknown {
    if (args.length >= arity) {
      return fn(...(args as T));
    }
    return (...nextArgs: unknown[]) => curried(...args, ...nextArgs);
  };
};
