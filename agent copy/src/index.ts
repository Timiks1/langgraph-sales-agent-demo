import { StateGraph, START, END } from '@langchain/langgraph'
import fs from 'node:fs'
import path from 'node:path'

import { prepareState, buildResponseMessages } from '@repo/agents/utils/messages'

import { StateAnnotation } from './state'
import { loadHistoryNode } from './shared/nodes/load_history'
import exampleAgent, { name as exampleAgentName } from './agents/example/index'
import exampleLogic, { name as exampleLogicName } from './agents/example_logic/index'

import * as allAgents from './agents/index'
import type { State } from './state'

const MESSAGES_TO_INCLUDE_IN_RESPONSE = [exampleAgentName]

// --- Build graph ---

const mainGraph = new StateGraph(StateAnnotation)
  .addNode('load_history', loadHistoryNode)
  .addNode(exampleLogicName, async (state) => prepareState(await exampleLogic(state)()))
  .addNode(exampleAgentName, async (state) => prepareState(await exampleAgent(state)()))

  .addEdge(START, 'load_history')
  .addEdge('load_history', exampleLogicName)
  .addEdge(exampleLogicName, exampleAgentName)
  .addEdge(exampleAgentName, END)

export const graph = mainGraph.compile()

// --- Public API ---

export async function generateAgentResponse(params: {
  userMessage: string
  chatId: string
  messageId: string
  accountId?: string
}) {
  const { userMessage, chatId, messageId, accountId = chatId } = params

  const result: State = await graph.invoke(
    {
      messages: [],
      user_message: userMessage,
      account_id: accountId,
      chat_id: chatId,
      message_id: messageId,
    },
    {
      runName: 'agent',
      // session_id groups runs into a thread in LangSmith; tracing itself is enabled by LANGSMITH_* env vars.
      metadata: { account_id: accountId, chat_id: chatId, message_id: messageId, session_id: chatId },
    },
  )

  return {
    responses: buildResponseMessages(result, MESSAGES_TO_INCLUDE_IN_RESPONSE),
  }
}

export type { State } from './state'

// --- Graph visualization ---

export const graphs = [{ name: 'main', fn: () => ({ compiled: graph }) }]
export const nodes = Object.values(allAgents)

export async function render() {
  const representation = await graph.getGraphAsync({ xray: true })
  const mermaid = representation.drawMermaid()

  const fp = path.join(process.cwd(), 'public', 'agent', 'graphs', 'main.md')
  fs.mkdirSync(path.dirname(fp), { recursive: true })
  fs.writeFileSync(fp, `\`\`\`mermaid\n${mermaid}\`\`\``)

  return mermaid
}
