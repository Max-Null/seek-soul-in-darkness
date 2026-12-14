import type { PendingReference } from './conversation-draft.ts';
/** The source line span a selection maps to (1-based, inclusive). */
export interface SelectionLines {
    start: number;
    end: number;
}
/**
 * The fence info line: `rel[:start[-end]]` — lines are omitted entirely
 * when unknown (the preview reverse-search missed).
 */
export declare function headerOf(path: string, cwd: string | undefined, lines?: SelectionLines): string;
/**
 * The chip label's identity: `file Lstart[-end]` — the file's basename plus
 * the line span, mirroring the header's line variants (a single line keeps
 * just `Lstart`; unknown lines drop the `L` part). Deliberately NO sequence
 * number: file+lines IS the identity, so deleting a chip from the draft can
 * never leave a numbering gap — the next quote simply names itself again.
 */
export declare function whereOf(path: string, lines?: SelectionLines): string;
/**
 * The composer payload keeps a compact chip label and complete model text.
 * No file appearance is attached: a fenced selection is not an openable path.
 */
export declare function buildSelectionInsert(path: string, cwd: string | undefined, lines: SelectionLines | undefined, selected: string): PendingReference;
/**
 * Reverse-map a rendered-DOM selection back to source line numbers. The
 * preview selection is plain text (block boundaries come out as `\n`), so
 * this is a best-effort substring search: a single trailing newline is
 * stripped first (DOM block selections tend to carry one), and only an
 * EXACTLY-ONE occurrence yields lines — an ambiguous or missing match
 * returns null (the header then carries the path without line numbers).
 */
export declare function linesOfSelection(source: string, selected: string): SelectionLines | null;
