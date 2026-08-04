import { StateGraph, START, END } from "@langchain/langgraph";
import type { State } from "@sales-agent/shared";
import { StateAnnotation } from "@sales-agent/shared";
import greeting from "../agents/greeting/index.js";
import qualification from "../agents/qualification/index.js";
import closing from "../agents/closing/index.js";
import transition from "../agents/transition/index.js";
import updateLead from "../agents/update-lead/index.js";

export default function buildGraph() {
	const graph = new StateGraph(StateAnnotation)
		.addNode("greeting", greeting)
		.addNode("qualification", qualification)
		.addNode("closing", closing)
		.addNode("update_lead", updateLead)
		.addNode("transition", transition)

		.addConditionalEdges(START, routeFromStart, [
			"greeting",
			"qualification",
			"closing",
		])
		.addConditionalEdges("greeting", routeAfterAgent, [
			"update_lead",
			"transition",
		])
		.addConditionalEdges("qualification", routeAfterAgent, [
			"update_lead",
			"transition",
		])
		.addConditionalEdges("closing", routeAfterAgent, [
			"update_lead",
			"transition",
		])

		.addEdge("update_lead", "transition")

		.addConditionalEdges("transition", routeAfterTransition, {
			qualification: "qualification",
			closing: "closing",
			__end__: END,
		});

	return { graph, compiled: graph.compile() };
}

const routeFromStart = (state: State): string => {
	return state.stage || "greeting";
};

const routeAfterAgent = (state: State): string => {
	const lastAgent = state.metadata?.["lastAgent"] as string | undefined;
	return lastAgent === "qualification" ? "update_lead" : "transition";
};

const routeAfterTransition = (state: State): string => {
	if (state.nextAction === "transition_to_qualification") {
		return "qualification";
	}
	if (state.nextAction === "transition_to_closing") {
		return "closing";
	}
	return "__end__";
};

export type SalesGraph = ReturnType<typeof buildGraph>;
