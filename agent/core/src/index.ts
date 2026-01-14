/**
 * @sales-agent/core
 *
 * LangGraph-based sales agent with SPIN/BANT methodology
 * State-based orchestration between Discovery, Qualification, and Closing agents
 * 
 * Agent structure:
 * - Each agent in its own folder: discovery/, qualification/, closing/
 * - index.ts - declarative config: name, temperature, model + default export
 * - prompt.ts - prompt builder, variables extractor, serializer
 * - schema.json - JSON Schema for structured output
 */

export * from './agents/index.js';
export * from './utils/index.js';
export { default } from './graph/sales-graph.js';