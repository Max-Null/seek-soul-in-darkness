import type { FeishuSourcesBundle, FeishuSourcesOptions } from './types.ts';
export { feishuConnectionDefinition, feishuDependencyDefinition, larkAuthLoginArgs, larkAuthPollArgs, larkAuthStatusArgs, } from './definitions.ts';
export { createFeishuDocsSource, type DocsListScope, type DocsSearchScope, parseDocsListScope, parseDocsSearchScope, } from './docs.ts';
export * from './format.ts';
export { createFeishuTasksSource, parseFeishuTaskSearchScope, parseFeishuTasksScope, type TaskSearchScope, type TasksScope, } from './tasks.ts';
export type { FeishuSourcesBundle, FeishuSourcesOptions } from './types.ts';
/**
 * Build the two source registrations and the shared definitions.
 * @param options - lazy runtime accessor.
 */
export declare function createFeishuSources(options: FeishuSourcesOptions): FeishuSourcesBundle;
