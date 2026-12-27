/**
 * The model route a session CURRENTLY runs, projected from its durable log.
 *
 * This is a mirror of the core `modelSelection` projection, kept host-side and
 * dependency-free so the selection-translation route can borrow the
 * conversation's live route without importing the session controller's
 * internals.
 *
 * It is NOT what `agent.options.provider/model` holds: those freeze the
 * creation-time deployment default and are never rewritten by a UI model
 * switch — the harness routes requests through the session-local selection
 * and its `agent/request` waterfall instead. Anyone inheriting "the parent's
 * current model" must read this projection; inheriting `parent.options`
 * verbatim silently ships the stale creation default (issue #368).
 */
export interface SessionLogEvent {
    type: string;
    seq: number;
    time: number;
    data: unknown;
}
/**
 * One model route as the durable log records it (a `model/selection` event
 *  payload, or the `request/header` config the request actually ran with).
 */
export interface SessionModelSelection {
    provider: string;
    model: string;
    reasoningEffort?: string;
}
/**
 * The model selection a session currently runs, folded from its durable log.
 *
 * An explicit `model/selection` event stays PENDING until a same-route
 * `request/header` consumes it; the value the composer's model selector shows
 * is `pending ?? lastUsed`. A `request/header` contributes
 * provider/model/effort, EXCEPT when its effort is marked as an adapter default
 * (`adapterDefaults.reasoningEffort`) which the core selection getter
 * deliberately does not adopt as a sticky pick.
 * @param events - the session log events (oldest first).
 * @returns the route the session will request with, or undefined when the log
 *   records no selection yet.
 */
export declare function parentModelSelection(events: readonly SessionLogEvent[]): SessionModelSelection | undefined;
