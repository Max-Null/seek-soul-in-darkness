/** One persisted selection-menu document, shared by settings and the lazy editor. */
export declare const REWRITE_ACTIONS: readonly ["expand", "humanize", "shorten", "continue"];
export type RewriteAction = typeof REWRITE_ACTIONS[number];
export type SelectionMenuItem = 'rewrite' | 'translate';
export interface CustomSelectionAction {
    id: string;
    name: string;
    prompt: string;
}
export interface SelectionSettings {
    enabled: boolean;
    autoRun: boolean;
    disabled: Record<string, boolean>;
    menuOrder: SelectionMenuItem[];
    rewriteOrder: string[];
    prompts: Record<string, string>;
    customActions: CustomSelectionAction[];
    translationLanguage: string;
    translationModel: string;
}
export declare const REWRITE_PROMPTS: Record<RewriteAction, string>;
/** Normalize unknown persisted input once; old/removed action IDs do not survive. */
export declare function selectionSettingsOf(prefs: {
    pluginSettings?: Record<string, Record<string, unknown>>;
}): SelectionSettings;
export declare function selectionPrompt(settings: SelectionSettings, id: string): string;
