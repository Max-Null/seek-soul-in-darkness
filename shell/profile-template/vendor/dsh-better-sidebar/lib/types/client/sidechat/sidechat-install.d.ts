/**
 * Installing and enabling the official side-conversation plugin.
 *
 * The plugin's side chat is the official plugin's surface, so a deployment
 * without it has no side conversations at all. Rather than carrying a second
 * backend (the retired subagent engine), the hub offers one action: install
 * the official bundle with `enabled: true`, or just enable it when it is
 * already installed. Both go through the Host's plugin manager Remote — the
 * same API the Plugins page calls.
 *
 * Outcomes stay honest about what the user must do next: a fresh bundle's
 * client entry is only served after the page reloads, and a profile change the
 * Host marks `restart-required` needs an application restart.
 */
import type { Context } from '../../shared/context-types.ts';
/**
 * The official plugin release that matches this plugin's DSH baseline.
 *
 * DSH's alpha line publishes every client package at the HOST version, so the
 * official side-chat plugin version is the peer baseline (kept in step with
 * `engines.dsh` by tests/sidechat-install.spec.ts). The registry's `latest`
 * tag on this line is older than the Host, and a dist-tag spec is not
 * guaranteed to resolve through every mirror, so the exact version goes
 * first and the tags are only fallbacks.
 */
export declare const OFFICIAL_SIDECHAT_VERSION = "0.3.0-rc.1";
/** The outcome the hub renders. */
export type OfficialSidechatEnsure = 
/** Installed and enabled: the hub can offer side conversations now. */
{
    readonly kind: 'ready';
}
/** Installed/enabled in the profile: a page reload loads the client entry. */
 | {
    readonly kind: 'reload-required';
}
/** Changed in the profile: only an application restart activates it. */
 | {
    readonly kind: 'restart-required';
}
/** Nothing changed; the message names the step that failed. */
 | {
    readonly kind: 'failed';
    readonly message: string;
};
/**
 * Install or enable the official side-conversation plugin.
 *
 * An installed-but-disabled bundle is only re-enabled (its files are already
 * in the profile); a missing one is installed with enablement in the same
 * operation, exactly like the Plugins page's "install and enable" path.
 * @param ctx - the client context.
 * @returns what the caller should tell the user, and whether a reload is due.
 */
export declare function ensureOfficialSidechat(ctx: Context): Promise<OfficialSidechatEnsure>;
