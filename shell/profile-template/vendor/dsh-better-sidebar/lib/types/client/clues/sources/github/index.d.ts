import type { BetterSidebarCluesClientFace } from '../../registry.ts';
/**
 * Register the GitHub source presentation and the title+body editor.
 * @param face - `ctx.betterSidebar.clues`.
 * @returns a disposer removing exactly these registrations (idempotent).
 */
export declare function registerGithubSourceClient(face: BetterSidebarCluesClientFace): () => void;
