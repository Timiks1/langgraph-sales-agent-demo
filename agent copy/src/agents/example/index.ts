import { invokeBot, type AgentConfig } from "@repo/agents/utils/agents";
import type { State } from "../../state";
import { prompt } from "./prompt";
import schema from "./schema.json";

export const name = "example";

const config: AgentConfig = {
	model: "gpt-5.4-mini",
	temperature: 0,
};

export const variables = (_state: State) => () => ({});

export const parse = (result: any) => ({
	structured_output: result.parsed,
	content:
		typeof result.parsed?.message === "string" ? result.parsed.message : "",
});

export default invokeBot({
	name,
	prompt,
	config,
	schema,
	variables,
	parse,
});
