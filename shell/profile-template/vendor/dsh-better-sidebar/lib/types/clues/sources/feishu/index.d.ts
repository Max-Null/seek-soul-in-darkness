import type { FeishuSourcesBundle, FeishuSourcesOptions } from './types.ts';
export * from './format.ts';
export { createFeishuDocsSource, parseDocsListScope, parseDocsSearchScope, type DocsListScope, type DocsSearchScope, } from './docs.ts';
export { createFeishuTasksSource, parseFeishuTaskSearchScope, parseFeishuTasksScope, type TaskSearchScope, type TasksScope, } from './tasks.ts';
export { feishuConnectionDefinition, feishuDependencyDefinition, larkAuthLoginArgs, larkAuthPollArgs, larkAuthStatusArgs, } from './definitions.ts';
export type { FeishuSourcesBundle, FeishuSourcesOptions } from './types.ts';
/**
 * Build the two source registrations and the shared definitions.
 * @param options - lazy runtime accessor.
 */
export declare function createFeishuSources(options: FeishuSourcesOptions): FeishuSourcesBundle;
