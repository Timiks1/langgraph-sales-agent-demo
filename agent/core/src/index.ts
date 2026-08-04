import { StateGraph, START, END } from '@langchain/langgraph';
import fs from 'node:fs';
import path from 'node:path';

import { prepareState, buildResponseMessage, getStructuredOutput } from '@repo/agents';

import { StateAnnotation } from './state.js';
import { loadHistoryNode } from './shared/nodes/load_history.js';
import greetingAgent, { name as greetingName } from './agents/greeting/index.js';
import qualificationAgent, { name as qualificationName } from './agents/qualification/index.js';
import closingAgent, { name as closingName } from './agents/closing/index.js';
import transitionLogic, { name as transitionName } from './agents/transition/index.js';
import updateLeadLogic, { name as updateLeadName } from './agents/update_lead/index.js';

import * as allAgents from './agents/index.js';
import type { State } from './state.js';

const MESSAGES_TO_INCLUDE_IN_RESPONSE = [greetingName, qualificationName, closingName];

// --- Build graph ---

const routeFromStart = (state: State) =>
  [qualificationName, closingName].includes(state.stage) ? state.stage : greetingName;

const routeAfterTransition = (state: State) => {
  const { complete, next_stage } = getStructuredOutput(transitionName, state.messages) as any;

  return complete && [qualificationName, closingName].includes(next_stage) ? next_stage : END;
};

const mainGraph = new StateGraph(StateAnnotation)
  .addNode('load_history', loadHistoryNode)
  .addNode(greetingName, async (state) => prepareState(await greetingAgent(state)()))
  .addNode(qualificationName, async (state) => prepareState(await qualificationAgent(state)()))
  .addNode(closingName, async (state) => prepareState(await closingAgent(state)()))
  .addNode(updateLeadName, async (state) => prepareState(await updateLeadLogic(state)()))
  .addNode(transitionName, async (state) => prepareState(await transitionLogic(state)()))

  .addEdge(START, 'load_history')
  .addConditionalEdges('load_history', routeFromStart, [
    greetingName,
    qualificationName,
    closingName,
  ])
  .addEdge(greetingName, transitionName)
  .addEdge(qualificationName, updateLeadName)
  .addEdge(updateLeadName, transitionName)
  .addEdge(closingName, transitionName)
  .addConditionalEdges(transitionName, routeAfterTransition, {
    [qualificationName]: qualificationName,
    [closingName]: closingName,
    __end__: END,
  });

export const graph = mainGraph.compile();

// --- Public API ---

export async function generateAgentResponse(params: {
  userMessage: string;
  conversationId: string;
  messageId: string;
  userId: string;
  leadId: string;
  stage: string;
  greetingData: Record<string, any>;
  qualificationData: Record<string, any>;
  closingData: Record<string, any>;
}) {
  const {
    userMessage,
    conversationId,
    messageId,
    userId,
    leadId,
    stage,
    greetingData,
    qualificationData,
    closingData,
  } = params;

  const result: State = await graph.invoke(
    {
      messages: [],
      user_message: userMessage,
      conversation_id: conversationId,
      message_id: messageId,
      user_id: userId,
      lead_id: leadId,
      stage,
      greeting_data: greetingData,
      qualification_data: qualificationData,
      closing_data: closingData,
    },
    {
      runName: 'agent',
      // session_id groups runs into a thread in LangSmith; tracing itself is enabled by LANGSMITH_* env vars.
      metadata: {
        user_id: userId,
        conversation_id: conversationId,
        message_id: messageId,
        session_id: conversationId,
      },
    }
  );

  const transitionOutput = getStructuredOutput(transitionName, result.messages) as any;
  const updateLeadOutput = getStructuredOutput(updateLeadName, result.messages) as any;
  const response = buildResponseMessage(result, MESSAGES_TO_INCLUDE_IN_RESPONSE);

  return {
    responses: [response.content as string].filter(Boolean),
    stage: (transitionOutput.next_stage ?? stage) as string,
    greetingData: { ...greetingData, ...(getStructuredOutput(greetingName, result.messages) as any) },
    qualificationData: {
      ...qualificationData,
      ...(getStructuredOutput(qualificationName, result.messages) as any),
      ...updateLeadOutput,
    },
    closingData: { ...closingData, ...(getStructuredOutput(closingName, result.messages) as any) },
  };
}

export type { State } from './state.js';

// --- Graph visualization ---

export const graphs = [{ name: 'main', fn: () => ({ compiled: graph }) }];
export const nodes = Object.values(allAgents);

export async function render() {
  const representation = await graph.getGraphAsync({ xray: true });
  const mermaid = representation.drawMermaid();

  const fp = path.join(process.cwd(), 'public', 'agent', 'graphs', 'main.md');
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, `\`\`\`mermaid\n${mermaid}\`\`\``);

  return mermaid;
}
