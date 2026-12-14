/** Shared loading feedback. CSS motion stops with hidden pages and reduced motion. */
import type { AriaRole, ReactNode } from 'react';
export interface LoadingIndicatorProps {
    label?: ReactNode;
    inline?: boolean;
    /** Fill the available content area instead of occupying a status line. */
    centered?: boolean;
    size?: number;
    className?: string;
    role?: AriaRole;
}
export declare function LoadingIndicator({ label, inline, centered, size, className, role }: LoadingIndicatorProps): ReactNode;
