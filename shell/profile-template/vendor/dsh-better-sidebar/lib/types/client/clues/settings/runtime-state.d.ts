import { type ClueRuntimeApi } from '../runtime-api.ts';
import type { ConnectionStatusProjection, DependencyInstallTask, DependencyStatus } from '../../../clues/runtime/types.ts';
/** What kind of observation changed. */
export type ClueRuntimeObservationKind = 'statuses' | 'tasks';
/** One notification: exactly the values the publishers just observed. */
export interface ClueRuntimeObservation {
    readonly kind: ClueRuntimeObservationKind;
    readonly dependencies: readonly DependencyStatus[];
    readonly connections: readonly ConnectionStatusProjection[];
    readonly tasks: readonly DependencyInstallTask[];
}
type Listener = (observation: ClueRuntimeObservation) => void;
/**
 * Publish successfully read dependency/connection statuses.
 * @param runtime - the runtime face the DTOs came from.
 * @param dependencies - sanitized dependency statuses (may be empty).
 * @param connections - sanitized connection projections (may be empty).
 */
export declare function publishClueStatuses(runtime: ClueRuntimeApi, dependencies: readonly DependencyStatus[], connections?: readonly ConnectionStatusProjection[]): void;
/**
 * Publish the latest install task of one dependency (start/progress/terminal).
 * @param runtime - the runtime face the task came from.
 * @param task - the sanitized install task.
 */
export declare function publishClueTask(runtime: ClueRuntimeApi, task: DependencyInstallTask): void;
/**
 * Observe later observations of this runtime face.
 * @param runtime - the runtime face to watch.
 * @param listener - invoked with each fresh status/task observation.
 * @returns the disposer removing exactly this listener.
 */
export declare function subscribeClueRuntime(runtime: ClueRuntimeApi, listener: Listener): () => void;
export {};
