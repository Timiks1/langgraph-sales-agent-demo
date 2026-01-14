/**
 * Agent utility functions for LangGraph
 */

/**
 * Prepare state for LangGraph node return
 * Removes undefined values to avoid LangGraph issues
 */
export function prepareState<T extends Record<string, unknown>>(state: T): T {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(state)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned as T;
}

/**
 * Get structured output from messages metadata
 */
export function getStructuredOutput(_agentName: string, _messages: unknown[]): unknown {
  // Implementation depends on how metadata is stored in messages
  // Placeholder for now
  return {};
}

/**
 * Omit empty values from object
 */
export function omitEmpty<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined && value !== '') {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}

/**
 * Render subgraph wrapper
 */
export function renderSubgraph(condition: boolean, subgraph: unknown): unknown {
  // Placeholder implementation
  return condition ? subgraph : null;
}
