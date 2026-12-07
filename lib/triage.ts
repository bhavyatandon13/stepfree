// Labels for the contact_messages inbox. The model fills them in; this code checks them.

export const TRIAGE_CATEGORIES = ["question", "complaint", "order", "spam", "job"] as const;
export type TriageCategory = (typeof TRIAGE_CATEGORIES)[number];
export type TriageLabel = { category: TriageCategory; urgent: boolean };

// The label from the model's JSON reply, or null if it isn't one of the allowed answers.
export function readTriage(obj: Record<string, unknown> | null): TriageLabel | null {
  if (!obj) return null;
  const category = typeof obj.category === "string" ? obj.category.trim().toLowerCase() : "";
  if (!(TRIAGE_CATEGORIES as readonly string[]).includes(category)) return null;
  const u = obj.urgent;
  const urgent = u === true || u === "yes" ? true : u === false || u === "no" ? false : null;
  if (urgent === null) return null;
  return { category: category as TriageCategory, urgent };
}
