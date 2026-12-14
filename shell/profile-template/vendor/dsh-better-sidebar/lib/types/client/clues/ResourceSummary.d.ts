/**
 * Shared display metadata of one clue resource (S9).
 *
 * The header follows the host's own detail surfaces (the file preview's single
 * quiet row), not a badge-heavy card:
 *
 *   line 1  number · author · change counts     (due/path/size for other sources)
 *   line 2  CI verdict · review · mergeability · branches
 *   line 3  a collapsed check disclosure        (only when a detail read asks)
 *
 * Colour budget: ink carries the text, and a semantic colour appears only on a
 * 12px verdict glyph. Nothing is filled, so a header never becomes a stack of
 * capsules and the identity line stays the loudest thing on screen. The one
 * exception is a destructive fact (CI failing, changes requested, conflicts):
 * its word turns the error ink, because that is the fact a reader must not
 * miss. A healthy request stays monochrome — "everything is fine" does not
 * deserve colour.
 *
 * Animation budget: only a CI rollup that is genuinely still running spins.
 * A statically open pull request or an active task is NOT in flight, so it gets
 * a still dot instead of the host's spinner (which would otherwise animate in
 * every row of a list).
 *
 * `ResourceSummary` is the detail header (full snapshot plus an action seat);
 * `ResourceInlineMeta` is the one-line list variant. Both read the SAME
 * projections and the SAME `ChecksVerdict`, so a row and the header it opens
 * cannot disagree.
 *
 * The vocabulary comes from the public clue contract (the host half and the
 * browser bundle share it); this module only renders it.
 */
import { type ReactNode } from 'react';
import type { ClueCheckState, CluePerson, ClueResourceBranches, ClueResourceCheck, ClueResourceCounts, ClueResourceInfo, ClueResourceState, ClueResourceTime } from '../../clues/types.ts';
export type { ClueCheckState, CluePerson, ClueResourceBranches, ClueResourceCheck, ClueResourceCounts, ClueResourceInfo, ClueResourceState, ClueResourceTime, };
/** The visible label of one person; id/handle fallback keeps a sparse snapshot useful. */
export declare function personLabel(person: CluePerson | undefined): string | undefined;
/** Provider identity with a visible initial even when the avatar cannot load. */
export declare function ResourcePerson({ person, linked }: {
    person: CluePerson;
    linked?: boolean;
}): ReactNode;
/** Localized lifecycle label of one normalized state. */
export declare function stateLabel(state: ClueResourceState): string;
/** One localized instant; all-day values keep the provider's date-only meaning. */
export declare function formatResourceTime(value: string, allDay?: boolean): string;
/** Bytes as a short human-readable value (never a fake precision). */
export declare function formatSize(bytes: number): string;
/**
 * The one identity of a resource: `#42`, or the repository alone when the
 * provider exposed no number.
 *
 * The owner/repository prefix is deliberately absent. The source scope bar
 * above the list already names the repository, and repeating it spent the
 * widest part of every row on the same words.
 */
export declare function numberLabel(info: ClueResourceInfo): string | undefined;
/**
 * `head → base` only when the provider exposed a head branch.
 *
 * Repository qualifiers are dropped: a fork's owner is noise in a one-line
 * header, and the base repository is the one the scope bar already shows.
 */
export declare function branchesLabel(branches: ClueResourceBranches | undefined): string | undefined;
/** Merge metadata snapshots; later sources win field-by-field (nested counts/branches merge). */
export declare function mergeResourceInfo(...sources: ReadonlyArray<ClueResourceInfo | undefined>): ClueResourceInfo | undefined;
/** Props of {@link ResourceSummary}. */
interface ResourceSummaryProps {
    /** The source-owned snapshot; absent/empty renders nothing but the action seat. */
    readonly info?: ClueResourceInfo;
    /**
     * The one action seat of the header, rendered inline at the end of the
     * metadata block. A detail window puts Refresh and the original-source link
     * here instead of opening a toolbar band of its own.
     */
    readonly actions?: ReactNode;
    readonly className?: string;
    readonly github?: boolean;
    readonly title?: string;
    readonly separateChecks?: boolean;
}
/**
 * The detail header: at most two quiet lines plus the action seat.
 *
 * Line one carries identity (state when it is informative, number, author,
 * change counts, and for non-forge sources the due date, path or size); line
 * two carries the facts a reader acts on. A window title or a body heading
 * already states the subject, so neither line repeats it.
 */
export declare function ResourceSummary({ info, actions, className, github, title, separateChecks }: ResourceSummaryProps): ReactNode;
/** One read-only PR overview. The rollup always outranks a bounded sample of runs. */
export declare function PullRequestStatus({ info, sourceUrl, onDiscussion }: {
    info: ClueResourceInfo;
    sourceUrl?: string;
    onDiscussion?: () => void;
}): ReactNode;
/** Props of {@link ResourceInlineMeta}. */
interface ResourceInlineMetaProps {
    readonly info?: ClueResourceInfo;
    readonly className?: string;
}
/**
 * The compact row-list variant: state (when informative) / number / author / due / CI.
 *
 * The parent supplies the search-hit copy around it; this row never grows a
 * second line and never repeats the repository the scope bar already names.
 * Branches stay out: they are the widest field and the header shows them.
 */
export declare function ResourceInlineMeta({ info, className }: ResourceInlineMetaProps): ReactNode;
