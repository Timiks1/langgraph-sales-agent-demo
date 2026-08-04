import { AIMessage, type HumanMessage } from "@langchain/core/messages";
import { findLast, get } from "lodash-es";
import type { BaseState } from "../state.js";

export const HISTORY_TURNS = 6;
export const RESPONSE_AGENT_NAME = "agent";

export type MessageType = "human" | "ai" | "system";

export const filterMessages = (
	type: MessageType,
	messages: Array<AIMessage | HumanMessage>,
) =>
	messages.filter(
		(m: any) =>
			(typeof m.getType === "function" ? m.getType() : m._getType?.()) === type,
	);

export const prepareState = (message: AIMessage | AIMessage[]) => ({
	messages: Array.isArray(message) ? message : [message],
});

export const getConversationHistory = (
	state: BaseState,
	turns = HISTORY_TURNS,
) =>
	state.messages
		.filter((m: any) => typeof m.content === "string" && m.content.length > 0)
		.slice(-turns * 2)
		.map((m: any) => ({
			role:
				(typeof m.getType === "function" ? m.getType() : "ai") === "human"
					? "user"
					: "assistant",
			content: m.content as string,
		}));

const SENTENCE_BOUNDARY = /(?<=[.!?…])\s+|\n+/;

export const splitIntoSentences = (text: string): string[] =>
	text
		.split(SENTENCE_BOUNDARY)
		.map((sentence) => sentence.trim())
		.filter(Boolean);

const extractFinalContent = (
	state: BaseState,
	allowedNames: string[],
): string => {
	const msg = [...state.messages]
		.reverse()
		.find((m: any) => allowedNames.includes(m.name));

	return typeof msg?.content === "string" ? msg.content : "";
};

export const buildResponseMessage = (
	state: BaseState,
	allowedNames: string[],
): AIMessage =>
	new AIMessage({
		content: extractFinalContent(state, allowedNames),
		name: RESPONSE_AGENT_NAME,
	});

export const buildResponseMessages = (
	state: BaseState,
	allowedNames: string[],
): string[] => splitIntoSentences(extractFinalContent(state, allowedNames));

export function getStructuredOutput(
	name: string,
	messages: Array<AIMessage | HumanMessage>,
) {
	const lastAgentMessage = findLast(messages, (m: any) => m.name === name);

	return (
		get(lastAgentMessage, ["additional_kwargs", "structured_output"]) ?? {}
	);
}
