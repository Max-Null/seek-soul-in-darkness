import type { GenerateOptions, StreamChunk } from '@deepseek-ai/dsh-llm';
import type { Context } from '../../shared/context-types.ts';
import type { SidebarSettingsFace } from '../settings-face.ts';
import type { CommitModelRoute } from './commit-message.ts';
/** Optional repository selected by the Git panel when cwd is a container. */
export declare function selectedRepoOf(payload: unknown): string | undefined;
/** One required 1-based line number of a `git blame -L` request. */
export declare function requireLineNumber(payload: unknown, key: string): number;
/**
 * Resolve a path a GIT surface carried (git.blame, git.diff-head): the
 * session-relative interpretation wins when it names an existing path, with
 * the repository root as the fallback — git's own paths are repo-root
 * relative, so the root is a real fallback here, never a silent one for a
 * missing session file. File links do NOT come through here: `fs.read` and
 * `fs.readPage` resolve from the session cwd only, missing is missing.
 */
export declare function resolveGitPath(cwd: string, raw: string, selected?: string): Promise<string>;
/**
 * Resolve a path a git status/diff ROW carried: the changes tree's rows and
 * every action they offer (the inline diff preview, and the destructive
 * discard). Git prints those paths RELATIVE TO THE REPO TOP LEVEL, which may
 * sit above the session cwd, and the client forwards them verbatim — so a
 * relative name ALWAYS joins the repository root. Joining the session cwd
 * first instead hit a same-named file in the subdirectory the session sits
 * in (#765: `git.discard` on the row `README.md` restored the `pkg/README.md`
 * one level down and left the root `README.md` — the file the row names —
 * dirty). Absolute paths pass through; a cwd outside any repository falls
 * back to itself, where the git command fails exactly as it did before.
 */
export declare function resolveStatusPath(cwd: string, raw: string, selected?: string): Promise<string>;
/**
 * Max providers / per-provider models the `git.models` catalog answers with.
 *  The catalog only feeds the Git card's pinned-model dropdown, so a huge
 *  deployment still resolves to a bounded, fast reply.
 */
export declare const MODEL_CATALOG_PROVIDER_LIMIT = 20;
export declare const MODEL_CATALOG_MODEL_LIMIT = 50;
/**
 * The provider/model route the user PINNED for commit-message generation
 * (the Git card's settings write `pluginSettings.git.commitModel`). Absent,
 * empty or malformed means "follow the conversation" — a bad value must
 * never lock the feature out, it falls back.
 */
export declare function pinnedCommitRouteOf(getSettings: () => SidebarSettingsFace | undefined): CommitModelRoute | undefined;
/**
 * The provider/model route the CURRENT conversation runs on, read without
 * spawning anything: the live agent's own options are authoritative, and a
 * session that has not attached yet still carries its newest `request/header`
 * event (the record the agent loop writes). Undefined while neither is
 * available — a cold conversation with no request yet has no route to follow.
 */
export declare function conversationModelRoute(ctx: Context, sessionId: string): CommitModelRoute | undefined;
/**
 * The harness's DEFAULT model route (settings namespace `agent-default-model`):
 * the route a brand-new conversation would use, so the suggestion still works
 * on a session that has not sent its first message (no `request/header` yet)
 * and in a deployment whose LLM adapters advertise no catalog.
 */
export declare function defaultModelRoute(ctx: Context): CommitModelRoute | undefined;
/**
 * The LLM service surface this route uses (all optional: the service is a
 *  harness surface the plugin deliberately does not depend on).
 */
export interface LlmServiceFace {
    stream: (options: GenerateOptions) => AsyncIterable<StreamChunk>;
    resolveModelInfo?: (provider: string, model: string) => Promise<unknown>;
}
/**
 * The reasoning effort to request for one route: the LOWEST the model
 * advertises, or undefined when it advertises none. A one-line commit message
 * needs no deliberation, while a high default (the DeepSeek adapter defaults
 * to `high` unless the connection says otherwise) both delays the answer and
 * can consume the whole output budget, yielding an empty message.
 */
export declare function commitReasoningEffort(llm: LlmServiceFace, route: CommitModelRoute): Promise<string | undefined>;
/**
 * One generation stream through the harness LLM service. The service is not
 * injected (the plugin must not require it), so it is read through `ctx.get`
 * and checked: a deployment without the LLM surface gets a clean 503 instead
 * of a TypeError. Chunks are assembled with the harness's own BlockAssembler
 * — the same chunk-to-message algorithm the agent loop uses.
 *
 * `sessionId` is the conversation this suggestion belongs to. The harness
 * forwards it to the adapter as transport metadata, and some providers route
 * on it: opencode.ai's gateway rejects a request without the
 * `x-opencode-session` header that the pi-ai adapter only emits when the
 * field is present (#1278). The official auxiliary calls
 * (`dsh-session-title-llm`) pass it for the same reason.
 */
export declare function streamCommitMessage(ctx: Context, route: CommitModelRoute, sessionId: string, system: string, user: string): Promise<string>;
