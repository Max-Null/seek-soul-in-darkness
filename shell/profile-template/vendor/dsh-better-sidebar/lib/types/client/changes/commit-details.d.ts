import type { GitCommitInfo } from '../../shared/git-types.ts';
/**
 * The commit metadata the card renders: a graph entry is one of these, and a
 *  history row fetches the same shape from the host — one type, so the two
 *  sources cannot drift.
 */
export type CommitInfo = GitCommitInfo;
/**
 * One file the commit touched, in patch order (the diff pane's own parse, so
 *  the list and the patch can never disagree about what changed).
 */
export interface CommitFileChange {
    path: string;
    additions: number;
    deletions: number;
    /** The diff carried no line counts (a binary file). */
    binary: boolean;
    /** The commit removed the file (`/dev/null` on the new side). */
    deleted: boolean;
}
export interface CommitDetailsProps {
    /** The selected commit's metadata. */
    entry: CommitInfo;
    /**
     * The graph's remote ref names, so `origin/main`-style pills read muted;
     *  only the lens holds the branch inventory this set is derived from.
     */
    remotes?: ReadonlySet<string>;
    /**
     * The palette slot of the commit's lane, so the card's pills wear the same
     *  colour as the graph row the commit sits on.
     */
    slot?: number;
    /** The files the commit changed (absent while the patch is still loading). */
    files?: readonly CommitFileChange[];
    /**
     * Open one file at this revision: the pane's content tab answers "what is
     *  in it" for the commit, next to the patch.
     */
    onOpenFile?: (path: string) => void;
    /** The file the content tab currently shows, highlighted in the list. */
    selectedPath?: string;
}
/**
 * `git log %B` is the RAW body: its first line is the very subject the card
 * already shows as its title, so the markdown block renders only what follows
 * (the split GitHub's commit page makes). When the first line is not the
 * subject — a hand-written message whose `%s` was folded differently — the
 * whole body renders rather than silently dropping a line.
 */
export declare function messageBodyOf(entry: CommitInfo): string;
export declare function CommitDetails({ entry, remotes, slot, files, onOpenFile, selectedPath }: CommitDetailsProps): import("react").JSX.Element;
