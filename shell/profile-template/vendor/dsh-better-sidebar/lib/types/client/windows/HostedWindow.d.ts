/**
 * Carry locally owned React state into the existing persistent window host.
 * The portal keeps event/state ownership in the caller; the host supplies the
 * frame, drag/resize, maximize, Escape and close controls. No second overlay.
 */
import { type ReactNode } from 'react';
import type { BetterSidebarWindowsClientFace, WindowSizePreset } from './types.ts';
/** A controlled window for a task whose draft remains in its owner component. */
export declare function HostedWindow(props: {
    readonly windows: BetterSidebarWindowsClientFace;
    readonly id: string;
    readonly title: string;
    readonly open: boolean;
    readonly busy?: boolean;
    readonly size?: WindowSizePreset;
    readonly anchor?: HTMLElement | null;
    readonly children: ReactNode;
    onOpenChange(open: boolean): void;
}): ReactNode;
