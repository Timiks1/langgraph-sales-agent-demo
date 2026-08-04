```mermaid
%%{init: {'flowchart': {'curve': 'linear'}}}%%
graph TD;
	__start__([<p>__start__</p>]):::first
	load_history(load_history)
	greeting(greeting)
	qualification(qualification)
	closing(closing)
	update_lead(update_lead)
	transition(transition)
	__end__([<p>__end__</p>]):::last
	__start__ --> load_history;
	closing --> transition;
	greeting --> transition;
	qualification --> update_lead;
	update_lead --> transition;
	load_history -.-> greeting;
	load_history -.-> qualification;
	load_history -.-> closing;
	transition -.-> qualification;
	transition -.-> closing;
	transition -.-> __end__;
	classDef default fill:#f2f0ff,line-height:1.2;
	classDef first fill-opacity:0;
	classDef last fill:#bfb6fc;
```