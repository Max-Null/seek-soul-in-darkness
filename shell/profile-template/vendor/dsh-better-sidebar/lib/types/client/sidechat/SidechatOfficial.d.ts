/**
 * The OFFICIAL side-conversation backend: the host's own fork at the latest
 * completed turn, rendered in the host's Side chat tab.
 *
 * The official `@deepseek-ai/dsh-client-ui-sidechat` plugin is the product
 * backend now. Everything downstream of an entry point belongs to the host:
 * the child is a plain `origin: 'side'` fork, the host Chat composer drives
 * it, and the tab is the official plugin's tab (one tab per conversation,
 * listed in the host Session panel). This module only holds the seams the
 * plugin still owns: detection, the fork call, the draft seed, and the
 * `sidechat.conversation` cover that keeps the tab's conversation area in our
 * code so a loading/phase treatment cannot drift from the host's.
 *
 * The plugin's own subagent engine survives as the fallback for a deployment
 * that has not installed the official plugin yet (entry points offer to
 * install and enable it); it is not a user-selectable peer.
 */
import type { ReactNode } from 'react';
import type { ConversationViewsProps } from '@deepseek-ai/dsh-client-ui-conversation/client';
import type { Context } from '../../shared/context-types.ts';
/** The official side-conversation plugin's package id (its tab type id too). */
export declare const OFFICIAL_SIDECHAT_PLUGIN_ID = "@deepseek-ai/dsh-client-ui-sidechat";
/** The host resource address that opens one side conversation tab. */
export declare function officialSidechatAddress(childId: string): string;
/** One Remote result, structurally (the plugin never imports the Remote package). */
type RemoteResult<T> = {
    readonly ok: true;
    readonly value: T;
} | {
    readonly ok: false;
    readonly error: {
        readonly code?: string;
        readonly details?: {
            readonly sessionId?: string;
        };
    };
};
/** The `sidechat/fork` Remote method the official plugin mounts (alpha.4+). */
export type OfficialSidechatFork = (sessionId: string) => Promise<RemoteResult<{
    readonly sessionId: string;
}>>;
/** Bind or clear the official `sidechat/fork` Remote (called by the client entry). */
export declare function bindOfficialSidechatFork(fork: OfficialSidechatFork | undefined): void;
/**
 * The composed props of a `sidechat.conversation` occupant. Typed structurally
 * instead of importing the official plugin's slot declaration: the plugin must
 * build (and typecheck) without the official package installed, and the slot's
 * runtime kit is what matters here (a session selector hook + the factory seat).
 */
interface OfficialConversationProps {
    useSession: <T>(selector: (session: {
        openState: string;
    }) => T) => T;
    renderFactorySlot: (name: 'conversation.content', props: {
        variant: 'embedded';
        phase: 'settling' | 'active';
        hero: false;
        onWorkspaceSelected: () => Promise<void>;
    }, options: {
        slots: {
            views: typeof SidechatChatView;
        };
    }) => ReactNode;
}
/**
 * Whether the official side-conversation plugin currently holds the host's
 * `sidechat` kind. Only then is the official engine offerable: the engine IS
 * that plugin's fork flow and tab, so offering it without the plugin would
 * promise a tab nothing can draw.
 * @param ctx - the client context.
 * @returns true while the official plugin's tab type is in force.
 */
export declare function officialSidechatInstalled(ctx: Context): boolean;
/** Whether the plugin should use the official engine for a new side chat. */
export declare function sidechatUsesOfficialEngine(ctx: Context): boolean;
/**
 * Fork a side conversation with the host's own semantics and open it in the
 * official Side chat tab.
 *
 * Mirrors the official plugin's control exactly: fork at the latest completed
 * turn, tag the child `origin: 'side'` (kept out of the left sidebar), open it
 * beside the conversation that was on screen. A source without a completed turn
 * rejects — the caller surfaces that as a normal failure.
 * @param ctx - the client context.
 * @param sessionId - the conversation the side chat starts from.
 * @param draft - text to pre-fill into the child's composer.
 * @returns the child Session id.
 */
export declare function forkOfficialSidechat(ctx: Context, sessionId: string, draft?: string): Promise<string>;
export declare function openOfficialSidechat(ctx: Context, sessionId: string, draft?: string): Promise<string>;
/**
 * Resolve the conversation a new side chat forks from.
 *
 * Side conversations do not nest, and the Host refuses a side source. When an
 * entry point fires while a side conversation is the one on screen (the start
 * page card lives in that tab too), the source is therefore its parent — the
 * main conversation that lists it — not the side child.
 * @param ctx - the client context.
 * @param sessionId - the conversation the entry point saw on screen.
 * @returns the main conversation to fork from.
 */
export declare function sidechatSourceOf(ctx: Context, sessionId: string): string;
/**
 * Start a side conversation for a draft-bearing entry point (selection, clue,
 * rewrite, the hub's new button).
 *
 * There is ONE backend now: the official plugin's `sidechat.fork`. A
 * deployment without that plugin has no side conversations at all, and the
 * entry point's caller (the hub) offers the install action instead of falling
 * back to the retired subagent engine.
 * @param ctx - the client context.
 * @param sessionId - the conversation the entry point saw on screen.
 * @param text - the draft to pre-fill (empty opens an empty side chat).
 * @returns the forked child id.
 */
export declare function startSideConversation(ctx: Context, sessionId: string, text: string): Promise<string | undefined>;
/** The embedded Chat view for a side conversation: the host's own chat tab. */
declare function SidechatChatView({ renderSlot }: ConversationViewsProps): import("react").JSX.Element;
/**
 * The occupant of the official tab's `sidechat.conversation` slot: the host
 * Conversation content (Chat view + composer) with the child's Session scope.
 * A side conversation always carries inherited history, so the blank-Session
 * hero never shows.
 */
export declare function OfficialSidechatConversation({ useSession, renderFactorySlot }: OfficialConversationProps): import("react").JSX.Element;
/**
 * Cover the official tab's conversation area for this activation.
 *
 * Registered UNCONDITIONALLY (the slot only exists while the official plugin is
 * installed, and `inject` simply never fires otherwise): the official tab is
 * only ever opened by the official engine or by the host's own `/side`, and in
 * both cases the host Conversation is the intended content. Owning the slot at
 * a negative priority is what keeps the replacement in OUR code, so the
 * plugin's own loading/phase treatment can evolve without forking the official
 * tab chrome.
 * @param ctx - the client context.
 * @returns a disposer releasing the occupant.
 */
export declare function registerOfficialSidechatCover(ctx: Context): () => void;
export {};
