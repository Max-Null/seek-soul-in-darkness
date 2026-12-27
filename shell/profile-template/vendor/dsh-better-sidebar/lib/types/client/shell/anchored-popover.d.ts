import type { ReactNode } from 'react';
export interface AnchoredPopoverProps {
    /** The anchor element (null = closed). */
    anchor: HTMLElement | null;
    /** Dismiss (outside click / Escape / anchor off-screen). */
    onClose: () => void;
    /** Allow dragging the card (default false = pinned to the anchor). */
    draggable?: boolean;
    /** Card width in px before viewport clamping (default 264). */
    width?: number;
    children: ReactNode;
}
/**
 * Render a viewport-anchored popover. The caller owns WHAT is shown inside;
 * this component owns geometry, dragging and dismissal. Changing the anchor
 * re-measures and resets any drag offset.
 */
export declare function AnchoredPopover(props: AnchoredPopoverProps): ReactNode;
