/**
 * Session working-directory resolution for the sidebar host routes.
 *
 * Attached sessions answer from the host's committed working directory;
 * detached sessions answer from their immutable stored header (via a bounded
 * cache and same-key in-flight coalescing so startup bursts never decode full
 * session logs).
 */
import type { Context } from '../shared/context-types.ts';
/**
 * The workspace address of a session the host has not attached: the cwd stored
 * in its immutable header.
 *
 * This is a HEADER-ONLY read (`sessionPersistence.stat` reads the first zstd
 * frame, never the log). It is deliberately not `sessionQuery.observeSession`:
 * that public cold-cwd API decodes the WHOLE artifact and hydrates every
 * projection to answer with one string, and a startup burst asks dozens of
 * times in parallel (0.28.0: 39 MB × 44 ≈ 1.7 GB, OOM). The committed
 * working_directory is adopted again the moment the host attaches the session
 * (see {@link sessionCwdOf}).
 * @param ctx - host plugin context.
 * @param sessionId - the detached session to locate.
 * @returns the stored header cwd, or undefined when the host cannot answer.
 */
export declare function storedHeaderCwdOf(ctx: Context, sessionId: string): Promise<string | undefined>;
/**
 * Resolve the directory a session's file/Git routes are rooted at.
 *
 * An attached session answers from the host's committed working directory
 * (following `cd` and linked worktrees), synchronously. A DETACHED session
 * answers from its stored header — the workspace address — because the only
 * public cold-cwd API decodes the whole log for that one string (see
 * {@link storedHeaderCwdOf}); the committed directory takes over again on the
 * next ask after the host attaches the session.
 * @param ctx - host plugin context.
 * @param sessionId - the session whose workspace is resolved.
 * @param clientCwd - the client's summary cwd, used only when the host cannot
 *   answer at all.
 * @returns the absolute workspace directory.
 */
export declare function sessionCwdOf(ctx: Context, sessionId: string, clientCwd?: string): Promise<string>;
