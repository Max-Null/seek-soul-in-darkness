/**
 * `/sidebar/api/clues.*`: the S1 wire methods over the clue service.
 *
 * One handler per public method; the service stays transport-free. The
 * dispatcher (`src/index.ts`) falls back to {@link CluesService.invokeApi}
 * only for methods the service claims (`hasApi`), so installing this module is
 * the complete wiring step — no route table in the host module needs editing.
 *
 * Payloads are validated HERE (required strings, array/object shapes, integer
 * revisions) so a malformed request fails as a typed `ClueError` before it can
 * reach a source or the store. The caller identity is fixed to `'ui'` — this
 * HTTP face is the interactive surface — and the request's abort signal is
 * forwarded to every operation.
 */
import { type ClueApiHandler } from './types.ts';
import type { CluesService } from './service.ts';
/** Every API method name this module registers (single source for tests). */
export declare const CLUES_API_METHODS: readonly ["clues.sources", "clues.defaultScope", "clues.resolve", "clues.list", "clues.search", "clues.read", "clues.comments.list", "clues.comments.create", "clues.loadEdit", "clues.saveEdit", "clues.portable", "clues.ensure", "clues.clues", "clues.pins.list", "clues.pins.add", "clues.pins.remove", "clues.packs.list", "clues.packs.create", "clues.packs.rename", "clues.packs.addMember", "clues.packs.removeMember", "clues.packs.delete", "clues.bindings.list", "clues.bindings.add", "clues.bindings.remove", "clues.snapshots.list", "clues.snapshots.read"];
/** One API method name. */
export type CluesApiMethod = (typeof CLUES_API_METHODS)[number];
/**
 * All S1 API handlers, keyed by method name. `installClues` registers every
 * entry on the service's API seam; the dispatcher only has to route unknown
 * `/sidebar/api` methods here when `hasApi` says yes.
 * @param service - the host clue service.
 */
export declare function cluesApiHandlers(service: CluesService): Record<CluesApiMethod, ClueApiHandler>;
/**
 * Register every S1 API handler on the service.
 * @param service - the host clue service.
 * @returns a disposer removing exactly these registrations.
 */
export declare function registerCluesApi(service: CluesService): () => void;
