import type { TabComponentProps } from '../service.ts';
import type { SessionScope } from '../shell/api.ts';
import type { SidebarDiffRef } from '../shell/state.ts';
import type { CommitFileChange } from './commit-details.tsx';
import type { GraphDetailsSelection } from './git-graph-section.tsx';
/**
 * The session's traced-op count as of the last poll (undefined before the
 *  tab has ever pulled; 0 hides the badge pill).
 */
export declare function opCountOf(sessionId: string): number | undefined;
export declare function ChangesTab({ ctx, scope, tab, visible, onOpenFile, onOpenDiff }: TabComponentProps): import("react").JSX.Element;
/**
 * The `details` tab's body for ANY previewed commit. The graph page carries a
 * commit's full metadata for the rows it loaded, but a history row does not —
 * and the graph's selection can be stale while another commit is previewed.
 * So: use the graph entry only when it IS this commit, otherwise ask the host
 * for the same shape (`git.commit-info`). The file list and its counts ride in
 * from the pane's patch parse, which is what makes the card complete.
 */
export declare function CommitDetailsBody(props: {
    scope: SessionScope;
    commitRef: SidebarDiffRef | null;
    graph: GraphDetailsSelection | null;
    files: readonly CommitFileChange[];
    selectedPath: string;
    onOpenFile: (path: string) => void;
}): import("react").JSX.Element;
