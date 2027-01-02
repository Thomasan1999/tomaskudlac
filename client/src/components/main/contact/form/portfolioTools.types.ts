export interface PortfolioToolRegistry {
    registerTool(tool: object, options?: { signal: AbortSignal }): void | Promise<void>;
    unregisterTool?(name: string): void;
}

export type PortfolioWindow = Window & { toolManager?: PortfolioToolRegistry };
export type PortfolioDocument = Document & { modelContext?: PortfolioToolRegistry };
export type PortfolioNavigator = Navigator & { modelContext?: PortfolioToolRegistry };
export type ToolInput = Record<string, unknown>;
export type ToolProperties = Record<string, { type: string; maxLength: number }>;
export type ToolHandler = (input: ToolInput) => unknown;
export type ToolResult =
    { result: unknown } | { content: { type: string; text: string }[]; structuredContent: { result: unknown } };
