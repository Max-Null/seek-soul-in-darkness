/**
 * The shared search field: a 32px host-styled input with a leading glyph and
 * optional trailing actions (clear, submit). Enter/Escape/IME semantics stay
 * with the caller — this component only owns the chrome.
 */
import { type InputHTMLAttributes, type ReactNode } from 'react';
/** Props of {@link SearchField}. */
export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'size'> {
    /** Leading glyph; the magnifier by default. */
    readonly icon?: ReactNode;
    /** Trailing controls (clear, submit) rendered INSIDE the field frame. */
    readonly trailing?: ReactNode;
    /** Optional built-in clear button shown when `value` is non-empty. */
    readonly onClear?: () => void;
    /** Accessible label for the built-in clear button. */
    readonly clearLabel?: string;
    readonly className?: string;
    readonly inputClassName?: string;
}
/** The one 32px search field used by the tab, the packs and the task windows. */
export declare const SearchField: import("react").ForwardRefExoticComponent<SearchFieldProps & import("react").RefAttributes<HTMLInputElement>>;
