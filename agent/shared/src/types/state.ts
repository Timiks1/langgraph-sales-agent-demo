import { z } from 'zod';

/**
 * Sales conversation stages
 */
export const SalesStageSchema = z.enum(['greeting', 'qualification', 'closing', 'completed']);

export type SalesStage = z.infer<typeof SalesStageSchema>;
