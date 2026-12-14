/**
 * The shared single-source switcher: a full-width segmented track when the
 * surface is wide enough, and the same values as a select on narrow surfaces
 * (the Linear/VSCode rule: never a row of clipped buttons).
 *
 * Both forms render from ONE item list; CSS container queries pick the visible
 * one, so no measurement observer is involved. The hidden form is
 * `display: none` and therefore out of the tab order.
 */
import { type ReactNode } from 'react';
/** One selectable source: its stable id, the localized label and its glyph. */
export interface SourceSwitcherItem {
    readonly value: string;
    readonly label: string;
    readonly icon?: ReactNode;
    readonly disabled?: boolean;
    /** Full hover text when the segment label can clip. */
    readonly title?: string;
}
/** Props of {@link SourceSwitcher}. */
export interface SourceSwitcherProps {
    readonly items: readonly SourceSwitcherItem[];
    readonly value: string;
    onChange(value: string): void;
    readonly ariaLabel: string;
    readonly className?: string;
}
/** The one full-width source selector. */
export declare function SourceSwitcher({ items, value, onChange, ariaLabel, className }: SourceSwitcherProps): ReactNode;
