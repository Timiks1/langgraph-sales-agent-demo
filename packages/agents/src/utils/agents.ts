import { ChatOpenAI } from '@langchain/openai'
import { flow } from 'lodash-es'
import { AIMessage, SystemMessage, type BaseMessage } from '@langchain/core/messages'

import type { BaseState } from '../state.js'

type ParseFn = (result: any) => { structured_output?: any; content?: string }
// Named blocks appended to the system prompt — the way logic-node outputs reach an agent's context.
type ChatVariables = Record<string, string | null | undefined>
type VariablesFn<S> = (state: S) => () => ChatVariables | Promise<ChatVariables>

// Names of logic/classifier nodes whose AI messages must not enter the conversation window.
const CLASSIFIER_NAMES: string[] = ['transition', 'update_lead']

const defaultParse: ParseFn = (result) => ({
  structured_output: result.parsed,
  content: result.raw?.content ?? result.content,
})

function standardizeResult({ schema, name, parse = defaultParse }: { schema?: any; name: string; parse?: ParseFn }) {
  return flow([
    (result: any) => {
      if (schema) {
        const { structured_output, content } = parse(result)
        return {
          ...result.raw,
          content,
          additional_kwargs: { ...result.raw.additional_kwargs, structured_output: structured_output ?? {} },
        }
      }
      const { structured_output, content } = parse(result)
      return {
        ...result,
        content: content ?? result.content,
        additional_kwargs: { ...result.additional_kwargs, ...(structured_output ? { structured_output } : {}) },
      }
    },
    // A real AIMessage instance — plain spread objects lose getType() and break message filtering.
    (result: any) => new AIMessage({ ...result, name }),
  ])
}

// Model settings passed straight into ChatOpenAI (model, temperature, maxTokens, ...).
export type AgentConfig = { model: string } & Record<string, any>

export type InvokeBotParams<S> = {
  name: string
  prompt: string
  config: AgentConfig
  schema?: any
  variables?: VariablesFn<S>
  parse?: ParseFn
}

export const invokeBot =
  <S extends BaseState>({ name, prompt, config, schema, variables, parse }: InvokeBotParams<S>) =>
    (state: S) =>
      async (): Promise<AIMessage> => {
        const variableBlocks = variables ? Object.values(await variables(state)()) : []
        const systemMessage = new SystemMessage(
          [prompt, ...variableBlocks].filter((b): b is string => !!b).join('\n\n'),
        )
        const conversation = (state.messages as BaseMessage[]).filter((m: any) => {
          const type = m.getType()
          if (type === 'human') return true
          if (type === 'ai') return !CLASSIFIER_NAMES.includes(m.name)

          return false
        })

        // Reads OPENAI_API_KEY from the environment.
        const baseLlm = new ChatOpenAI(config)
        const llm = schema
          ? baseLlm.withStructuredOutput(schema, {
            name: 'generate_structured_response',
            includeRaw: true,
          } as any)
          : baseLlm

        // No callbacks here — LangSmith tracing is automatic via LANGSMITH_* env vars,
        // and the leaf call nests under the graph run as one trace.
        const rawResult = await (llm as any).invoke([systemMessage, ...conversation], { runName: name })

        return standardizeResult({ schema, name, parse })(rawResult) as AIMessage
      }
