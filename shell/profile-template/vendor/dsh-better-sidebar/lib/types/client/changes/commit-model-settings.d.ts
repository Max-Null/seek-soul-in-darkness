import type { SidebarSettingsRenderProps } from '../service.ts';
/** The plugin-owned setting key (mirrored host-side in src/index.ts). */
export declare const COMMIT_MODEL_SETTING_KEY = "commitModel";
/** The plugin-owned setting key for commit message language preference. */
export declare const COMMIT_LANG_SETTING_KEY = "commitLanguage";
/** Valid commit language values. */
export type CommitLanguagePref = 'auto' | 'zh' | 'en';
/** Validate one stored language value; unknown/absent falls back to 'auto'. */
export declare function parseCommitLanguage(value: unknown): CommitLanguagePref;
export declare function CommitModelSettings(props: SidebarSettingsRenderProps): import("react").JSX.Element;
