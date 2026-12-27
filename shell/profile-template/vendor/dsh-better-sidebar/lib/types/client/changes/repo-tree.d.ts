/**
 * Pure helpers for the Source Control Repositories tree: turn the host's flat
 * repository summaries into a parent/child tree and flatten the visible rows.
 * No React or DOM here, so the ordering and cycle handling are unit-testable.
 */
import type { GitRepository } from '../../shared/git-types.ts';
/** One repository node of the rendered tree. */
export interface RepositoryTreeNode {
    readonly repo: GitRepository;
    readonly depth: number;
    readonly children: readonly RepositoryTreeNode[];
}
/**
 * Compare checkout roots the way the Git lens does: slash direction and a
 *  Windows drive spelling's case fold, POSIX paths stay case-sensitive.
 */
export declare function repositoryTreeKey(root: string): string;
/**
 * Build the parent/child tree. Sibling order follows discovery order, and a
 * malformed parent link (self, unknown root, or a cycle) leaves the repository
 * as a top-level row instead of hiding it or recursing forever.
 */
export declare function buildRepositoryTree(repositories: readonly GitRepository[]): readonly RepositoryTreeNode[];
/**
 * Flatten the tree in display order, skipping children of collapsed nodes.
 * `isOpen` is consulted only for nodes that actually have children.
 */
export declare function visibleRepositoryRows(roots: readonly RepositoryTreeNode[], isOpen: (node: RepositoryTreeNode) => boolean): readonly RepositoryTreeNode[];
