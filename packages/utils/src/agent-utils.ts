/**
 * Agent utility functions for LangGraph
 */

/**
 * Prepare state for LangGraph node return
 * Removes undefined values to avoid LangGraph issues
 */
export function prepareState<T extends Record<string, unknown>>(state: T): T {
  const cleaned = Object.entries(state).reduce<Record<string, unknown>>((acc, [key, value]) => {
    if (value !== undefined) {
      acc[key] = value;
    }
    return acc;
  }, {});
  
  return cleaned as T;
}


/**
 * Omit empty values from object
 */
export function omitEmpty<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result = Object.entries(obj).reduce<Record<string, unknown>>((acc, [key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      acc[key] = value;
    }
    return acc;
  }, {});
  
  return result as Partial<T>;
}

/**
 * Render subgraph wrapper
 */
export function renderSubgraph(condition: boolean, subgraph: unknown): unknown {
  // Placeholder implementation
  return condition ? subgraph : null;
}
