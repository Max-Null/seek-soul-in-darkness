/**
 * Flat collection artwork shared by dense rows and the native guide.
 * No fixed palette or SVG ids: every layer rides a skin-owned alias via CSS.
 * It scales from dense 14–16px rows to the native guide's 22–26px seat.
 */
import type { ReactNode } from 'react';
/** A collection of references: a warm back sheet, blue front and surface marks. */
export declare function CluePackArtwork({ size, className }: {
    readonly size?: number;
    readonly className?: string;
}): ReactNode;
