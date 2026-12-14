/**
 * Localized copy handed to the S4/S5 client halves (S9 wiring).
 *
 * S4's Feishu renderers and S5's `@` sources deliberately own no locale
 * dictionary: they accept copy through their public options. S9 owns the
 * `betterSidebar` namespace, so this module is the ONE place that maps those
 * options onto `t()` keys. Keeping it separate from `index.tsx` lets the
 * locale contract be tested without mounting the whole client plugin.
 */
import type { FeishuClientLabels } from './sources/feishu/labels.ts';
import type { ClueMentionsCopy } from './mentions.ts';
/** The chip-insert copy root's mentions interface adds with the ref fix. */
type MentionsCopyWithStale = Partial<ClueMentionsCopy> & {
    readonly clueInsertStale: () => string;
};
/**
 * The complete localized label set of the Feishu source renderers.
 * `xml`/`markdown` are format names, not sentences: they stay verbatim in
 * every locale.
 */
export declare function feishuClientLabels(): FeishuClientLabels;
/**
 * The localized user-visible copy of the `@` trigger sources (S5).
 *
 * Every callback receives already-escaped display metadata and stable
 * reference tokens only, so localization cannot mint or leak a reference.
 */
export declare function clueMentionsCopy(): MentionsCopyWithStale;
/**
 * The localized heading of the explicit "include content" candidate rows.
 * Returned as a getter: the sources are created once and a later locale
 * switch must reach the NEXT round of candidate rows.
 */
export declare function clueMentionsContentSection(): () => string;
export {};
