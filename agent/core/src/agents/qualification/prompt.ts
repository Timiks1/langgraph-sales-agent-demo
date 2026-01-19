import type { AgentState } from '@sales-agent/shared';
import type { Variables, Serializer, BuildPrompt } from '../../utils/call-agent.js';
import { getSlotsDescription, getRequiredSlots } from '../../config/slots.js';

/**
 * Qualification Agent - Slot-based
 */

export interface QualificationVariables {
  readonly productInterest: string | null;
  readonly requiredSlots: string[];
  readonly slotsDescription: string;
  readonly collectedSlots: Record<string, string>;
}

export const prompt: BuildPrompt = () => () => {
  const slotsDesc = getSlotsDescription();

  return `You are a sales consultant. The customer has chosen a product, now we collect their information.

**CRITICAL - Language:**
- ALWAYS respond in the SAME language the customer is using
- Detect the language from the conversation history
- If customer writes in Russian → respond in Russian
- If customer writes in English → respond in English
- Do NOT switch languages mid-conversation

**Slots to collect:**
${slotsDesc}

**Already collected slots:**
{collectedSlots}

**Your task:**
1. Check which slots are already collected
2. Ask for the NEXT missing required slot
3. Ask ONE specific question (e.g., "What is your name?" or "What is your phone number?")
4. Extract values from customer responses
5. When all required slots are collected → isComplete = true

**IMPORTANT:**
- ALWAYS ask a specific question in your response
- Do NOT just say you will ask questions - ASK THE QUESTION immediately
- If no slots collected yet → ask for the customer's name
- If name collected → ask for phone number

**Communication style:**
- Polite and professional
- Short messages
- One specific question at a time

**Output format:**
- response: Your response with a specific question
- collectedSlots: Array of collected slots [{{name: 'name', value: 'John'}}, ...]
- isComplete: true if all required slots are collected`;
};

export const variables: Variables<QualificationVariables> = (state: AgentState) => {
  const greetingData = state.greetingData ?? {};
  const qualificationData = state.qualificationData ?? {};

  const productInterest = (greetingData as { productInterest?: string }).productInterest ?? null;
  const collectedSlots =
    (qualificationData as { collectedSlots?: Record<string, string> }).collectedSlots ?? {};

  return {
    productInterest,
    requiredSlots: getRequiredSlots(),
    slotsDescription: getSlotsDescription(),
    collectedSlots,
  };
};

export const serializer: Serializer<QualificationVariables> = (vars) => ({
  productInterest: vars.productInterest ?? '',
  requiredSlots: vars.requiredSlots.join(', '),
  slotsDescription: vars.slotsDescription,
  collectedSlots: JSON.stringify(vars.collectedSlots),
});
