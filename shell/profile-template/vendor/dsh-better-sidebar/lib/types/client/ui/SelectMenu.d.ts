/** Shared single and multiple choice control with host placement and keyboard behavior. */
import { type ReactNode } from 'react';
export interface SelectOption {
    readonly value: string;
    readonly label: ReactNode;
    readonly disabled?: boolean;
    readonly icon?: ReactNode;
    readonly description?: ReactNode;
    readonly title?: string;
}
interface SelectCommonProps {
    readonly options: readonly SelectOption[];
    readonly ariaLabel: string;
    readonly disabled?: boolean;
    readonly className?: string;
    readonly title?: string;
    readonly placeholder?: ReactNode;
    /** 'sm' = 26px height for dense toolbars; 'md' (default) = 32px standard height. */
    readonly size?: 'sm' | 'md';
    /** Dropdown alignment against the trigger anchor (default 'start'). */
    readonly align?: 'start' | 'end';
}
export type SelectMenuProps = SelectCommonProps & ({
    readonly value: string;
    onChange(value: string): void;
    readonly values?: never;
    readonly onValuesChange?: never;
} | {
    readonly values: readonly string[];
    onValuesChange(values: string[]): void;
    readonly value?: never;
    readonly onChange?: never;
});
export declare function SelectMenu(props: SelectMenuProps): ReactNode;
export {};
