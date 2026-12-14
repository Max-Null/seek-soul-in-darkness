/**
 * The composer's "open reference" gesture (S9).
 *
 * S5 hands a clue/pack reference back to the client when the reader activates a
 * chip (`openReference`). The gesture must NOT touch the draft: it opens the
 * same S6 surfaces the Tab opens — the detail window for a clue, the pack
 * management window for a pack.
 *
 * The reference carries only the stable id, so the surface is resolved from
 * the workspace library first (one read, no remote body). Resolution is async
 * while the gesture is synchronous; the callback claims the gesture once the
 * published client service exists and a visible notice reports an unknown id.
 */
import type { Context } from '../../shared/context-types.ts';
/** One reference activation from the composer (`kind` + stable id). */
export interface ClueReferenceGesture {
    readonly kind: 'clue' | 'pack';
    readonly id: string;
    readonly sessionId: string;
}
/**
 * Handle one composer reference activation.
 * @param ctx - the client plugin context.
 * @param gesture - the stable reference the reader activated.
 * @returns whether the plugin owns the gesture (false = leave it to the host).
 */
export declare function openClueReference(ctx: Context, gesture: ClueReferenceGesture): boolean;
