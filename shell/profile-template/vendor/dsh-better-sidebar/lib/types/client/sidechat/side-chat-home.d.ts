import type { Context } from '../../shared/context-types.ts';
/** Props the plugin's tab component receives for this page. */
export interface SideChatHomeProps {
    ctx: Context;
    sessionId: string;
}
/**
 * Render the hub for one conversation's side conversations.
 * @param props - the client context and the conversation the page is bound to.
 * @returns the page body.
 */
export declare function SideChatHome({ ctx, sessionId }: SideChatHomeProps): import("react").JSX.Element;
