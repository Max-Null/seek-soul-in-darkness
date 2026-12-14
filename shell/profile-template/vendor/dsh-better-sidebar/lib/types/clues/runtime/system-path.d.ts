/**
 * Preserve inherited PATH order, then append the executable's directory and
 * conventional user/system bins. The returned snapshot is shared by discovery
 * and child processes so `/usr/bin/env node` npm shims see the same PATH.
 */
export declare function systemPathEnvironment(env: NodeJS.ProcessEnv, options?: {
    readonly platform?: NodeJS.Platform;
    readonly execPath?: string;
    readonly userHome?: string;
    readonly readNvmVersions?: (directory: string) => readonly string[];
}): NodeJS.ProcessEnv;
