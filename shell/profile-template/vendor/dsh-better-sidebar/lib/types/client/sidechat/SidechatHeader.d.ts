import type { Context } from '../../shared/context-types.ts';
/** Props the host's session-scoped composer-right seat delivers. */
interface ComposerActionProps {
    sessionId: string;
}
/**
 * Render the side-conversation controls beside the host composer's submit
 * action, as glyphs when the row has room and as one "more" menu when it does
 * not.
 *
 * A non-side Session renders nothing at all (the seat is shared with every
 * conversation in the app).
 * @param props - the host session id plus the plugin context.
 * @returns the controls, or null outside a side conversation.
 */
export declare function SidechatComposerMenu({ ctx, sessionId }: {
    ctx: Context;
} & ComposerActionProps): import("react").JSX.Element | null;
/**
 * Take the composer's left-hand control seat (after the permission mode) and
 * render the controls only for side conversations. `inject` waits for the conversation plugin's
 * declaration, so this stays inert on a host that renders no composer.
 * @param ctx - the client context.
 * @returns a disposer releasing the occupant.
 */
export declare function registerSidechatComposerMenu(ctx: Context): () => void;
export {};
