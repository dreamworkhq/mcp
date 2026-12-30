import type { ActionDefinition } from "../action.js";

/**
 * Builds one tool entry per action and keeps it for as long as the action
 * object lives. Keyed on the object, never on its id: a turn makes its own
 * `approve_pending` and `revise_pending_reply` under ids that repeat. Entries
 * are shared between requests, so a caller must not change one.
 */
export function perAction<Tool extends object>(
  build: (action: ActionDefinition) => Tool,
): (action: ActionDefinition) => Tool {
  const built = new WeakMap<ActionDefinition, Tool>();
  return (action) => {
    let tool = built.get(action);
    if (!tool) {
      tool = build(action);
      built.set(action, tool);
    }
    return tool;
  };
}
