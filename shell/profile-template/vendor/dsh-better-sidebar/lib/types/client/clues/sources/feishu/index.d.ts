import type { ClueFormatRenderer } from '../../../../clues/types.ts';
import type { ClueSourceDisplayDescriptor } from '../../../../clues/types.ts';
import { type FeishuClientLabels } from './labels.ts';
/** The registration subset of `ctx.betterSidebar.clues` this module needs. */
export interface FeishuClientRegistrationFace {
    registerSourceDisplay(descriptor: ClueSourceDisplayDescriptor): () => void;
    registerFormatRenderer(format: string, renderer: ClueFormatRenderer): () => void;
}
/** The localized labels, either a snapshot or a live getter. */
export type FeishuLabelsSource = Partial<FeishuClientLabels> | (() => Partial<FeishuClientLabels> | undefined);
/** Options of {@link registerFeishuSourceClient}. */
export interface RegisterFeishuSourceClientOptions {
    /** Localized copy supplied by S9 (S4 never edits locale dictionaries). */
    readonly labels?: FeishuLabelsSource;
    /**
     * App-locale date/time formatter. It receives an ISO timestamp (read stamps)
     * or an epoch-millisecond string (task times) and must localize both. S9
     * passes its locale-aware formatter so these values do not silently use the
     * browser locale; S4 falls back to the app locale (`isZh()`).
     */
    readonly formatDateTime?: (value: string) => string;
    /**
     * Locale-change subscription (e.g. `ctx.locale.subscribe`). When present,
     * the source display names and the format renderers are re-registered, so
     * already-open S6 windows observe a new renderer identity and re-render.
     */
    readonly subscribe?: (listener: () => void) => () => void;
}
/**
 * Register both Feishu source displays and all three format renderers.
 * @param face - the client clue registry (`ctx.betterSidebar.clues`).
 * @param options - localized copy (optionally live), formatter + locale subscription.
 * @returns an idempotent disposer of exactly these registrations.
 */
export declare function registerFeishuSourceClient(face: FeishuClientRegistrationFace, options?: RegisterFeishuSourceClientOptions): () => void;
