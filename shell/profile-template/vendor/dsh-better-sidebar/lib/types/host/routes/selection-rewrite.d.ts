import type { GenerateOptions, StreamChunk } from '@deepseek-ai/dsh-llm';
/** One provider/model route the LLM service dispatches on. */
export interface SelectionRewriteRoute {
    provider: string;
    model: string;
}
/** The LLM service surface this route uses (deliberately structural). */
export interface SelectionRewriteLlm {
    stream: (options: GenerateOptions) => AsyncIterable<StreamChunk>;
}
/** One completed rewrite, attributed to the route that produced it. */
export interface SelectionRewriteResult {
    text: string;
    provider: string;
    model: string;
}
/** The request handler shape the host route registers. */
export type SelectionRewriteHandler = (payload: unknown, signal?: AbortSignal) => Promise<SelectionRewriteResult>;
/**
 * Create the selection-rewrite handler.
 *
 * Boundary validation runs exactly once, before either dependency is touched:
 * malformed payloads never reach model resolution or the LLM. A payload route
 * overrides the session route; otherwise `resolveModel(sessionId)` decides.
 * Only a clean `stop` finish with non-whitespace text is a success.
 */
export declare function createSelectionRewriteHandler({ llm, resolveModel }: {
    llm: SelectionRewriteLlm;
    resolveModel: (sessionId: string) => SelectionRewriteRoute | undefined | Promise<SelectionRewriteRoute | undefined>;
}): SelectionRewriteHandler;
