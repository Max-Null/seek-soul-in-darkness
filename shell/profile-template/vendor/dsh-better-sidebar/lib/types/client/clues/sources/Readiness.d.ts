import type { ClueSourceDescriptor, ClueSourceDisplayDescriptor } from '../../../clues/types.ts';
import type { BetterSidebarWindowsClientFace } from '../../windows/types.ts';
import type { ClueRuntimeApi } from '../runtime-api.ts';
export declare function SourceReadiness(props: {
    source: ClueSourceDescriptor;
    display?: ClueSourceDisplayDescriptor;
    windows: BetterSidebarWindowsClientFace;
    visible: boolean;
    onReady: () => void;
    runtime?: ClueRuntimeApi;
}): import("react").JSX.Element | null;
