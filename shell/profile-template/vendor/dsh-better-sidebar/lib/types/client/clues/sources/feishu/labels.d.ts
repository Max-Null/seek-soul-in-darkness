/**
 * User-facing copy of the Feishu client renderers.
 *
 * The locale dictionaries are owned by S9, so S4 never writes into
 * `src/client/locales*`. Instead the registration function accepts an
 * optional label override; S9 passes its localized dictionary here. The
 * defaults are English and are also the fallback for a missing key.
 */
export interface FeishuClientLabels {
    readonly docsName: string;
    readonly tasksName: string;
    readonly readOnly: string;
    readonly xml: string;
    readonly markdown: string;
    readonly revision: string;
    readonly contentTruncated: string;
    readonly showFullContent: string;
    readonly showLess: string;
    readonly limitedFragment: string;
    readonly emptyContent: string;
    readonly invalidDocument: string;
    readonly title: string;
    readonly description: string;
    readonly emptyDescription: string;
    readonly start: string;
    readonly due: string;
    readonly allDay: string;
    readonly completed: string;
    readonly save: string;
    readonly saving: string;
    readonly setTime: string;
    readonly titleRequired: string;
    readonly docsTitleRequired: string;
    readonly startAfterDue: string;
    readonly allDayMismatch: string;
    readonly taskGuid: string;
    readonly noTime: string;
    readonly open: string;
    /** Docs editor copy. */
    readonly docsEditScopeNote: string;
    readonly blocks: string;
    readonly blockReadOnly: string;
    readonly noBlocks: string;
    readonly sourceLink: string;
    readonly resourceLink: string;
    readonly fetchedAt: string;
    readonly freshness: string;
    readonly freshnessLive: string;
    readonly freshnessSnapshot: string;
    readonly fragmentBlocks: string;
    readonly fragmentBytes: string;
    readonly updatedAt: string;
    readonly markdownReadOnly: string;
    /** Task validation / time-editing copy. */
    readonly invalidTask: string;
    readonly invalidTime: string;
    readonly genericValidation: string;
}
/** English defaults; every key can be overridden by S9's localized copy. */
export declare const DEFAULT_FEISHU_LABELS: FeishuClientLabels;
/** Merge caller overrides over the defaults. */
export declare function resolveFeishuLabels(overrides?: Partial<FeishuClientLabels>): FeishuClientLabels;
