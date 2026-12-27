import type { ReactNode } from 'react';
/** Props of {@link WorkbenchSection}. */
export interface WorkbenchSectionProps {
    /** The full section title; rendered verbatim (never uppercased). */
    title: string;
    /** Optional leading glyph, rendered at the caller's size. */
    icon?: ReactNode;
    /** Optional trailing figure in the header (a count, a total, …). */
    count?: ReactNode;
    /**
     * Header actions. Rendered as a SIBLING of the disclosure button so a click
     * on one cannot toggle the section.
     */
    actions?: ReactNode;
    /** Controlled expanded state. */
    open: boolean;
    /** Requested next state; the owner decides whether it sticks. */
    onOpenChange: (open: boolean) => void;
    /** Section body. It remains mounted while collapsed. */
    children: ReactNode;
    className?: string;
    /**
     * The header band's own class. Callers that own header chrome (the Git
     * change groups' sticky, full-row hover) style it here instead of reaching
     * into the section root.
     */
    headerClassName?: string;
    bodyClassName?: string;
    /** Optional heading id for callers that resolve the section by id. */
    headingId?: string;
    /** 0 = the page's own section; 1 = a nested section (indented header). */
    level?: 0 | 1;
    /**
     * fill (default) lets an open section take the slack; compact caps it at 40%
     * of the stack so a second open section stays reachable.
     */
    size?: 'fill' | 'compact';
}
/** The VSCode-style collapsible section. */
export declare function WorkbenchSection(props: WorkbenchSectionProps): ReactNode;
