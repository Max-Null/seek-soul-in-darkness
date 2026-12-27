/** The three-step clue guide in the host's accessible modal layer. */
import type { ReactNode } from 'react';
export interface ClueHelpOverlayProps {
    onClose: () => void;
}
/** Preserve the existing first-visit acknowledgment across the modal change. */
export declare const CLUE_HELP_SEEN_KEY = "dsh-better-sidebar:clues-help-seen-v2";
export declare function clueHelpSeen(): boolean;
export declare function markClueHelpSeen(): void;
export declare function forgetClueHelpSeen(): void;
export declare function ClueHelpOverlay({ onClose }: ClueHelpOverlayProps): ReactNode;
