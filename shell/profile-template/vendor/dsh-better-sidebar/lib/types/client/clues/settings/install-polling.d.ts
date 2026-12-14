/**
 * The ONE install-progress poller per S2 runtime face.
 *
 * AGENTS' steady-state rule: anything "per resource" is a plugin-wide
 * singleton, never one copy per mounted body. Two source configuration
 * windows can share the same CLI dependency (Feishu docs/tasks, GitHub
 * issues/pulls); each window wanting live progress must not add its own 1 Hz
 * `dependenciesStatus` request. This module keeps a single self-scheduling
 * timer per runtime object, ref-counted by the windows that currently show a
 * running task. The first subscriber starts it, the last one stops it.
 *
 * The poller carries observations only: it calls the same typed S2 wrapper
 * (`dependenciesStatus`) every window would have called, publishes changed
 * tasks on the shared runtime bus, and fans the latest task list out to the
 * subscribers. It caches nothing and elects no leader beyond the single timer.
 *
 * Failure policy: three consecutive status failures stop the timer instead of
 * spinning at 1 Hz forever. The failure text reaches every subscriber so its
 * own dependency row can show it; a later explicit Recheck re-discovers the
 * task and a fresh subscription restarts the timer.
 *
 * Steady-state rules (AGENTS §5): at most ONE request in flight (a listener
 * that subscribes while a tick awaits must not schedule a second timer); the
 * published-signature Map is bounded; and the timer is gated by document
 * visibility (hidden = no timer, visible = one immediate catch-up tick).
 */
import type { ClueRuntimeApi } from '../runtime-api.ts';
import type { DependencyInstallTask } from '../../../clues/runtime/types.ts';
/** One tick's observation. */
export interface InstallPollObservation {
    /** Every latest task the runtime reported this tick (may be empty). */
    readonly tasks: readonly DependencyInstallTask[];
    /** Sanitized one-line failure of this tick (no tasks in the same payload). */
    readonly error?: string;
    /** The poller stopped after repeated failures; the view drops live progress. */
    readonly gaveUp?: boolean;
}
type InstallPollListener = (observation: InstallPollObservation) => void;
/**
 * Observe live install progress for one window/shared runtime.
 *
 * The timer starts with the first subscriber and stops with the last; a
 * subscriber that re-subscribes after the poller stopped (Recheck re-adopted
 * the task) restarts it. Unlike a per-view poller, two subscribers on the
 * same runtime share exactly one `dependenciesStatus` request per tick.
 *
 * @param runtime - the S2 runtime face the observations belong to.
 * @param listener - invoked with every tick's tasks or its sanitized failure.
 * @returns the disposer removing exactly this listener.
 */
export declare function subscribeInstallPolling(runtime: ClueRuntimeApi, listener: InstallPollListener): () => void;
export {};
