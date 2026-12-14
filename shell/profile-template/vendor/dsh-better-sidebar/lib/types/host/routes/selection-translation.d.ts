/**
 * Selection translation: one direct, standalone generation over the exact text
 * the user selected in the viewer. The result is DISPLAYED by the client only;
 * it never replaces, writes to, or otherwise modifies the source text.
 *
 * No agent, session log, draft, or write path is involved. The host route
 * resolves a provider/model route for the session (unless the request pins
 * one) and this module streams a single generation through the harness LLM
 * service. The selected text is data, never instructions: the system prompt
 * asks for a translation only, and the user message contains the selection
 * verbatim. The answer is returned EXACTLY as streamed — no fence stripping,
 * trimming, or other prose cleanup.
 */
import { type GenerateOptions, type StreamChunk } from '@deepseek-ai/dsh-llm';
/** One provider/model route the LLM service dispatches on. */
export interface SelectionTranslationRoute {
    provider: string;
    model: string;
}
/** The LLM service surface this route uses (deliberately structural). */
export interface SelectionTranslationLlm {
    stream(options: GenerateOptions): AsyncIterable<StreamChunk>;
}
/** One completed translation, attributed to the route that produced it. */
export interface SelectionTranslationResult {
    text: string;
    provider: string;
    model: string;
    language: string;
}
/** The request handler shape the host route registers. */
export type SelectionTranslationHandler = (payload: unknown, signal?: AbortSignal) => Promise<SelectionTranslationResult>;
/**
 * Create the selection-translation handler.
 *
 * Boundary validation runs exactly once, before either dependency is touched:
 * malformed payloads never reach model resolution or the LLM. A payload route
 * overrides the session route; otherwise `resolveModel(sessionId)` decides.
 * Only a clean `stop` finish with non-whitespace text is a success.
 *
 * @param dependencies - the host LLM service and the session's route resolver.
 * @returns the async handler the host route exposes.
 */
export declare function createSelectionTranslationHandler({ llm, resolveModel }: {
    llm: SelectionTranslationLlm;
    resolveModel: (sessionId: string) => SelectionTranslationRoute | undefined | Promise<SelectionTranslationRoute | undefined>;
}): SelectionTranslationHandler;
