import type { ActionDefinition } from "../action.js";
import { withCommandIntent } from "./intent.js";
import { type JsonSchemaObject, toToolJsonSchema } from "./openai.js";
import { perAction } from "./per-action.js";

/** A tool entry for the Anthropic Messages API `tools` array. */
export interface AnthropicTool {
  name: string;
  description: string;
  input_schema: JsonSchemaObject;
}

const anthropicTool = perAction((action): AnthropicTool => ({
  name: action.id,
  description: action.description,
  input_schema: withCommandIntent(
    action,
    toToolJsonSchema(action.input, `${action.id}.input`),
  ),
}));

export function toAnthropicTools(
  actions: readonly ActionDefinition[],
): AnthropicTool[] {
  return actions.map(anthropicTool);
}
