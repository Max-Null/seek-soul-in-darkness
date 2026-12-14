/**
 * Timeline write operations via the official `@deepseek-ai/dsh-timeline`
 * authenticated `/timeline` RPC channel + best-effort agent notification.
 *
 * Also builds portable `.timeline.json` checkpoints matching the host
 * `Checkpoint.fromTree` + `Checkpoint.toJson` contract (omitting `status` and
 * `done` on parent group tasks so re-import never fails validation).
 */
import type { Context } from '../../shared/context-types.ts';
import { type TimelineAnnotation, type TimelineAnnotationTarget, type TimelinePriority, type TimelineTask, type TimelineTree } from './model.ts';
export declare const TIMELINE_CHANNEL = "/timeline";
export declare const TIMELINE_EDIT = "edit";
export declare class TimelineEditError extends Error {
    constructor(message: string);
}
/** Generate a `note-<16 hex chars>` id accepted by official `annotationId` schema. */
export declare function newAnnotationId(): string;
/** Generate a UUID-shaped or random request id safe in non-secure HTTP contexts. */
export declare function newRequestId(): string;
export interface SaveAnnotationInput {
    id?: string;
    target: TimelineAnnotationTarget;
    text: string;
    tree?: TimelineTree;
    taskTitle?: string;
}
/** Save one discussion note and notify the agent (best-effort). */
export declare function saveAnnotation(ctx: Context, sessionId: string, input: SaveAnnotationInput, signal?: AbortSignal): Promise<{
    annotation: TimelineAnnotation;
    notified: boolean;
}>;
export interface ControlRequestInput {
    action: 'pause' | 'resume';
    tree: Pick<TimelineTree, 'id' | 'title'> & Partial<TimelineTree>;
    task?: Pick<TimelineTask, 'id' | 'title'>;
}
/** Send a pause or resume request for a whole plan or a single task/branch. */
export declare function requestControl(ctx: Context, sessionId: string, input: ControlRequestInput, signal?: AbortSignal): Promise<{
    annotation: TimelineAnnotation;
    notified: boolean;
}>;
/** Update or clear a task's user priority (`P0`–`P3` or `null`). */
export declare function setPriority(ctx: Context, sessionId: string, tree: string, task: string, priority: TimelinePriority | null, signal?: AbortSignal): Promise<void>;
/** Remove one task tree and its tree/task discussions from the session. */
export declare function removeTree(ctx: Context, sessionId: string, tree: string, signal?: AbortSignal): Promise<{
    removed: boolean;
    notified: boolean;
    draft: boolean;
}>;
export interface ImportTreeInput {
    id: string;
    content: string;
    copy?: boolean;
    continue?: boolean;
}
/** Import a `.timeline.json` checkpoint into the current session. */
export declare function importTree(ctx: Context, sessionId: string, input: ImportTreeInput, signal?: AbortSignal): Promise<{
    tree: string;
    reused: boolean;
    notified: boolean;
}>;
/**
 * Build a portable `.timeline.json` checkpoint matching `@deepseek-ai/dsh-timeline`'s
 * `Checkpoint.fromTree` + `Checkpoint.toJson` contract:
 * - parent/group tasks MUST omit `status` and `done` (groups derive both from leaves)
 * - includes non-control tree/task discussions (`discussions`)
 * - omits default values (`status: 'pending'`, `done: [0, 1]`, `weight: 1`, empty strings, `null` priority)
 */
export declare function buildCheckpointJson(tree: TimelineTree, annotations: readonly TimelineAnnotation[], now: number, sessionId: string): Record<string, unknown>;
/** Export one task tree and its discussions as a `.timeline.json` download. */
export declare function exportTree(tree: TimelineTree, annotations: readonly TimelineAnnotation[], sessionId: string): void;
