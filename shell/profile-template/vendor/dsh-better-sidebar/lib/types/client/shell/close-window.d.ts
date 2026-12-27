import type { Context } from '../../shared/context-types.ts';
/** 本控件在 `conversation.session.header.utilities` 里的 entry id。 */
export declare const CLOSE_WINDOW_ENTRY_ID = "dsh-better-sidebar:close-window";
/** 控件的 testid；非 macOS 桌面（Web / Windows / Linux）下不存在（控件不渲染）。 */
export declare const CLOSE_WINDOW_ATTR = "data-dsh-close-window";
/**
 * 当前页面是否跑在 macOS 桌面窗口里。
 *
 * 判据是 Electron preload 在页面加载前写到 `<html>` 上的 `data-platform`
 * （darwin | win32 | linux，见宿主 `lib/types/preload-platform.js` 的
 * `markDocumentPlatform()`）。只有 `darwin` 为真：Windows / Linux 桌面壳有原生
 * 标题栏关闭按钮，Web 部署没有这个戳、也没有 keyboard 桥；welcome 窗口虽然也是
 * Electron，但它的 preload 不打这个戳，而且本插件本来也不在 welcome 窗口里运行。
 */
export declare function macosDesktopWindowOpen(): boolean;
/** slot inject 交给控件的东西：一个在活上下文上解析的关窗动作。 */
export interface CloseWindowProps {
    closeWindow: () => Promise<void>;
}
/**
 * 会话头里的关窗按钮。
 *
 * 点击后先禁用（关窗是异步的：IPC 往返 + 主进程判断），失败时恢复并只打一条
 * 控制台错误——这个通道的失败几乎只发生在「窗口没有焦点」，而用户点按钮这件事
 * 本身就把焦点给了窗口，所以不值得为它再造一套浮层提示。
 */
export declare function CloseWindowButton(props: CloseWindowProps): import("react").JSX.Element | null;
/**
 * 注册关窗按钮；返回 disposer。
 *
 * `slots.inject` 而不是直接 register：这个 list 的声明由宿主 ui-conversation
 * 的父 entry 建立，本插件激活时可能还没上 ledger；声明塌掉再重建时回调会重跑。
 * `order: 30` 落在同一 list 的末尾：工作台开关是 10、dsh-context 的诊断入口是 20，
 * 关窗取最后一席——这一排紧挨着宿主右侧栏自己的折叠按钮（corner 单占席位），
 * 「关窗」作为最后动作放在最靠里侧是宿主右栏控件簇的习惯排法。
 */
export declare function registerCloseWindow(ctx: Context): () => void;
