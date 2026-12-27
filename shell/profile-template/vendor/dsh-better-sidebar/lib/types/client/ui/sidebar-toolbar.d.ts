/** One 32px borderless row: workspace / title on the left, tools on the right. */
import type { ReactNode } from 'react';
/** Props of {@link SidebarToolbar}. */
export interface SidebarToolbarProps {
    readonly start?: ReactNode;
    readonly end?: ReactNode;
    readonly className?: string;
}
/** The single top row of a sidebar surface. */
export declare function SidebarToolbar({ start, end, className }: SidebarToolbarProps): ReactNode;
