import type { AgentState } from '@sales-agent/shared';

/**
 * Stage transitions
 */
const NEXT_STAGE: Record<string, AgentState['stage']> = {
  greeting: 'qualification',
  qualification: 'closing',
  closing: 'completed',
};

const NEXT_ACTION: Record<string, string> = {
  greeting: 'transition_to_qualification',
  qualification: 'transition_to_closing',
  closing: 'complete',
};

/**
 * Data field by agent name
 */
const DATA_FIELD: Record<string, 'greetingData' | 'qualificationData' | 'closingData'> = {
  greeting: 'greetingData',
  qualification: 'qualificationData',
  closing: 'closingData',
};

/**
 * Transition handler - checks agent output and decides stage transition
 */
export const handler = async (state: AgentState): Promise<Partial<AgentState>> => {
  const lastAgent = state.metadata?.['lastAgent'] as string | undefined;

  if (!lastAgent) {
    console.log('⚠️ [transition] No lastAgent in metadata');
    return { nextAction: undefined };
  }

  console.log(`🔄 [transition] Processing output from ${lastAgent}...`);

  // Get agent output from metadata
  const agentOutput = state.metadata?.[`${lastAgent}Output`] as Record<string, unknown> | undefined;

  if (!agentOutput) {
    console.log(`⚠️ [transition] No output found for ${lastAgent}`);
    return { nextAction: undefined };
  }

  // Build state update - always clear nextAction first
  const stateUpdate: Partial<AgentState> = {
    nextAction: undefined,
  };

  // Save output to corresponding data field
  const dataField = DATA_FIELD[lastAgent];
  if (dataField) {
    stateUpdate[dataField] = {
      ...(state[dataField] ?? {}),
      ...agentOutput,
    };
    console.log(`💾 [transition] Saved output to ${dataField}`);
  }

  // Check if should transition
  const shouldTransition =
    (agentOutput as { isComplete?: boolean }).isComplete ||
    (agentOutput as { dealClosed?: boolean }).dealClosed;

  if (!shouldTransition) {
    console.log(`⏸️ [transition] ${lastAgent} not complete, staying on current stage`);
    return stateUpdate;
  }

  // Get next stage and action
  const nextStage = NEXT_STAGE[lastAgent];
  const nextAction = NEXT_ACTION[lastAgent];

  if (!nextStage) {
    console.log(`⚠️ [transition] No next stage defined for ${lastAgent}`);
    return stateUpdate;
  }

  console.log(`✅ [transition] Transitioning: ${state.stage} → ${nextStage}`);

  stateUpdate.stage = nextStage;
  stateUpdate.nextAction = nextAction;

  return stateUpdate;
};
