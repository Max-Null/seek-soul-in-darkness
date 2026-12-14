/**
 * The plugin's GLOBAL UI atoms — the one place the files page, the changes
 * page, the tasks page and every future page take their row chrome, badges,
 * state lines and confirmations from.
 *
 * Why they exist: the repo carried 14 duplicated empty/error/hint classes
 * across four stylesheets (two of them byte-identical), two copies of the
 * Cancel/Confirm modal, five icon-button recipes (including a class-NAME
 * collision: `.iconButton` was a 28px circle in one sheet and a 24px square
 * in another) and five chip/toggle recipes. These components own those
 * pictures ONCE, cut to the plugin's native scale (see
 * `docs/plans/2026-09-27-files-changes-uiux.md` §1): 12px body, 11px meta,
 * 28px controls/rows, 2/3/4/8px radii, one accent.
 *
 * Skin contract: every paint comes from `kit.module.css` and resolves to a
 * `--dsw-*` / `--ds-*` token (`tests/theme.spec.ts` scans the sheet).
 */
import { type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
type DataAttributes = {
    readonly [key: `data-${string}`]: string | number | boolean | undefined;
};
/** Props of {@link IconButton}. */
export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'size'> & DataAttributes & {
    icon: ReactNode;
    /** Accessible name; also the default hover title. */
    label: string;
    title?: string;
    onClick(event: MouseEvent<HTMLButtonElement>): void;
    size?: 'xs' | 'sm' | 'md';
    active?: boolean;
    disabled?: boolean;
    danger?: boolean;
    className?: string | undefined;
};
/**
 * A 32px (`md`), 26px (`sm`), or 20px (`xs`) square glyph button — the ONE
 * icon button of the plugin. Callers that need a pressed state pass `active`;
 * the danger tone only recolors the glyph/hover, never the geometry.
 */
export declare const IconButton: import("react").ForwardRefExoticComponent<Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "size"> & DataAttributes & {
    icon: ReactNode;
    /** Accessible name; also the default hover title. */
    label: string;
    title?: string;
    onClick(event: MouseEvent<HTMLButtonElement>): void;
    size?: "xs" | "sm" | "md";
    active?: boolean;
    disabled?: boolean;
    danger?: boolean;
    className?: string | undefined;
} & import("react").RefAttributes<HTMLButtonElement>>;
/** Props of {@link ActionButton}. */
export type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & DataAttributes & {
    variant?: 'outline' | 'primary' | 'ghost' | 'link';
    busy?: boolean;
    size?: 'xs' | 'sm' | 'md';
    danger?: boolean;
};
/** A shared text action. Busy actions keep their label and width while waiting. */
export declare const ActionButton: import("react").ForwardRefExoticComponent<ButtonHTMLAttributes<HTMLButtonElement> & DataAttributes & {
    variant?: "outline" | "primary" | "ghost" | "link";
    busy?: boolean;
    size?: "xs" | "sm" | "md";
    danger?: boolean;
} & import("react").RefAttributes<HTMLButtonElement>>;
/**
 * A small toggle chip (filters, list switches). `count` renders as a trailing
 * figure in the meta rung; the chip's rest / hover / selected states are three
 * different pictures (a bare fill swap reads as hover).
 */
export declare function Chip(props: {
    children: ReactNode;
    active?: boolean;
    count?: number;
    title?: string;
    disabled?: boolean;
    onClick(): void;
    className?: string | undefined;
}): ReactNode;
/**
 * Props of {@link FileAttachmentChip}.
 */
export interface FileAttachmentChipProps {
    /** File name shown as the chip's title. */
    readonly name: string;
    /** Human-readable size ("312 KB"); omitted when the host cannot know it. */
    readonly size?: string;
    /** Path that picks the host's file-type glyph; defaults to `name`. */
    readonly path?: string;
    /** Native tooltip, typically the attachment's full path. */
    readonly title?: string;
    /** The message still names the attachment but it can no longer be resolved. */
    readonly unavailable?: boolean;
    readonly className?: string | undefined;
}
/**
 * The ONE static file attachment: the host's file-type glyph, the name and the
 * size on the same 22px band as {@link Chip}. It is a picture, not a control —
 * there is no button, no hover, no focus — because an attachment inside a
 * message is data the reader reads, unlike the filter chips that act.
 */
export declare function FileAttachmentChip(props: FileAttachmentChipProps): ReactNode;
/**
 * The ONE download affix: a real anchor carrying `download`, so the file goes
 * to disk instead of opening a tab. `button` is the bordered pill a fallback
 * pane offers as its way out; `inline` is the underlined escape hatch a notice
 * bar puts beside its sentence. Four surfaces cut this recipe by hand before
 * (binary download, media fallback, PDF toolbar, large-file notice).
 */
export declare function DownloadLink(props: {
    href: string;
    children: ReactNode;
    variant?: 'button' | 'inline';
    className?: string | undefined;
}): ReactNode;
/**
 * A 28px section band: a label (with an optional count) that may carry ONE
 * trailing action. The hairline under it is the page's only section divider.
 */
export declare function SectionHeader(props: {
    label: ReactNode;
    count?: number;
    action?: ReactNode;
    className?: string | undefined;
    children?: ReactNode;
}): ReactNode;
/**
 * The plugin's state lines: empty / loading / error / warn / hint.
 * `tone` picks the geometry (`page` = centered 16px block, `well` = the
 * compact 4/12/8 line inside a list, `inline` = 10px micro copy).
 */
export declare function Notice(props: {
    kind: 'empty' | 'loading' | 'error' | 'warn' | 'hint';
    tone?: 'page' | 'well' | 'inline';
    role?: string;
    className?: string | undefined;
    children: ReactNode;
}): ReactNode;
/** Props of {@link Dialog}. */
export interface DialogProps {
    readonly open: boolean;
    readonly title: string;
    readonly description?: string;
    readonly closeLabel: string;
    readonly busy?: boolean;
    readonly size?: 'sm' | 'md' | 'lg';
    readonly tone?: 'warning';
    readonly header?: ReactNode;
    readonly footer?: ReactNode;
    readonly className?: string | undefined;
    readonly contentClassName?: string | undefined;
    readonly onClose: () => void;
    readonly children?: ReactNode;
}
/**
 * The ONE flat Linear modal shell of Better Sidebar: shares the exact token
 * chrome, 1px hairline border, gutter spacing and footer separator of
 * {@link ConfirmDialog}, without requiring raw host `Modal` + ad-hoc styles.
 */
export declare function Dialog({ open, title, description, closeLabel, busy, size, tone, header, footer, className, contentClassName, onClose, children, }: DialogProps): ReactNode;
/**
 * The ONE confirmation dialog: a quiet single-question body and a
 * Cancel/Confirm footer, with `busy` locking both actions while the action
 * runs. Destructive callers pass `danger` so the primary button reads as one.
 */
export declare function ConfirmDialog(props: {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel: string;
    danger?: boolean;
    busy?: boolean;
    onConfirm(): void;
    onClose(): void;
}): ReactNode;
/**
 * The status vocabulary shared by git rows, session-op rows, diff kinds, and
 * semantic badges (`business` / `success` / `warn` / `error`).
 * `neutral` is the fallback for a kind the caller has no tone for.
 */
export type StatusTone = 'modified' | 'added' | 'deleted' | 'untracked' | 'renamed' | 'conflict' | 'read' | 'write' | 'edit' | 'neutral' | 'business' | 'success' | 'warn' | 'error';
/** A compact status badge: a git letter, an op kind, a diff tag, or a soft semantic status pill. */
export declare function StatusBadge(props: {
    tone: StatusTone;
    /** `plain` (default) is bare colored text; `soft` adds a quiet tinted badge fill. */
    surface?: 'plain' | 'soft';
    leading?: ReactNode;
    title?: string;
    className?: string | undefined;
    children: ReactNode;
}): ReactNode;
export {};
