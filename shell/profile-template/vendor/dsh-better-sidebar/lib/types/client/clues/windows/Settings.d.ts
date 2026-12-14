import type { SidebarStore } from '../../shell/state.ts';
import type { NativeGuideCatalog } from '../../native/guide-catalog.ts';
import type { HostTabCatalog } from '../../native/host-tabs.ts';
import type { BetterSidebarService } from '../../service.ts';
import type { BetterSidebarWindowsClientFace, WindowHandle } from '../../windows/types.ts';
import { type ClueSettingsGroup } from '../settings/navigation.ts';
/** Options of {@link openClueSettingsWindow}. */
interface OpenClueSettingsWindowOptions {
    readonly windows: BetterSidebarWindowsClientFace;
    readonly store: SidebarStore;
    readonly service: BetterSidebarService;
    readonly group?: ClueSettingsGroup;
    readonly guideCatalog?: NativeGuideCatalog;
    /** Read-only host tab types for the 侧边栏内容 grid (#874). */
    readonly hostTabs?: HostTabCatalog;
}
/**
 * Open (or focus) the clue settings window on one group.
 * @param options - window host, the shared store/service and the landing group.
 */
export declare function openClueSettingsWindow(options: OpenClueSettingsWindowOptions): WindowHandle;
export {};
