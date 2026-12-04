export type JsonObject = Record<string, unknown>;

export type TransformReport = {
  readonly removed: readonly string[];
  readonly edited: readonly string[];
  readonly renamed: number;
  readonly docsMentioningDropped: readonly string[];
};
