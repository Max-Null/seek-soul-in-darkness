import type { JsonValue } from '../../types.ts';
import type { ClueSourceRegistration } from '../../service.ts';
import type { ClueRuntime } from '../../runtime/types.ts';
/** The browsing range of the task source. */
export type TasksScope = {
    readonly kind: 'tasks';
    readonly tasklistGuid?: string;
    readonly completed?: boolean;
};
/**
 * The search range: the documented `task +search` filters. A tasklist is NOT
 * a search filter (the CLI has no tasklist argument for `+search`), so it is
 * rejected instead of silently returning global results.
 */
export type TaskSearchScope = {
    readonly kind: 'tasks';
    readonly completed?: boolean;
    readonly assignee?: string;
    readonly creator?: string;
    readonly follower?: string;
    readonly due?: string;
};
/** Parse one task list range; the default is the user's task list (an explicit range choice). */
export declare function parseFeishuTasksScope(value: JsonValue | undefined): TasksScope;
/** Parse one task search scope; only the filters `task +search` documents. */
export declare function parseFeishuTaskSearchScope(value: JsonValue | undefined): TaskSearchScope;
/**
 * Create the `builtin.feishu.tasks` source registration.
 * @param getRuntime - lazy runtime accessor (never called at construction).
 */
export declare function createFeishuTasksSource(getRuntime: () => ClueRuntime): ClueSourceRegistration;
