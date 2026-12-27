import type { SessionPhase } from './api.ts';
/**
 * 跟踪一个会话的 blank 相位。
 *
 * 自调度（setTimeout）而不是 setInterval：上一次请求落地后才排下一次；页面隐藏时**不挂任何定时器**，
 * 回到可见（或窗口重新获得焦点）立刻补一次并把间隔重置回 {@link POLL_MS}。
 * @param sessionId - 当前会话（undefined 时不读取，返回 undefined）。
 * @returns 相位；尚未读到时为 undefined（调用方应视为非 blank，先不渲染备用入口）。
 */
export declare function useSessionPhase(sessionId: string | undefined): SessionPhase | undefined;
