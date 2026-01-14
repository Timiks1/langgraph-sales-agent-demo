/**
 * Agent exports
 * LLM agents: greeting, qualification, closing
 * Logic nodes: transition, update-lead
 */

// LLM Agents
export { default as greetingAgent } from './greeting/index.js';
export * as greeting from './greeting/index.js';

export { default as qualificationAgent } from './qualification/index.js';
export * as qualification from './qualification/index.js';

export { default as closingAgent } from './closing/index.js';
export * as closing from './closing/index.js';

// Logic Nodes (not LLM)
export { default as transitionNode } from './transition/index.js';
export * as transition from './transition/index.js';

export { default as updateLeadNode } from './update-lead/index.js';
export * as updateLead from './update-lead/index.js';
