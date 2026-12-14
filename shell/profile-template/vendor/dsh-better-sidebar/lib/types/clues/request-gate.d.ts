export interface ClueRequestGateOptions {
    readonly intervalMs?: number;
    readonly concurrency?: number;
    readonly maxQueue?: number;
    readonly maxConnections?: number;
    readonly cooldownMs?: number;
}
/** Factory is also the lifecycle/test seam; dispose cancels waiting work. */
export declare function createClueProviderGate(options?: ClueRequestGateOptions): {
    run: <T>(key: string, operation: () => Promise<T>, signal?: AbortSignal) => Promise<T>;
    dispose(): void;
};
export declare function runClueProviderRequest<T>(key: string, run: () => Promise<T>, signal?: AbortSignal): Promise<T>;
/** Plugin teardown releases queued work and timers; a remount starts clean. */
export declare function disposeClueProviderRequests(): void;
