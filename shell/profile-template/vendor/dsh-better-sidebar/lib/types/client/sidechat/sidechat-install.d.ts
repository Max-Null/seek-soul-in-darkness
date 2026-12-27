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
/** The outcome the hub renders. */
export type OfficialSidechatEnsure = {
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
/** How the installed official side-chat bundle compares with the running Host release. */
export type OfficialSidechatVersionCheck = {
    readonly kind: 'unknown';
} | {
    readonly kind: 'matching';
} | {
    readonly kind: 'mismatch';
    readonly installed: string;
    readonly host: string;
};
/**
 * Read the installed official side-chat bundle's version and compare it with
 * the running Host release.
 *
 * `unknown` covers any read we cannot make (no plugin manager, no boot release,
 * the bundle not installed, a failed listing) — never a reason to prompt.
 * @param ctx - the client context.
 * @returns a mismatch only when both exact versions are known and differ.
 */
export declare function officialSidechatVersionOf(ctx: Context): Promise<OfficialSidechatVersionCheck>;
/**
 * Reinstall the official side-chat plugin at the running Host release.
 *
 * A live (HMR) Host refuses `installBundle` for a package the profile already
 * depends on (`already-installed`), so a wrong-version plugin is corrected by
 * removing the installed copy first and then installing the Host release
 * exactly like a fresh install (Host-version candidates with `expected`).
 * @param ctx - the client context.
 * @returns what the caller should tell the user, and whether a reload is due.
 */
export declare function reinstallOfficialSidechat(ctx: Context): Promise<OfficialSidechatEnsure>;
