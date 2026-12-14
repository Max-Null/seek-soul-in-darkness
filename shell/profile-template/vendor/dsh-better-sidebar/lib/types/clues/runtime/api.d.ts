import type { ClueApiHandler } from '../types.ts';
import type { CluesService } from '../service.ts';
import type { ClueRuntime } from './types.ts';
/** Every API method name this module registers (single source for tests). */
export declare const CLUES_RUNTIME_API_METHODS: readonly ["clues.dependencies.inspect", "clues.dependencies.plan", "clues.dependencies.start", "clues.dependencies.status", "clues.dependencies.cancel", "clues.dependencies.setPath", "clues.dependencies.clearPath", "clues.connections.status", "clues.connections.connect", "clues.connections.poll", "clues.connections.cancel"];
/** One API method name. */
export type CluesRuntimeApiMethod = (typeof CLUES_RUNTIME_API_METHODS)[number];
/**
 * Build every S2 API handler over one installed runtime.
 * @param runtime - the dependency/connection/transport runtime.
 */
export declare function cluesRuntimeApiHandlers(runtime: ClueRuntime): Record<CluesRuntimeApiMethod, ClueApiHandler>;
/**
 * Register every S2 method on the clue service's API seam.
 * @param clues - the host clue service.
 * @param runtime - the installed runtime.
 * @returns a disposer removing exactly these registrations.
 */
export declare function registerCluesRuntimeApi(clues: CluesService, runtime: ClueRuntime): () => void;
