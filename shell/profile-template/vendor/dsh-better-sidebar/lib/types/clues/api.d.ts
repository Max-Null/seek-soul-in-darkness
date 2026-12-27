import type { CluesService } from './service.ts';
import type { ClueApiHandler } from './types.ts';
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
