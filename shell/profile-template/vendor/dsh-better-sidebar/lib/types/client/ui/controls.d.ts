import { type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
type DataAttributes = {
    readonly [key: `data-${string}`]: string | number | boolean | undefined;
};
type BaseInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & DataAttributes;
/** Props of {@link TextInput}. */
export type TextInputProps = BaseInputProps & {
    size?: 'sm' | 'md';
    /** Mark the input with `data-window-no-drag=""` so floating-window drags skip it. */
    noDrag?: boolean;
};
export declare const TextInput: import("react").ForwardRefExoticComponent<Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & DataAttributes & {
    size?: "sm" | "md";
    /** Mark the input with `data-window-no-drag=""` so floating-window drags skip it. */
    noDrag?: boolean;
} & import("react").RefAttributes<HTMLInputElement>>;
export declare const NumberInput: import("react").ForwardRefExoticComponent<Omit<TextInputProps, "type"> & import("react").RefAttributes<HTMLInputElement>>;
/** Props of {@link TextArea}. */
export type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & DataAttributes & {
    /** Mark the textarea with `data-window-no-drag=""` so floating-window drags skip it. */
    noDrag?: boolean;
};
export declare const TextArea: import("react").ForwardRefExoticComponent<TextareaHTMLAttributes<HTMLTextAreaElement> & DataAttributes & {
    /** Mark the textarea with `data-window-no-drag=""` so floating-window drags skip it. */
    noDrag?: boolean;
} & import("react").RefAttributes<HTMLTextAreaElement>>;
/** Keep the native input for forms, labels and keyboard operation. */
export declare const Checkbox: import("react").ForwardRefExoticComponent<Omit<InputHTMLAttributes<HTMLInputElement> & DataAttributes, "type"> & import("react").RefAttributes<HTMLInputElement>>;
export declare const ToggleSwitch: import("react").ForwardRefExoticComponent<Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> & DataAttributes & {
    checked: boolean;
    onChange(checked: boolean): void;
} & import("react").RefAttributes<HTMLButtonElement>>;
export interface TabOption {
    readonly [key: `data-${string}`]: string | number | boolean | undefined;
    readonly value: string;
    readonly label: ReactNode;
    readonly disabled?: boolean;
    readonly id?: string;
    readonly controls?: string;
    /** Hover text for a label the strip may clip (segmented tracks). */
    readonly title?: string;
}
/** Props of {@link Tabs}. */
export interface TabsProps {
    readonly value: string;
    readonly options: readonly TabOption[];
    onChange(value: string): void;
    readonly ariaLabel: string;
    readonly className?: string;
    /** 'plain' is the hairline strip; 'segmented' is the full-width host track; 'underline' is the lens underline bar. */
    readonly variant?: 'plain' | 'segmented' | 'underline';
}
/** Automatic activation, roving focus and one Tab stop per tablist. */
export declare function Tabs({ value, options, onChange, ariaLabel, className, variant }: TabsProps): ReactNode;
export declare function SettingRow({ label, description, htmlFor, children, className, ...props }: HTMLAttributes<HTMLDivElement> & {
    label: ReactNode;
    description?: ReactNode;
    htmlFor?: string;
    children: ReactNode;
}): ReactNode;
export {};
