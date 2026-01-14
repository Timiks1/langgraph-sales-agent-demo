import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate, SystemMessagePromptTemplate } from '@langchain/core/prompts';
import { AIMessage } from '@langchain/core/messages';
import type { AgentState } from '@sales-agent/shared';
import { formatHistoryAsTable, prepareState } from '@sales-agent/utils';

/**
 * Type definitions for agent configuration
 */
export type BuildPrompt = () => () => string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Variables<T = any> = (state: AgentState) => T | Promise<T>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Serializer<T = any> = (
  variables: T
) => Record<string, string> | Promise<Record<string, string>>;
export type Parse = (result: unknown) => { structured_output?: unknown; content?: string };

export interface InvokeBotParams {
  readonly name: string;
  readonly prompt: BuildPrompt;
  readonly schema?: Record<string, unknown>;
  readonly strict?: boolean;
  readonly temperature?: number;
  readonly model?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly variables?: Variables<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly serializer?: Serializer<any>;
  readonly parse?: Parse;
}

/**
 * Default parse function - handles both structured and unstructured outputs
 */
const defaultParse: Parse = (result) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = result as any;

  // Structured output with schema - result is the parsed object directly
  if (res && typeof res === 'object' && 'response' in res) {
    return {
      structured_output: res,
      content: res.response || '',
    };
  }

  // Structured output wrapped format
  if (res?.parsed) {
    return {
      structured_output: res.parsed,
      content: res.parsed?.response || res.raw?.content || '',
    };
  }

  // Standard AIMessage format
  if (res?.content) {
    return {
      content: typeof res.content === 'string' ? res.content : '',
    };
  }

  // String result
  if (typeof res === 'string') {
    return { content: res };
  }

  return { content: '' };
};

/**
 * Build chat prompt template with history as table in system prompt
 */
const buildPrompt = (systemPrompt: string) => {
  return ChatPromptTemplate.fromMessages([
    SystemMessagePromptTemplate.fromTemplate(
      systemPrompt + '\n\n**Conversation History:**\n{history}'
    ),
  ]);
};

/**
 * Creates an agent node function
 * Agent only adds message - transition node handles stage changes
 */
export const invokeBot = ({
  name,
  prompt,
  schema,
  variables,
  serializer,
  parse = defaultParse,
  temperature = 0.7,
  model = 'gpt-4o-mini',
}: InvokeBotParams) => {
  return async (state: AgentState): Promise<Partial<AgentState>> => {
    console.log(`\n🤖 [${name}] Starting agent execution...`);

    // Extract and serialize variables
    const extractedVariables = variables ? await variables(state) : {};
    const serializedVariables: Record<string, string> = serializer
      ? await serializer(extractedVariables)
      : {};

    // Build prompt
    const systemPrompt = prompt()();
    const historyTable = formatHistoryAsTable(state.messages);

    console.log(`📝 [${name}] History messages: ${state.messages.length}`);

    // Create model instance
    const openaiApiKey = process.env['OPENAI_API_KEY'];
    if (!openaiApiKey) {
      throw new Error('OPENAI_API_KEY is required');
    }

    const modelInstance = new ChatOpenAI({
      openAIApiKey: openaiApiKey,
      modelName: model,
      temperature,
    });

    // Create model with structured output if schema provided
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const llm: any = schema ? (modelInstance as any).withStructuredOutput(schema) : modelInstance;

    // Invoke
    const chatPrompt = buildPrompt(systemPrompt);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chain = chatPrompt.pipe(llm as any);

    const result = await chain.invoke(
      { history: historyTable, ...serializedVariables },
      { runName: name, tags: ['sales-agent', name] }
    );

    console.log(`✅ [${name}] Got result:`, JSON.stringify(result, null, 2).slice(0, 500));

    // Parse result
    const { structured_output, content } = parse(result);

    console.log(`📤 [${name}] Parsed content: "${content?.slice(0, 100)}..."`);

    // Add assistant message
    const newMessage = new AIMessage({
      content: content || '',
      name,
    });

    // Return only messages and output in metadata
    return prepareState({
      messages: [...state.messages, newMessage],
      metadata: {
        ...state.metadata,
        lastAgent: name,
        [`${name}Output`]: structured_output ?? {},
      },
    });
  };
};

export type AgentNode = ReturnType<typeof invokeBot>;
