/**
 * Slot configuration for qualification
 * Slots are pieces of information we need to collect from the user
 */

export interface SlotDefinition {
  readonly name: string;
  readonly description: string;
  readonly required: boolean;
  readonly leadField?: string; // Maps to lead table field
}

/**
 * Default qualification slots
 */
export const QUALIFICATION_SLOTS: SlotDefinition[] = [
  {
    name: 'name',
    description: 'Customer name',
    required: true,
    leadField: 'contact_name',
  },
  {
    name: 'phone',
    description: 'Customer phone number',
    required: true,
    leadField: 'phone',
  },
];

/**
 * Helper to get required slot names
 */
export const getRequiredSlots = (): string[] => {
  return QUALIFICATION_SLOTS.filter((s) => s.required).map((s) => s.name);
};

/**
 * Helper to get slot description for prompt
 */
export const getSlotsDescription = (): string => {
  return QUALIFICATION_SLOTS.map(
    (s) => `- ${s.name}: ${s.description}${s.required ? ' (required)' : ''}`
  ).join('\n');
};
