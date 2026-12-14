/**
 * Feishu authorization observations shared by the two sources (S4).
 *
 * `auth status` reports the granted user scopes (`identities.user.scope` in the
 * local lark skill docs). The shared connection declares BOTH docs and tasks
 * capabilities, so a valid token is not enough: a docs/drive-only login must
 * not advertise `tasks.read`/`tasks.edit`. This module projects the documented
 * scopes onto the declared capabilities. A valid subset remains authorized;
 * an operation that needs more access reports that specific missing scope.
 *
 * A normal resource request that fails with an authorization error publishes
 * the same safe observation through `runtime.connections.report`, as the S4
 * spec requires. Only fixed scope names and the CLI-provided https console URL
 * are projected; raw stderr, messages, hints, device codes and tokens never
 * are.
 *
 * The exact scope spelling is taken from the lark-cli 1.0.55 scope catalog
 * (`docx:document:readonly`, `docs:document.content:read`,
 * `search:docs:read`, `task:task:read`, `task:task:write`, …); a real
 * lark-cli account is NOT exercised by the test suite. Wiki browsing needs its
 * own `wiki:node:retrieve` / `wiki:space:retrieve` scopes (the `wiki` auth
 * domain), so wiki access is a separate declared capability. A wiki scope is
 * deliberately NOT sufficient for `docs.read`: it grants wiki-node access but
 * not Docx content, so treating it as full docs coverage would over-advertise
 * the source exactly like the old token-only projection did.
 */
import { ClueError } from '../../types.ts';
import type { JsonValue } from '../../types.ts';
import type { ClueRuntime, ConnectionInspection } from '../../runtime/types.ts';
import { type FeishuConnectionCapability } from './format.ts';
import { type LarkRequest, type LarkSuccess } from './lark.ts';
/** Validate direct adapter calls too; omitted selection defaults to docs read/search. */
export declare function scopesForCapabilities(capabilities?: readonly string[]): string[];
/**
 * The scopes lark-cli reports for the current user. `undefined` means the
 * status answer carried no scope information at all (which is NOT the same as
 * a known-empty grant).
 * @param record - `identities.user`, `data` or another status object.
 */
export declare function grantedScopesOf(record: Record<string, JsonValue> | undefined): readonly string[] | undefined;
/** The capabilities whose documented scopes are present. */
export declare function capabilitiesForScopes(scopes: readonly string[]): FeishuConnectionCapability[];
/** The inspection shown when the application configuration is absent. */
export declare function missingConfigurationInspection(): ConnectionInspection;
/**
 * Publish the safe connection observation of one failed resource request.
 * Auth failures are authoritative; the host-side scope/config distinction
 * comes from the fixed failure category and sanitized metadata only.
 * @param runtime - the shared runtime (its connection face owns the state).
 * @param error - the ClueError thrown by the resource operation.
 */
export declare function reportAuthorizationFailure(runtime: ClueRuntime, error: ClueError): void;
/**
 * Run one resource command through the shared lark adapter. An authorization
 * failure updates the connection observation before the error continues to the
 * caller (the S4 spec's "real resource request updates connection state").
 * @param runtime - the runtime that executes the CLI.
 * @param request - command, cwd and budgets.
 */
export declare function runFeishuCommand(runtime: ClueRuntime, request: Omit<LarkRequest, 'runtime'>): Promise<LarkSuccess>;
