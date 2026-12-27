import type { ClueSourceDescriptor, ClueSourceDisplayDescriptor } from '../../../clues/types.ts';
import type { ClueWindowSurface } from '../../shell/prefs.ts';
import type { BetterSidebarWindowsClientFace, WindowHandle } from '../../windows/types.ts';
import type { ClueRuntimeApi } from '../runtime-api.ts';
export declare function openClueSourceConfigWindow(options: {
    windows: BetterSidebarWindowsClientFace;
    source: ClueSourceDescriptor;
    display?: ClueSourceDisplayDescriptor;
    runtime?: ClueRuntimeApi;
    initialAction?: 'install';
    surface?: ClueWindowSurface;
    onClose?: () => void;
}): WindowHandle;
