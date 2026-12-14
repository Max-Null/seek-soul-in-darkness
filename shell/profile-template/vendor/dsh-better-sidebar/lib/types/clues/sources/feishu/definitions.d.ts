import type { ClueConnectionDefinition, ClueDependencyDefinition, ClueRuntime } from '../../runtime/types.ts';
/** The auth-status argv (explicit status only; no `--verify`). */
export declare function larkAuthStatusArgs(): string[];
/** The explicitly selected scope union; domain aliases also grant writes. */
export declare function larkAuthLoginArgs(capabilities?: readonly string[]): string[];
/**
 * The explicit device-code completion argv. The code is passed as one argv
 * element (never through a shell string) and is never projected/logged.
 */
export declare function larkAuthPollArgs(deviceCode: string): string[];
/**
 * The shared lark-cli dependency: the exact official 1.0.55 native archive per
 * target. The npm shim is NOT installed (S2 never runs postinstall scripts and
 * the shim has no binary to probe); the manual guidance keeps the official
 * global-npm route as a fallback.
 */
export declare function feishuDependencyDefinition(): ClueDependencyDefinition;
/**
 * Build the shared connection definition.
 * @param getRuntime - lazy runtime accessor; definition construction never calls it.
 */
export declare function feishuConnectionDefinition(getRuntime: () => ClueRuntime): ClueConnectionDefinition;
