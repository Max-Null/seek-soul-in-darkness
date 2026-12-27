/**
 * Shared page SHAPES — the second half of the global kit.
 *
 * `kit.tsx` owns the atoms (a button, a badge, a state line). This module owns
 * the shapes every page kept rebuilding: a key-value fact, a list row, an empty
 * page, an error with its retry, a labelled field, a mutually-exclusive choice,
 * a status line and an action footer.
 *
 * Why it exists (measured before the rewrite): the clue surface alone carried
 * 31 copies of the fact row, 14 list-row shells, 10 empty states, 14 error+
 * retry blocks, 15 stacked fields, 6 choice groups, 11 status footers and 9
 * action bars — 968 lines of CSS in 10 near-identical families, already drifted
 * apart (four spellings of the retry row, three different "selected" pictures).
 * A page that needs one of these shapes now passes props instead of re-cutting
 * the picture.
 *
 * Rules these components keep, so callers do not have to think about them:
 * - ONE border language (1px solid), flat fills only, no shadow, no gradient;
 * - a default/resting state is NOT styled (a healthy row is quiet), so a page
 *   never repaints every row to say "fine";
 * - keyboard operation is native: a navigating title is a real `<button>`, a
 *   choice is a real `<input>`, a status action is a real button;
 * - a coarse pointer gets 44px targets;
 * - every number is tabular.
 *
 * Skin contract: every paint resolves to a `--dsw-*` / `--ds-*` token
 * (`tests/theme.spec.ts` scans `patterns.module.css`).
 */
import type { MouseEvent, ReactNode } from 'react';
/** `data-*` passthrough used by every component here (e2e stable locators). */
interface DataAttributes {
    readonly [key: `data-${string}`]: string | number | boolean | undefined;
}
/** Ink rung of one fact / status; absent means the neutral secondary ink. */
export type PatternTone = 'error' | 'warn' | 'success' | 'business';
/** One row of a {@link FactList}. */
export interface Fact {
    /** Stable React key and the row's data attribute. */
    readonly key: string;
    /** Localized label; omitted renders the value alone (a bare fact). */
    readonly label?: string;
    readonly value: ReactNode;
    /** Monospace + tabular figures: ids, paths, hashes, model names. */
    readonly mono?: boolean;
    readonly tone?: PatternTone;
}
/** Props of {@link FactRow}. */
export interface FactRowProps extends DataAttributes {
    readonly label?: ReactNode;
    readonly value: ReactNode;
    readonly mono?: boolean;
    readonly tone?: PatternTone;
    /** One trailing control that acts on this fact (clear, copy). */
    readonly action?: ReactNode;
    readonly className?: string;
}
/**
 * One key-value fact: the label in the quiet rung, the value in the primary one.
 *
 * Deliberately not a `<dl>`: these rows are rendered inside lists, headers and
 * definition tables whose markup the caller owns, and a nested definition list
 * would fight the surrounding semantics. The label/value pair is readable in
 * order either way.
 */
export declare function FactRow({ label, value, mono, tone, action, className, ...dataProps }: FactRowProps): ReactNode;
/** Props of {@link FactList}. */
export interface FactListProps {
    readonly facts: readonly Fact[];
    readonly className?: string;
    /** Accessible name of the group; the caller owns the localized string. */
    readonly label?: string;
}
/** A stack of {@link FactRow}s, skipping nothing and inventing nothing. */
export declare function FactList({ facts, className, label }: FactListProps): ReactNode;
/** Props of {@link ListRow}. */
export interface ListRowProps extends DataAttributes {
    /** Glyph or status dot at the leading edge. */
    readonly 'leading'?: ReactNode;
    readonly 'title': ReactNode;
    /**
     * `data-*` for the title element itself. The title owns the ellipsis, so a
     * caller's locator must land on the title, not on a wrapper inside it — a
     * nested span would inherit the truncation but not the measured style.
     */
    readonly 'titleData'?: DataAttributes;
    /**
     * Accessible name of the title button when the visible title alone would be
     * ambiguous ("Release clues" → "Manage pack: Release clues"). Ignored for a
     * plain title, which is text rather than a control.
     */
    readonly 'titleLabel'?: string;
    /** Secondary line under the title (a subtitle, not a second fact column). */
    readonly 'subtitle'?: ReactNode;
    /** Facts at the trailing edge, before the actions. */
    readonly 'meta'?: ReactNode;
    /** Row actions; hidden until the row is hovered or focused. */
    readonly 'actions'?: ReactNode;
    /**
     * `button` makes the title the row's single navigation target — the shape a
     * browse result uses. `plain` (default) leaves the title as text, for a row
     * whose whole surface is a click target of the caller's own control.
     */
    readonly 'titleAs'?: 'plain' | 'button';
    readonly 'onTitleClick'?: () => void;
    readonly 'selected'?: boolean;
    /** A row that exists but is not actionable yet (unresolved reference). */
    readonly 'dimmed'?: boolean;
    /** The row's own control is inert: the title button gets `disabled` and the shell `data-disabled`. */
    readonly 'disabled'?: boolean;
    /**
     * ARIA state of the row's control, for a collapsible section header that is
     * one real button. `aria-expanded` / `aria-controls` / `aria-label` land on
     * the title button; a plain-title row has no control of its own, so they land
     * on the shell for the caller's own control to reference.
     */
    readonly 'aria-expanded'?: boolean;
    readonly 'aria-controls'?: string;
    /** Accessible name, overriding the derived {@link ListRowProps.titleLabel}. */
    readonly 'aria-label'?: string;
    readonly 'onContextMenu'?: (event: MouseEvent<HTMLElement>) => void;
    /**
     * Roving-focus membership for {@link useListNavigation}: the title button
     * carries `data-list-primary` and is the list's one Tab stop when `true`,
     * and leaves the tab order when `false`. The hook's contract is exactly
     * "mark each title with data-list-primary", so the row honours it here
     * instead of making every caller reach into the button.
     */
    readonly 'primary'?: boolean;
    readonly 'className'?: string;
}
/**
 * The one list-row shell: leading glyph, title (optionally a real button),
 * subtitle, trailing facts, hover-revealed actions.
 *
 * Selected and dimmed are the only two visual states; everything else is the
 * untouched surface, because a list of 25 rows must not repaint itself.
 */
export declare function ListRow(props: ListRowProps): ReactNode;
/** The title text itself: truncation happens here, on whatever owns the row. */
/** Props of {@link EmptyState}. */
export interface EmptyStateProps extends DataAttributes {
    readonly icon?: ReactNode;
    readonly title: ReactNode;
    readonly description?: ReactNode;
    readonly actions?: ReactNode;
    /** `page` centres in a whole pane; `well` is the compact block inside a list. */
    readonly tone?: 'page' | 'well';
    readonly className?: string;
}
/** The one empty state: glyph, one-line title, optional description, actions. */
export declare function EmptyState({ icon, title, description, actions, tone, className, ...dataProps }: EmptyStateProps): ReactNode;
/** Props of {@link FallbackPane}. */
export interface FallbackPaneProps extends DataAttributes {
    readonly icon?: ReactNode;
    readonly title: ReactNode;
    readonly description?: ReactNode;
    /** The way out of the pane: a download pill, a retry, a settings link. */
    readonly actions?: ReactNode;
    /** The pane announces itself only when the caller asks (the orphaned tab asks). */
    readonly role?: string;
    readonly className?: string | undefined;
}
/**
 * The pane-filling "nothing to render here, here is the way out" shape: a
 * centred {@link EmptyState} that fills the tab or window body.
 *
 * The binary and media fallbacks cut this same recipe by hand before (a flex
 * column filling the pane, centred tertiary text, a download pill under it,
 * 24/16 padding), so the layout lives here and the sentence stays the caller's.
 */
export declare function FallbackPane({ icon, title, description, actions, role, className, ...dataProps }: FallbackPaneProps): ReactNode;
/** Props of {@link ErrorBlock}. */
export interface ErrorBlockProps extends DataAttributes {
    readonly message: ReactNode;
    /** A sanitized second line (a reason code, a dependency id) — never a secret. */
    readonly detail?: ReactNode;
    readonly retryLabel?: string;
    readonly onRetry?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * A retry already in flight: the button stays focusable but inert
     * (`aria-disabled`), so keyboard focus is not dropped to the document.
     */
    readonly busy?: boolean;
    readonly className?: string;
}
/**
 * Error + its retry, as ONE block.
 *
 * The retry belongs to the message: separated, a reader can miss which line it
 * belongs to, and the four hand-written spellings this replaces had already
 * drifted in exactly that way (two put the button above, two below).
 */
export declare function ErrorBlock({ message, detail, retryLabel, onRetry, busy, className, ...dataProps }: ErrorBlockProps): ReactNode;
/** Props of {@link Field}. */
export interface FieldProps extends DataAttributes {
    readonly label: ReactNode;
    readonly description?: ReactNode;
    readonly error?: ReactNode;
    readonly htmlFor?: string;
    /** `stacked` (default) puts the label above; `inline` puts it beside. */
    readonly layout?: 'stacked' | 'inline';
    readonly children: ReactNode;
    readonly className?: string;
}
/**
 * A labelled control with its description and its error.
 *
 * Replaces the 15 stacked label+control blocks that each re-declared the same
 * three typographic rungs. The label is a real `<label>` when `htmlFor` is
 * given, so clicking it focuses the control.
 */
export declare function Field({ label, description, error, htmlFor, layout, children, className, ...dataProps }: FieldProps): ReactNode;
/** One option of a {@link ChoiceCard} group. */
export interface ChoiceOption {
    readonly value: string;
    readonly title: ReactNode;
    readonly meta?: ReactNode;
    readonly icon?: ReactNode;
    readonly disabled?: boolean;
}
/** Props of {@link ChoiceCard}. */
export interface ChoiceCardProps {
    readonly type: 'radio' | 'checkbox';
    /** The form field name shared by the group. */
    readonly name: string;
    readonly options: readonly ChoiceOption[];
    /** Selected values; a radio group passes at most one. */
    readonly selected: readonly string[];
    readonly onChange: (value: string, checked: boolean) => void;
    readonly label?: string;
    /** Locks the whole group, the way a native `<fieldset disabled>` does. */
    readonly disabled?: boolean;
    readonly className?: string;
}
/**
 * Mutually-exclusive (or multiple) choices that need a title AND a line of
 * explanation — the shape a plain segmented control cannot carry.
 *
 * The native `<input>` stays in the DOM: form semantics, keyboard operation,
 * screen-reader announcements and `:checked` styling all come for free, and
 * only its picture is replaced by {@link ChoiceCard}'s own mark.
 */
export declare function ChoiceCard({ type, name, options, selected, onChange, label, disabled, className }: ChoiceCardProps): ReactNode;
/** Props of {@link StatusLine}. */
export interface StatusLineProps {
    readonly text: ReactNode;
    readonly tone?: PatternTone;
    readonly icon?: ReactNode;
    readonly meta?: ReactNode;
    readonly action?: ReactNode;
    /** `status` announces changes politely, `alert` interrupts for a failure; omit for a purely static footnote. */
    readonly role?: 'status' | 'alert';
    /** Drop the horizontal padding when the caller's container already has it. */
    readonly plain?: boolean;
    readonly className?: string;
}
/** The one footer/status line: text, optional meta, one trailing action. */
export declare function StatusLine({ text, tone, icon, meta, action, role, plain, className }: StatusLineProps): ReactNode;
/** Props of {@link ActionFooter}. */
export interface ActionFooterProps extends DataAttributes {
    /** Leading content: a count, a hint, the progress copy. */
    readonly start?: ReactNode;
    /** Trailing actions, in reading order. */
    readonly end?: ReactNode;
    /** Reach the edges of a gutter-padded window root so the hairline spans the window. */
    readonly bleed?: boolean;
    readonly className?: string;
}
/**
 * The stable action row at the bottom of a window or a section.
 *
 * Its separator is the page's ONE horizontal hairline at that edge, so callers
 * pass actions and never re-declare the border.
 */
export declare function ActionFooter({ start, end, bleed, className, ...dataProps }: ActionFooterProps): ReactNode;
/** Props of {@link Callout}. */
export interface CalloutProps extends DataAttributes {
    readonly label?: ReactNode;
    readonly tone?: 'neutral' | PatternTone;
    readonly className?: string;
    readonly children: ReactNode;
}
/**
 * A flat Linear callout block: uniform 1px hairline border with a subtle tone
 * tint on `bg-base`. Used for latest progress notes, uncertainties, and
 * action-required notices inside windows and panels.
 */
export declare function Callout({ label, tone, className, children, ...dataProps }: CalloutProps): ReactNode;
/** Props of {@link Disclosure}. */
export interface DisclosureProps extends DataAttributes {
    readonly summary: ReactNode;
    readonly meta?: ReactNode;
    readonly open?: boolean;
    readonly className?: string;
    readonly summaryClassName?: string;
    readonly bodyClassName?: string;
    readonly summaryAriaLabel?: string;
    readonly children?: ReactNode;
}
/**
 * Native `<details>` disclosure with a crisp chevron instead of the browser UA
 * triangle. Keyboard and touch behaviour remain native.
 */
export declare function Disclosure({ summary, meta, open, className, summaryClassName, bodyClassName, summaryAriaLabel, children, ...dataProps }: DisclosureProps): ReactNode;
export {};
