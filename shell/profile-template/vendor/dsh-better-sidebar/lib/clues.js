import { basename, dirname, extname, isAbsolute, join, posix, relative, resolve, sep, win32 } from "node:path";
import { randomUUID } from "node:crypto";
import { appendFileSync, constants, readFileSync, statSync } from "node:fs";
import { access, mkdir, open, opendir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
// src/clues/error.ts
/**
* The fixed clue error vocabulary, in its own module on purpose.
*
* Both the host bundle (`lib/index.js`, through `wire.ts`) and the public
* `./clues` artifact (`lib/clues.js`) need this class, and error identity is
* `instanceof`-based: if each artifact bundled its own copy, a source plugin
* that throws `ClueError` from `dsh-better-sidebar/clues` would be normalized
* as an unknown failure by the host. `tsdown.config.ts` therefore externalizes
* this module from the host bundle onto `./clues.js`, so both artifacts share
* exactly one class object. Keep this file free of `node:*` imports as well as
* of every other clue module (cycles would make that externalization fragile).
*/
/**
* Fixed error categories of the clue surface. Transports never leak original
* stdout/stderr, auth headers, tokens or environment secrets into these.
*/
const CLUE_ERROR_CATEGORIES = [
	"source-missing",
	"dependency-missing",
	"dependency-incompatible",
	"auth-required",
	"permission-denied",
	"not-found",
	"unsupported",
	"rate-limited",
	"conflict",
	"cancelled",
	"timeout",
	"invalid-request",
	"failed"
];
/** One clue failure with its machine-readable category. */
var ClueError = class extends Error {
	category;
	meta;
	/**
	* @param category - the fixed failure category.
	* @param message - a safe, user-renderable message (never a token/stdout).
	* @param meta - optional non-secret structured context.
	*/
	constructor(category, message, meta) {
		super(message);
		this.category = category;
		this.meta = meta;
		this.name = "ClueError";
	}
};
/** Whether a thrown value is a {@link ClueError}. */
function isClueError(value) {
	return value instanceof ClueError;
}
// src/clues/types.ts
/** The normalized lifecycle state of one remote/local resource. */
const CLUE_RESOURCE_STATES = [
	"open",
	"closed",
	"merged",
	"draft",
	"active",
	"completed"
];
/**
* The five normalized CI states. One vocabulary covers both the pull request's
* rollup and each individual check, so a reader never learns a second set of
* words for the one job that failed.
*/
const CLUE_CHECK_STATES = [
	"success",
	"failure",
	"pending",
	"expected",
	"error"
];
const CLUE_CHECK_RUN_STATES = [
	...CLUE_CHECK_STATES,
	"skipped",
	"neutral",
	"cancelled",
	"unknown"
];
const CLUE_MERGE_STATES = [
	"ready",
	"blocked",
	"behind",
	"unknown"
];
/**
* Most individual checks one detail read carries. The provider query asks for
* exactly this many, so the bound is a request budget, not a truncation of a
* larger list: 20 rows is already more than a reader reads in a header.
*/
const CLUE_MAX_CHECK_RUNS = 20;
/**
* The built-in source ids. Later specs MUST reuse these strings instead of
* inventing a second name for the same provider.
*/
const BUILTIN_SOURCE_IDS = {
	files: "builtin.files",
	githubIssues: "builtin.github.issues",
	githubPulls: "builtin.github.pulls",
	feishuDocs: "builtin.feishu.docs",
	feishuTasks: "builtin.feishu.tasks"
};
/**
* Reserved directory/display identity of the local pack library. It is NOT a
* source: third-party sources may never register it, and it maps to the
* `better-sidebar:packs` codec source (S5 owns the aggregate codec).
*/
const BUILTIN_PACKS_ID = "builtin.packs";
/**
* Source ids the core owns. They are reserved and never available through the
* public `registerSource`; the core supplies its built-in sources at service
* construction time instead (`CluesServiceOptions.builtinSources`).
*/
const RESERVED_SOURCE_IDS = [BUILTIN_PACKS_ID, ...Object.values(BUILTIN_SOURCE_IDS)];
/** Codec source names (S5 owns the codec implementation; S1 fixes the names). */
const CLUE_CODEC_SOURCE = "better-sidebar:clues";
/** Codec source name of the local pack library (`builtin.packs`). */
const PACK_CODEC_SOURCE = "better-sidebar:packs";
/** Public preference keys consumed by S8/S5 and the client. */
const CLUE_PREF_KEYS = {
	sourcesEnabled: "clueSourcesEnabled",
	sourcesMentionEnabled: "clueSourcesMentionEnabled",
	packsMentionEnabled: "cluePacksMentionEnabled"
};
// src/clues/api.ts
/**
* `/sidebar/api/clues.*`: the S1 wire methods over the clue service.
*
* One handler per public method; the service stays transport-free. The
* dispatcher (`src/index.ts`) falls back to {@link CluesService.invokeApi}
* only for methods the service claims (`hasApi`), so installing this module is
* the complete wiring step — no route table in the host module needs editing.
*
* Payloads are validated HERE (required strings, array/object shapes, integer
* revisions) so a malformed request fails as a typed `ClueError` before it can
* reach a source or the store. The caller identity is fixed to `'ui'` — this
* HTTP face is the interactive surface — and the request's abort signal is
* forwarded to every operation.
*/
/** Every API method name this module registers (single source for tests). */
const CLUES_API_METHODS = [
	"clues.sources",
	"clues.defaultScope",
	"clues.resolve",
	"clues.list",
	"clues.search",
	"clues.read",
	"clues.comments.list",
	"clues.comments.create",
	"clues.loadEdit",
	"clues.saveEdit",
	"clues.portable",
	"clues.ensure",
	"clues.clues",
	"clues.pins.list",
	"clues.pins.add",
	"clues.pins.remove",
	"clues.packs.list",
	"clues.packs.create",
	"clues.packs.rename",
	"clues.packs.addMember",
	"clues.packs.removeMember",
	"clues.packs.delete",
	"clues.bindings.list",
	"clues.bindings.add",
	"clues.bindings.remove",
	"clues.snapshots.list",
	"clues.snapshots.read"
];
/** Whether a value is a plain JSON object. */
function isRecord$4(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
/** The payload object or a typed failure. */
function requireRecord(payload) {
	if (!isRecord$4(payload)) throw new ClueError("invalid-request", "the clue request payload must be a JSON object");
	return payload;
}
/** One required, non-empty string field. */
function requireString$1(payload, key) {
	const value = payload[key];
	if (typeof value !== "string" || value.trim() === "") throw new ClueError("invalid-request", `"${key}" must be a non-empty string`);
	return value;
}
/** One optional string field (absent or a string; never a number). */
function optionalString(payload, key) {
	const value = payload[key];
	if (value === void 0) return void 0;
	if (typeof value !== "string") throw new ClueError("invalid-request", `"${key}" must be a string`);
	return value;
}
/** One optional non-negative integer field. */
function optionalInteger(payload, key) {
	const value = payload[key];
	if (value === void 0) return void 0;
	if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw new ClueError("invalid-request", `"${key}" must be a non-negative integer`);
	return value;
}
/** One optional JSON object field (a locator / source data). */
function optionalObject(payload, key) {
	const value = payload[key];
	if (value === void 0) return void 0;
	if (!isRecord$4(value)) throw new ClueError("invalid-request", `"${key}" must be a JSON object`);
	return value;
}
/** One optional string-array field. */
function optionalStringArray(payload, key) {
	const value = payload[key];
	if (value === void 0) return void 0;
	if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) throw new ClueError("invalid-request", `"${key}" must be an array of strings`);
	return value;
}
/** Validate the read/edit selector half of a payload. */
function readParamsOf(payload) {
	const workspaceId = requireString$1(payload, "workspaceId");
	const clueId = optionalString(payload, "clueId");
	const sourceId = optionalString(payload, "sourceId");
	const typeId = optionalString(payload, "typeId");
	const locator = optionalObject(payload, "locator");
	if (clueId === void 0 && (sourceId === void 0 || typeId === void 0 || locator === void 0)) throw new ClueError("invalid-request", "the request needs a clueId or a sourceId + typeId + locator");
	const offset = optionalInteger(payload, "offset");
	const sessionId = optionalString(payload, "sessionId");
	const includeDiscussion = payload.includeDiscussion;
	if (includeDiscussion !== void 0 && typeof includeDiscussion !== "boolean") throw new ClueError("invalid-request", "includeDiscussion must be boolean");
	const commentsCursor = optionalString(payload, "commentsCursor");
	return {
		...includeDiscussion === void 0 ? {} : { includeDiscussion },
		...commentsCursor === void 0 ? {} : { commentsCursor },
		workspaceId,
		...clueId === void 0 ? {} : { clueId },
		...sourceId === void 0 ? {} : { sourceId },
		...typeId === void 0 ? {} : { typeId },
		...locator === void 0 ? {} : { locator },
		...offset === void 0 ? {} : { offset },
		...sessionId === void 0 ? {} : { sessionId }
	};
}
/** Validate one binding target. */
function bindingTargetOf(payload) {
	const target = optionalObject(payload, "target");
	if (target === void 0) throw new ClueError("invalid-request", "\"target\" must be a clue or a pack binding");
	if (target.kind === "clue") return {
		kind: "clue",
		clueId: requireString$1(target, "clueId")
	};
	if (target.kind === "pack") return {
		kind: "pack",
		packId: requireString$1(target, "packId")
	};
	throw new ClueError("invalid-request", "a binding target must be { kind: \"clue\" } or { kind: \"pack\" }");
}
/** Validate one edit document. */
function saveDocumentOf(payload) {
	const document = optionalObject(payload, "document");
	if (document === void 0) throw new ClueError("invalid-request", "\"document\" must carry the edit format and data");
	if (typeof document.format !== "string" || document.format.trim() === "") throw new ClueError("invalid-request", "\"document.format\" must be a non-empty string");
	if (!("data" in document)) throw new ClueError("invalid-request", "\"document.data\" is required");
	const baseRevision = optionalString(document, "baseRevision");
	return {
		format: document.format,
		data: document.data,
		...baseRevision === void 0 ? {} : { baseRevision }
	};
}
/** Build one pin mutation payload. */
function pinParamsOf(payload) {
	const expectedRevision = optionalInteger(payload, "expectedRevision");
	return {
		workspaceId: requireString$1(payload, "workspaceId"),
		clueId: requireString$1(payload, "clueId"),
		...expectedRevision === void 0 ? {} : { expectedRevision }
	};
}
/** Build one pack member payload. */
function packMemberParamsOf(payload) {
	const expectedRevision = optionalInteger(payload, "expectedRevision");
	return {
		workspaceId: requireString$1(payload, "workspaceId"),
		packId: requireString$1(payload, "packId"),
		clueId: requireString$1(payload, "clueId"),
		...expectedRevision === void 0 ? {} : { expectedRevision }
	};
}
/** Build one binding mutation payload. */
function bindingParamsOf(payload) {
	const expectedRevision = optionalInteger(payload, "expectedRevision");
	return {
		workspaceId: requireString$1(payload, "workspaceId"),
		target: bindingTargetOf(payload),
		...expectedRevision === void 0 ? {} : { expectedRevision }
	};
}
/**
* All S1 API handlers, keyed by method name. `installClues` registers every
* entry on the service's API seam; the dispatcher only has to route unknown
* `/sidebar/api` methods here when `hasApi` says yes.
* @param service - the host clue service.
*/
function cluesApiHandlers(service) {
	/** The call context every handler shares: interactive UI, forwarded abort. */
	const call = (context) => ({
		caller: "ui",
		...context.signal === void 0 ? {} : { signal: context.signal },
		...context.sessionId === void 0 ? {} : { sessionId: context.sessionId }
	});
	return {
		"clues.sources": () => ({
			sources: service.getSources(),
			types: service.getTypes()
		}),
		"clues.defaultScope": async (payload, context) => {
			const record = requireRecord(payload);
			return service.defaultScope({
				workspaceId: requireString$1(record, "workspaceId"),
				sourceId: requireString$1(record, "sourceId")
			}, call(context));
		},
		"clues.resolve": async (payload, context) => {
			const record = requireRecord(payload);
			const workspaceId = requireString$1(record, "workspaceId");
			const sourceId = optionalString(record, "sourceId");
			const typeId = optionalString(record, "typeId");
			const text = optionalString(record, "text");
			const locator = optionalObject(record, "locator");
			if (text === void 0 && locator === void 0) throw new ClueError("invalid-request", "the request needs a \"text\" or a \"locator\" selector");
			if (text !== void 0 && text.trim() === "") throw new ClueError("invalid-request", "\"text\" must be a non-empty string when provided");
			return { candidates: await service.resolve({
				workspaceId,
				...sourceId === void 0 ? {} : { sourceId },
				...typeId === void 0 ? {} : { typeId },
				...text === void 0 ? {} : { text },
				...locator === void 0 ? {} : { locator }
			}, call(context)) };
		},
		"clues.list": async (payload, context) => {
			const record = requireRecord(payload);
			const sourceId = requireString$1(record, "sourceId");
			const cursor = optionalString(record, "cursor");
			const limit = optionalInteger(record, "limit");
			return service.list({
				workspaceId: requireString$1(record, "workspaceId"),
				sourceId,
				...record.scope === void 0 ? {} : { scope: record.scope },
				...cursor === void 0 ? {} : { cursor },
				...limit === void 0 ? {} : { limit }
			}, call(context));
		},
		"clues.search": async (payload, context) => {
			const record = requireRecord(payload);
			const sourceId = requireString$1(record, "sourceId");
			const query = requireString$1(record, "query");
			const cursor = optionalString(record, "cursor");
			const limit = optionalInteger(record, "limit");
			return service.search({
				workspaceId: requireString$1(record, "workspaceId"),
				sourceId,
				query,
				...record.scope === void 0 ? {} : { scope: record.scope },
				...cursor === void 0 ? {} : { cursor },
				...limit === void 0 ? {} : { limit }
			}, call(context));
		},
		"clues.read": async (payload, context) => {
			const record = requireRecord(payload);
			return service.read(readParamsOf(record), call(context));
		},
		"clues.comments.list": async (payload, context) => {
			const record = requireRecord(payload);
			return service.commentsList({
				...readParamsOf(record),
				...record.cursor === void 0 ? {} : { cursor: optionalString(record, "cursor") },
				...record.limit === void 0 ? {} : { limit: optionalInteger(record, "limit") },
				...record.parentId === void 0 ? {} : { parentId: optionalString(record, "parentId") }
			}, call(context));
		},
		"clues.comments.create": async (payload, context) => {
			const record = requireRecord(payload);
			return service.commentsCreate({
				...readParamsOf(record),
				body: requireString$1(record, "body"),
				requestId: requireString$1(record, "requestId"),
				...record.replyToId === void 0 ? {} : { replyToId: optionalString(record, "replyToId") }
			}, call(context));
		},
		"clues.loadEdit": async (payload, context) => {
			const record = requireRecord(payload);
			return service.loadEdit(readParamsOf(record), call(context));
		},
		"clues.saveEdit": async (payload, context) => {
			const record = requireRecord(payload);
			return service.saveEdit({
				...readParamsOf(record),
				document: saveDocumentOf(record)
			}, call(context));
		},
		"clues.portable": async (payload, context) => {
			const record = requireRecord(payload);
			return service.portable(readParamsOf(record), call(context));
		},
		"clues.ensure": async (payload, context) => {
			const record = requireRecord(payload);
			const locator = optionalObject(record, "locator");
			if (locator === void 0) throw new ClueError("invalid-request", "\"locator\" must be a JSON object");
			const subtitle = optionalString(record, "subtitle");
			const info = optionalObject(record, "info");
			return service.ensure({
				workspaceId: requireString$1(record, "workspaceId"),
				sourceId: requireString$1(record, "sourceId"),
				typeId: requireString$1(record, "typeId"),
				locator,
				title: requireString$1(record, "title"),
				...subtitle === void 0 ? {} : { subtitle },
				...info === void 0 ? {} : { info }
			}, call(context));
		},
		"clues.clues": async (payload) => {
			return service.listClues(requireString$1(requireRecord(payload), "workspaceId"));
		},
		"clues.pins.list": async (payload) => {
			return service.listPins(requireString$1(requireRecord(payload), "workspaceId"));
		},
		"clues.pins.add": async (payload, context) => {
			return service.addPin(pinParamsOf(requireRecord(payload)), call(context));
		},
		"clues.pins.remove": async (payload, context) => {
			return service.removePin(pinParamsOf(requireRecord(payload)), call(context));
		},
		"clues.packs.list": async (payload) => {
			return service.listPacks(requireString$1(requireRecord(payload), "workspaceId"));
		},
		"clues.packs.create": async (payload, context) => {
			const record = requireRecord(payload);
			const members = optionalStringArray(record, "members");
			const expectedRevision = optionalInteger(record, "expectedRevision");
			const params = {
				workspaceId: requireString$1(record, "workspaceId"),
				name: requireString$1(record, "name"),
				...members === void 0 ? {} : { members },
				...expectedRevision === void 0 ? {} : { expectedRevision }
			};
			return service.createPack(params, call(context));
		},
		"clues.packs.rename": async (payload, context) => {
			const record = requireRecord(payload);
			const expectedRevision = optionalInteger(record, "expectedRevision");
			const params = {
				workspaceId: requireString$1(record, "workspaceId"),
				packId: requireString$1(record, "packId"),
				name: requireString$1(record, "name"),
				...expectedRevision === void 0 ? {} : { expectedRevision }
			};
			return service.renamePack(params, call(context));
		},
		"clues.packs.addMember": async (payload, context) => {
			return service.addPackMember(packMemberParamsOf(requireRecord(payload)), call(context));
		},
		"clues.packs.removeMember": async (payload, context) => {
			return service.removePackMember(packMemberParamsOf(requireRecord(payload)), call(context));
		},
		"clues.packs.delete": async (payload, context) => {
			const record = requireRecord(payload);
			const expectedRevision = optionalInteger(record, "expectedRevision");
			const params = {
				workspaceId: requireString$1(record, "workspaceId"),
				packId: requireString$1(record, "packId"),
				...expectedRevision === void 0 ? {} : { expectedRevision }
			};
			return service.deletePack(params, call(context));
		},
		"clues.bindings.list": async (payload) => {
			return service.listBindings(requireString$1(requireRecord(payload), "workspaceId"));
		},
		"clues.bindings.add": async (payload, context) => {
			return service.addBinding(bindingParamsOf(requireRecord(payload)), call(context));
		},
		"clues.bindings.remove": async (payload, context) => {
			return service.removeBinding(bindingParamsOf(requireRecord(payload)), call(context));
		},
		"clues.snapshots.list": async (payload) => {
			return { snapshots: await service.listSnapshots(requireString$1(requireRecord(payload), "workspaceId")) };
		},
		"clues.snapshots.read": async (payload) => {
			const record = requireRecord(payload);
			return service.readSnapshot({
				workspaceId: requireString$1(record, "workspaceId"),
				snapshotId: requireString$1(record, "snapshotId")
			});
		}
	};
}
/**
* Register every S1 API handler on the service.
* @param service - the host clue service.
* @returns a disposer removing exactly these registrations.
*/
function registerCluesApi(service) {
	const disposers = Object.entries(cluesApiHandlers(service)).map(([name, handler]) => service.registerApi(name, handler));
	return () => {
		for (const dispose of disposers) dispose();
	};
}
// src/shared/editor-limits.ts
/**
* The one size constant both halves need, kept dependency-free on purpose.
*
* This replaces the retired `readLimit` deployment knob (`config.ts`). The old
* cap answered "how many bytes may the host hand the client" by truncating the
* document — which produced an editor that could neither be trusted nor saved
* (issue #732: saving a partial document destroys the tail). Transfer size is
* no longer a thing this plugin limits at all: upload, download, the HTML
* preview route and the archive route all stream, so a 10 GB file is simply a
* 10 GB file.
*
* What is still bounded is what an EDITOR can hold. CodeMirror keeps the whole
* document in the browser, so a file above this size gets a read-only paged
* preview (see `paged-text.tsx` / `jsonl-preview.tsx`) instead of an edit
* buffer. VS Code draws the same line at a different number — its
* `getLargeFileConfirmationLimit()` is 50 MB on the web build — and the shape
* of the answer (threshold → degraded read-only view) is deliberately the same.
*
* Imported by BOTH halves, so this module must stay free of node builtins and
* of anything that reaches them.
*/
/**
* Text files at or below this size load whole and are editable; anything above
* gets the read-only paged preview.
*/
const MAX_EDITABLE_BYTES = 5242880;
/**
* How much of a document's head {@link hasOverlongLine} inspects.
*
* The probe has to stay cheap, and the files it guards against are single-line
* artifacts (minified HTML / JS / JSON) whose long line STARTS at byte zero, so
* the head is where the evidence is. A long line that only appears past this
* window is not detected — a deliberate bound, not an oversight.
*/
const LINE_PROBE_CHARS = 65536;
/**
* Whether a document must stay out of the edit buffer because one of its lines
* is too long for CodeMirror.
*
* Only the first {@link LINE_PROBE_CHARS} characters are examined (see the
* constant). A line cut off by that window counts by the part inside it.
* `\r\n` counts as one separator; a lone `\r` is not an EOL for this editor
* either (see `text-encoding.ts`), so it is treated as part of the line.
*
* @param text - the decoded document (the host calls this on the bytes it is
*   about to hand the client, never on the client itself).
* @returns true when some line inside the probe window reaches
*   {@link MAX_EDITABLE_LINE_CHARS} characters.
*/
function hasOverlongLine(text) {
	const end = Math.min(text.length, LINE_PROBE_CHARS);
	let start = 0;
	while (start < end) {
		const newline = text.indexOf("\n", start);
		if ((newline === -1 || newline > end ? end : newline) - start >= 2e4) return true;
		if (newline === -1 || newline >= end) return false;
		start = newline + 1;
	}
	return false;
}
/**
* Bytes one `fs.readPage` request returns. Pages are trimmed back to the last
* newline so a page is normally a whole number of lines (and therefore, for
* JSONL, a whole number of records); a single line longer than this is
* returned untrimmed and stitched back together by the client.
*
* Sized so that even a file of very short lines lands in the low thousands of
* rendered rows per page — the preview renders a page's rows as plain elements,
* and the page size is the only thing bounding that.
*/
const PAGE_BYTES = 131072;
// src/host/session-path.ts
/** `\\wsl.localhost\<distro>` root of a Windows-hosted WSL workspace. */
const WSL_LOCALHOST_ROOT = /^\\\\wsl\.localhost\\([^\\]+)(?:\\|$)/i;
/**
* `<...>\.dsh\remote-workspaces\<host-key>\<workspace>` mirror root of a
* dsh-remote session. The captured group is the mirror root itself: the
* local directory that mirrors one remote workspace.
*/
const REMOTE_MIRROR_ROOT = /^(.*\\\.dsh\\remote-workspaces\\[^\\]+\\[^\\]+)(?:\\|$)/i;
/** Metadata file dsh-remote writes at the root of every mirror directory. */
const REMOTE_META_FILE = ".dsh-remote-meta.json";
/**
* Mirror metadata cache. `resolveSessionPath` is synchronous and sits on
* every filesystem request, so the metadata is read synchronously and
* memoized per mirror root; an mtime change re-reads it.
*/
const remoteMetaCache = /* @__PURE__ */ new Map();
/**
* The remote workspace path a mirror root stands for, or undefined when the
* directory carries no usable metadata. Failures are swallowed on purpose:
* an unreadable or malformed meta file must leave the caller's path alone
* rather than break the request.
*/
function remotePathOf(mirrorRoot) {
	const metaFile = win32.join(mirrorRoot, REMOTE_META_FILE);
	let mtimeMs;
	try {
		mtimeMs = statSync(metaFile).mtimeMs;
	} catch {
		remoteMetaCache.delete(mirrorRoot);
		return;
	}
	const cached = remoteMetaCache.get(mirrorRoot);
	if (cached !== void 0 && cached.mtimeMs === mtimeMs) return cached.remotePath;
	let remotePath;
	try {
		const value = JSON.parse(readFileSync(metaFile, "utf8"))?.remotePath;
		remotePath = typeof value === "string" && value.startsWith("/") ? value : void 0;
	} catch {
		remotePath = void 0;
	}
	remoteMetaCache.set(mirrorRoot, {
		mtimeMs,
		remotePath
	});
	return remotePath;
}
/**
* The POSIX path segments of `target` relative to `base`, or undefined when
* `target` does not lie under `base`. Both are remote (POSIX) paths, so the
* comparison is case-SENSITIVE and separator handling is plain '/'.
*/
function relativeUnderPosix(base, target) {
	const normalize = (value) => value.replace(/\/+$/, "");
	const root = normalize(base);
	if (target === root) return "";
	if (!target.startsWith(`${root}/`)) return void 0;
	return target.slice(root.length + 1);
}
/**
* Reinterpret an already-absolute path in the namespace of one session.
*
* Windows treats `/foo` as rooted on the current drive, so `path.resolve()`
* turns it into e.g. `C:\\foo`. That is wrong for a session whose cwd is a
* WSL UNC path: in that namespace `/foo` means the distro's Linux `/foo`.
* Git Bash / MSYS adds another session namespace where `/c/x` means
* `C:\\x`. Project only those recognizable forms; drive paths, UNC paths,
* non-Windows hosts and other slash-rooted Windows paths keep their existing
* semantics.
*
* Further path checks belong to the caller after session-specific projection.
* It is equally wrong for a dsh-remote mirror session, whose cwd is a local
* directory (`...\\.dsh\\remote-workspaces\\<host>\\<workspace>`) standing in
* for a remote POSIX workspace: there `/srv/app/src/a.ts` means the mirrored
* file, not `C:\\srv\\app\\src\\a.ts` (which does not exist — the symptom is
* `ENOENT ... realpath 'C:\\Users\\...'`).
*
* Project only those unambiguous combinations onto the matching root; drive
* paths, UNC paths, ordinary Windows sessions and non-Windows hosts keep
* their existing semantics.
*
* What happens AFTER projection is the caller's business (the old workspace
* fence is gone; `resolveTarget` only normalizes). The important part for a
* WSL session is that `/tmp/x` is read as WSL `/tmp/x`, not silently
* redirected to `C:\\tmp\\x`. For a mirror session a remote path OUTSIDE the
* mirrored workspace (e.g. `/etc/hosts`) is deliberately left unprojected:
* it stays slash-rooted, `resolve()` then drive-roots it and the request
* fails as a missing local file — it is never mapped onto an unrelated file
* inside the mirror.
*/
function resolveSessionPath(cwd, target, platform = process.platform) {
	if (platform !== "win32" || !/^\/(?!\/)/.test(target)) return target;
	const normalizedCwd = cwd.replace(/\//g, "\\");
	const wsl = WSL_LOCALHOST_ROOT.exec(normalizedCwd);
	if (wsl !== null) {
		const distroRoot = `\\\\wsl.localhost\\${wsl[1]}`;
		const relative = target.slice(1).replace(/\//g, "\\");
		return win32.resolve(distroRoot, relative);
	}
	const mirror = REMOTE_MIRROR_ROOT.exec(normalizedCwd);
	if (mirror !== null) {
		const mirrorRoot = mirror[1];
		const remotePath = remotePathOf(mirrorRoot);
		if (remotePath !== void 0) {
			const relative = relativeUnderPosix(remotePath, target);
			if (relative !== void 0) return relative === "" ? win32.resolve(mirrorRoot) : win32.resolve(mirrorRoot, relative.replace(/\//g, "\\"));
		}
	}
	return resolveMsysDrivePath(target, platform);
}
/** Project a local MSYS drive path onto its Windows drive. */
function resolveMsysDrivePath(target, platform = process.platform) {
	if (platform !== "win32") return target;
	const drive = /^\/([a-z])\//i.exec(target)?.[1];
	if (drive === void 0) return target;
	return win32.resolve(`${drive.toUpperCase()}:\\`, target.slice(3).replace(/\//g, "\\"));
}
// src/host/git/git.ts
/** One git failure (stderr text as the message). */
var GitCommandError = class extends Error {
	code;
	command;
	constructor(message, code = "git-error", command) {
		super(message);
		this.code = code;
		this.command = command;
	}
};
/**
* git's CVE-2022-24765 guard (git ≥ 2.35.2) refuses to read a repository whose
* owner differs from the running user — the shape behind issue #690 is a
* root-run DSH over a site directory owned by `www`, where changing the owner
* is not an option. The refusal is per command and self-describing: git names
* the directory it refused, which is exactly what `safe.directory` takes.
* Answering it with `-c safe.directory=<dir>` therefore stays narrow — no
* config file is written, `*` is never used, and the next command faces the
* guard again.
*/
const DUBIOUS_OWNERSHIP = /dubious ownership/i;
/**
* The directory named by the refusal (`fatal: detected dubious ownership in
*  repository at '/srv/site'`).
*/
const REFUSED_REPOSITORY = /detected dubious ownership in repository at '([^']*)'/;
/**
* The repository path a dubious-ownership refusal names, or undefined when
*  the message carries no path (an older or reworded git) — the caller then
*  falls back to the cwd it already ran in.
*/
function refusedRepository(message) {
	const path = REFUSED_REPOSITORY.exec(message)?.[1];
	return path === void 0 || path === "" ? void 0 : path;
}
/**
* Child environment for every git call. `GIT_OPTIONAL_LOCKS=0` keeps the
*  read-only panel from taking write locks; `LC_ALL=C` keeps stdout AND stderr
*  stable, which is what makes the refused path above parseable.
*/
const GIT_ENV = {
	GIT_OPTIONAL_LOCKS: "0",
	LC_ALL: "C"
};
/**
* Hard ceiling on one git command's stdout. A runaway command — a whole-repo
* `diff` with no pathspec (the shape a repository with an unignored nested
* `node_modules` produced: 59 631 entries / 9.24 MB), a `show` of a generated
* file — must not be accumulated into an unbounded JS string. Exceeding it
* kills the child and rejects with the ordinary {@link GitCommandError} shape;
* callers that treat a git failure as "no answer" (the numstat sides, blame)
* keep their existing fallback.
*/
const GIT_OUTPUT_MAX_BYTES = 8388608;
/**
* `\\wsl.localhost\<distro>\<path>` — the cwd of a WSL workspace session as
* the Windows host sees it. The legacy `\\wsl$\<distro>\…` share and the
* forward-slash spelling (`//wsl.localhost/…`, which a POSIX-ish caller
* hands over) both name the same tree, so all three are accepted.
*
* Captures, in order: the share exactly as spelled (`wsl.localhost` or `wsl$`
* — {@link wslRootSpelling} has to give a path back on the SAME share), the
* distribution, and the distribution-side path.
*/
const WSL_UNC_ROOT = /^[/\\]{2}(wsl(?:\.localhost|\$))[/\\]([^/\\]+)(?:[/\\](.*))?$/i;
/**
* The distribution-side launch a UNC workspace cwd calls for, or undefined
* when the cwd is an ordinary Windows path.
*
* The git binary named on the Windows PATH is a Windows build, and running it
* against a `\\wsl.localhost` tree goes through the 9P file server one `stat`
* per worktree file: measured on a 3 102-file repository, `status` alone did
* not finish in 180 s, while the SAME argv inside the distribution answered in
* 0.47 s. Every command that walks the worktree (`status`, `diff --numstat`)
* therefore timed out, the panel retried, and the retries piled up as orphaned
* `git.exe` processes. Entering the distribution to run its own git removes
* the file server from the path entirely.
*/
function wslLaunch(cwd) {
	const match = WSL_UNC_ROOT.exec(cwd);
	if (match === null) return void 0;
	const distro = match[2];
	if (distro === void 0 || distro === "") return void 0;
	const rest = (match[3] ?? "").replace(/[/\\]+$/, "");
	return {
		distro,
		path: rest === "" ? "/" : `/${rest.replace(/[\\/]+/g, "/")}`
	};
}
/** Count the NUL bytes of one stdout chunk (the `-z` field separator). */
function countNulFields(chunk) {
	let count = 0;
	for (let at = chunk.indexOf(0); at !== -1; at = chunk.indexOf(0, at + 1)) count += 1;
	return count;
}
/**
* One spawn. `safe` directories ride in as per-invocation `safe.directory`
*  overrides (empty on the first attempt, so a healthy repository sees the
*  exact same argv it always did).
*/
function spawnGit(cwd, args, timeoutMs, safe, options = {}) {
	const full = [
		"-C",
		cwd,
		"--no-pager",
		"-c",
		"color.ui=false",
		"-c",
		"core.quotePath=false",
		...safe.flatMap((dir) => ["-c", `safe.directory=${dir}`]),
		...args
	];
	const maxBytes = options.maxBytes ?? GIT_OUTPUT_MAX_BYTES;
	const maxNulFields = options.maxNulFields;
	const launch = wslLaunch(cwd);
	return new Promise((resolvePromise, reject) => {
		const child = launch === void 0 ? spawn("git", full, {
			stdio: [
				"ignore",
				"pipe",
				"pipe"
			],
			windowsHide: true,
			env: {
				...process.env,
				...GIT_ENV
			}
		}) : spawn("wsl.exe", [
			"-d",
			launch.distro,
			"--cd",
			launch.path,
			"-e",
			"git",
			...full.slice(2)
		], {
			stdio: [
				"ignore",
				"pipe",
				"pipe"
			],
			windowsHide: true,
			env: {
				...process.env,
				...GIT_ENV,
				WSLENV: "LC_ALL:GIT_OPTIONAL_LOCKS"
			}
		});
		let stdout = "";
		let outBytes = 0;
		let outFields = 0;
		let stderr = "";
		let errBytes = 0;
		let fieldCapped = false;
		let byteCapped = false;
		const killTree = () => {
			try {
				child.stdout.destroy();
			} catch {}
			try {
				child.stderr.destroy();
			} catch {}
			child.kill("SIGKILL");
		};
		const timer = setTimeout(() => {
			killTree();
			reject(new GitCommandError(`git ${args[0] ?? ""} timed out after ${timeoutMs}ms`, "git-error", args.join(" ")));
		}, timeoutMs);
		child.stdout.on("data", (chunk) => {
			if (fieldCapped || byteCapped) return;
			stdout += chunk.toString("utf8");
			outBytes += chunk.length;
			if (outBytes > maxBytes) {
				byteCapped = true;
				killTree();
				reject(new GitCommandError(`git ${args[0] ?? ""} output exceeded ${maxBytes} bytes`, "git-error", args.join(" ")));
				return;
			}
			if (maxNulFields !== void 0) {
				outFields += countNulFields(chunk);
				if (outFields >= maxNulFields) {
					fieldCapped = true;
					killTree();
				}
			}
		});
		child.stderr.on("data", (chunk) => {
			if (byteCapped) return;
			stderr += chunk.toString("utf8");
			errBytes += chunk.length;
			if (errBytes > maxBytes) {
				byteCapped = true;
				killTree();
				reject(new GitCommandError(`git ${args[0] ?? ""} stderr exceeded ${maxBytes} bytes`, "git-error", args.join(" ")));
			}
		});
		child.on("error", (error) => {
			clearTimeout(timer);
			reject(new GitCommandError(`cannot run git: ${error.message}`, "git-error", args.join(" ")));
		});
		child.on("close", (code) => {
			clearTimeout(timer);
			if (fieldCapped || code === 0) resolvePromise(stdout);
			else reject(new GitCommandError(stderr.trim() || `git exited with ${String(code)}`, "git-error", args.join(" ")));
		});
	});
}
/**
* Run one git command; resolves with stdout, rejects with GitCommandError.
*
* A dubious-ownership refusal is retried ONCE with the refused repository
* (plus the cwd, which is the answer when the message named no path) trusted
* for that invocation only. Anything else — including a second refusal — is
* reported as-is, so a repository git cannot be talked into reading still
* surfaces its real error instead of a misleading "not a git repository".
*/
function runGit(cwd, args, timeoutMs = 3e4, options = {}) {
	return spawnGit(cwd, args, timeoutMs, [], options).catch((error) => {
		if (!(error instanceof GitCommandError) || !DUBIOUS_OWNERSHIP.test(error.message)) throw error;
		const refused = refusedRepository(error.message);
		return spawnGit(cwd, args, timeoutMs, refused === void 0 || refused === cwd ? [cwd] : [refused, cwd], options);
	});
}
// src/host/wire.ts
/** One API failure with its wire code and HTTP status. */
var SidebarError = class extends Error {
	code;
	status;
	meta;
	constructor(code, message, status = 400, meta, cause) {
		super(message, cause === void 0 ? void 0 : { cause });
		this.code = code;
		this.status = status;
		this.meta = meta;
	}
};
// src/host/fs/fs-read-error.ts
/**
* Convert a filesystem read failure into the message returned by sidebar routes.
* ENOENT stays readable without exposing Node's platform-specific error text.
*/
function fileReadError(path, error) {
	return new SidebarError("fs-error", (error instanceof Error ? error.code : void 0) === "ENOENT" ? `File not found: "${path}"` : `cannot read "${path}": ${error instanceof Error ? error.message : String(error)}`, 400);
}
// src/host/fs/text-encoding.ts
/**
* Text encoding detection/round-trip helpers for the host filesystem API.
*
* The editor transports JavaScript strings, but Windows script/config files
* are still commonly stored as the active ANSI code page (CP936/GBK) or
* UTF-16. Detect before decoding and re-detect the on-disk file before save
* so editing never silently converts an existing file to UTF-8.
*/
const UTF8_BOM = Buffer.from([
	239,
	187,
	191
]);
const UTF16LE_BOM = Buffer.from([255, 254]);
const UTF16BE_BOM = Buffer.from([254, 255]);
const UTF32LE_BOM = Buffer.from([
	255,
	254,
	0,
	0
]);
const UTF32BE_BOM = Buffer.from([
	0,
	0,
	254,
	255
]);
const ENCODING_SNIFF_LIMIT = 65536;
/**
* Sample the line-ending vote reads (characters, not bytes). Same window as
*  the host backend's `detectLineEndings`, so the plugin and the host reach the
*  same verdict about the same file.
*/
const EOL_SNIFF_LIMIT = 4096;
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });
const GBK_DECODER = new TextDecoder("gbk", { fatal: true });
const GB18030_DECODER = new TextDecoder("gb18030", { fatal: true });
const GB18030_LOOSE_DECODER = new TextDecoder("gb18030");
const GB18030_POINTERS = 1587600;
function startsWith(bytes, prefix) {
	if (bytes.length < prefix.length) return false;
	for (let i = 0; i < prefix.length; i += 1) if (bytes[i] !== prefix[i]) return false;
	return true;
}
function decodeUtf16(bytes, littleEndian) {
	const length = bytes.length - bytes.length % 2;
	const body = Buffer.from(bytes.subarray(0, length));
	if (!littleEndian) body.swap16();
	return body.toString("utf16le");
}
function encodeUtf16(text, littleEndian) {
	const body = Buffer.from(text, "utf16le");
	if (!littleEndian) body.swap16();
	return body;
}
function decodeUtf32(bytes, littleEndian) {
	const length = bytes.length - bytes.length % 4;
	let content = "";
	for (let offset = 0; offset < length; offset += 4) {
		const codePoint = littleEndian ? bytes.readUInt32LE(offset) : bytes.readUInt32BE(offset);
		content += codePoint <= 1114111 && !(codePoint >= 55296 && codePoint <= 57343) ? String.fromCodePoint(codePoint) : "�";
	}
	return content;
}
function encodeUtf32(text, littleEndian) {
	const codePoints = [...text].map((char) => char.codePointAt(0) ?? 65533);
	const body = Buffer.allocUnsafe(codePoints.length * 4);
	codePoints.forEach((codePoint, index) => {
		if (littleEndian) body.writeUInt32LE(codePoint, index * 4);
		else body.writeUInt32BE(codePoint, index * 4);
	});
	return body;
}
/**
* Whether one UTF-16 code unit is plausible as TEXT: tab / LF / CR, printable
* ASCII, or anything from U+00A0 up (letters, CJK, full-width punctuation)
* outside the surrogate range and the U+FFFE/FFFF tail. C0 controls other than
* whitespace, DEL and the whole C1 block never appear in text, while a 16-bit
* number stream spends a large share of its units exactly there.
*/
function isUtf16TextUnit(unit) {
	if (unit === 9 || unit === 10 || unit === 13) return true;
	if (unit >= 32 && unit <= 126) return true;
	if (unit >= 160 && unit <= 55295) return true;
	return unit >= 57344 && unit <= 65533;
}
/**
* Whether the lane sample reads as text in the given byte order: at least 90%
* of its code units must be text units ({@link isUtf16TextUnit}). A low
* amplitude 16-bit table sits far below that, real script/config text at or
* near 100%.
* @param bytes - the buffer (only the lane sample is read).
* @param pairs - how many code units to judge (the caller's lane window).
* @param littleEndian - the byte order of the candidate lane.
*/
function looksLikeUtf16Text(bytes, pairs, littleEndian) {
	if (pairs === 0) return false;
	let text = 0;
	for (let index = 0; index < pairs; index += 1) if (isUtf16TextUnit(littleEndian ? bytes[index * 2] | bytes[index * 2 + 1] << 8 : bytes[index * 2] << 8 | bytes[index * 2 + 1])) text += 1;
	return text * 10 >= pairs * 9;
}
/**
* Detect BOM-less UTF-16 from the NUL-byte lane typical of scripts/config.
*
* The lane alone is NOT enough: a raw 16-bit little-endian stream (a sample
* table, an audio buffer) leaves the high byte 0 for every value below 256 and
* matches it exactly. Its code units then land all over the C0/C1 control
* blocks instead of text, so the candidate must also read as text
* ({@link looksLikeUtf16Text}) — otherwise a binary file opened as an editable
* buffer, and a save rewrote it as UTF-16 (dropping the trailing byte of an
* odd-length file, which `decodeUtf16` truncates in the same way).
*/
function bomlessUtf16(bytes) {
	if (bytes.length < 4) return void 0;
	const pairs = Math.min(Math.floor(bytes.length / 2), 1024);
	let evenZeros = 0;
	let oddZeros = 0;
	for (let i = 0; i < pairs; i += 1) {
		if (bytes[i * 2] === 0) evenZeros += 1;
		if (bytes[i * 2 + 1] === 0) oddZeros += 1;
	}
	const minimumZeros = Math.max(2, Math.floor(pairs * .2));
	if (oddZeros >= minimumZeros && oddZeros >= evenZeros * 4 && looksLikeUtf16Text(bytes, pairs, true)) return "utf16le";
	if (evenZeros >= minimumZeros && evenZeros >= oddZeros * 4 && looksLikeUtf16Text(bytes, pairs, false)) return "utf16be";
}
function tryDecode(decoder, bytes) {
	try {
		return decoder.decode(bytes);
	} catch {
		return;
	}
}
/** Detect the GB18030 four-byte sequences that are outside the GBK subset. */
function hasGb18030FourByteSequence(bytes) {
	for (let i = 0; i + 3 < bytes.length; i += 1) {
		const b1 = bytes[i];
		const b2 = bytes[i + 1];
		const b3 = bytes[i + 2];
		const b4 = bytes[i + 3];
		if (b1 >= 129 && b1 <= 254 && b2 >= 48 && b2 <= 57 && b3 >= 129 && b3 <= 254 && b4 >= 48 && b4 <= 57) return true;
	}
	return false;
}
/**
* Whether a fatally-undecodable buffer fails only because the cap cut a
* multi-byte character in half.
*
* A capped read (`readLimit` here, {@link ENCODING_SNIFF_LIMIT} on the save
* side) may stop anywhere, and a partial CJK sequence is exactly what the
* GB18030 decoder below accepts: two trailing bytes of a three-byte character
* decode as one legacy glyph, so a >cap UTF-8 file used to come back as
* mojibake on open and could be saved back under the wrong encoding. The
* longest UTF-8 sequence is four bytes, so at most three are missing; the tail
* is a read artifact rather than file content, which leaves the prefix — the
* only bytes actually known — to decide the encoding.
*/
function hasIncompleteUtf8Tail(bytes) {
	for (let start = Math.max(0, bytes.length - 3); start < bytes.length; start += 1) {
		const lead = bytes[start];
		const size = lead >= 240 && lead <= 244 ? 4 : lead >= 224 && lead <= 239 ? 3 : lead >= 194 && lead <= 223 ? 2 : 0;
		if (size === 0 || start + size <= bytes.length) continue;
		let incomplete = true;
		for (let i = start + 1; i < bytes.length; i += 1) {
			const trail = bytes[i];
			if (trail < 128 || trail > 191) {
				incomplete = false;
				break;
			}
		}
		if (incomplete && tryDecode(UTF8_DECODER, bytes.subarray(0, start)) !== void 0) return true;
	}
	return false;
}
/**
* Decode a text buffer, or `null` when it looks binary (NUL-bearing and not
* UTF-16/32). `truncated` says the buffer is a prefix of a larger file, which
* lets a read cap cut mid-character without flipping the detected encoding.
*/
function decodeTextBytes(bytes, truncated = false) {
	if (startsWith(bytes, UTF32LE_BOM)) return {
		content: decodeUtf32(bytes.subarray(4), true),
		encoding: "utf32le-bom"
	};
	if (startsWith(bytes, UTF32BE_BOM)) return {
		content: decodeUtf32(bytes.subarray(4), false),
		encoding: "utf32be-bom"
	};
	if (startsWith(bytes, UTF8_BOM)) return {
		content: bytes.subarray(3).toString("utf8"),
		encoding: "utf8-bom"
	};
	if (startsWith(bytes, UTF16LE_BOM)) return {
		content: decodeUtf16(bytes.subarray(2), true),
		encoding: "utf16le-bom"
	};
	if (startsWith(bytes, UTF16BE_BOM)) return {
		content: decodeUtf16(bytes.subarray(2), false),
		encoding: "utf16be-bom"
	};
	const utf16 = bomlessUtf16(bytes);
	if (utf16 !== void 0) return {
		content: decodeUtf16(bytes, utf16 === "utf16le"),
		encoding: utf16
	};
	if (bytes.includes(0)) return null;
	const utf8 = tryDecode(UTF8_DECODER, bytes);
	if (utf8 !== void 0) return {
		content: utf8,
		encoding: "utf8"
	};
	if (truncated && hasIncompleteUtf8Tail(bytes)) return {
		content: bytes.toString("utf8"),
		encoding: "utf8"
	};
	const gb18030 = tryDecode(GB18030_DECODER, bytes);
	if (gb18030 !== void 0 && hasGb18030FourByteSequence(bytes)) return {
		content: gb18030,
		encoding: "gb18030"
	};
	const gbk = tryDecode(GBK_DECODER, bytes);
	if (gbk !== void 0) return {
		content: gbk,
		encoding: "gbk"
	};
	if (gb18030 !== void 0) return {
		content: gb18030,
		encoding: "gb18030"
	};
	return {
		content: bytes.toString("utf8"),
		encoding: "utf8"
	};
}
/**
* Whether an encoding stores one character as a fixed-width code unit, and
* whether that unit is little-endian. `1` covers every byte-oriented encoding
* (UTF-8, GBK, GB18030), where a `\n` byte is unambiguous.
*/
function unitWidth(encoding) {
	if (encoding === "utf16le" || encoding === "utf16le-bom" || encoding === "utf16be" || encoding === "utf16be-bom") return 2;
	if (encoding === "utf32le-bom" || encoding === "utf32be-bom") return 4;
	return 1;
}
/**
* Whether one byte is a whole character or part of one.
*
* The paged reader needs exactly this distinction and nothing finer: a
* byte-oriented encoding can be re-sniffed per window safely (a pure-ASCII
* window of a GBK document decodes identically either way), while a wide
* encoding is a property of the FILE and must not be re-litigated by a window
* that happens to contain no NUL bytes.
*
* @param encoding - an encoding a window detected.
* @returns true for UTF-16 / UTF-32 in either byte order.
*/
function isWideEncoding(encoding) {
	return unitWidth(encoding) !== 1;
}
/** Whether a fixed-width encoding is little-endian. */
function unitLittleEndian(encoding) {
	return encoding === "utf16le" || encoding === "utf16le-bom" || encoding === "utf32le-bom";
}
/**
* The byte offset just past the LAST complete line break in `bytes`, or `-1`
* when the window holds none.
*
* A byte-oriented search would be wrong for the wide encodings: in UTF-16LE the
* low byte of U+0A41 is `0x0A`, so a naive `lastIndexOf(0x0A)` cuts a character
* in half. The search therefore only accepts a `0x0A` sitting in the unit
* position a U+000A code point would occupy — the first byte of a little-endian
* unit, the last byte of a big-endian one — and reports the end of that unit.
*
* @param bytes - the window just read.
* @param encoding - the encoding {@link decodeTextAs} will use for it.
* @returns an offset into `bytes`, or `-1` when the window has no line break.
*/
function lastLineBreakEnd(bytes, encoding) {
	const width = unitWidth(encoding);
	const littleEndian = unitLittleEndian(encoding);
	for (let index = bytes.length - 1; index >= 0; index -= 1) {
		if (bytes[index] !== 10) continue;
		if (width === 1) return index + 1;
		if ((littleEndian ? index % width : width - 1 - index % width) !== 0) continue;
		return littleEndian ? index + width : index + 1;
	}
	return -1;
}
/**
* Decode a buffer UNDER A KNOWN ENCODING, without sniffing.
*
* {@link decodeTextBytes} answers "what is this file?" from the bytes alone,
* which is the wrong question for the second page of a paged read: a page that
* happens to be pure ASCII sniffs as UTF-8 while a GBK page of the same
* document sniffs as GBK, and concatenating the two yields mojibake. The paged
* reader sniffs once and decodes every later window with this.
*
* BOM handling stays with the caller: `*-bom` encodings describe the file's
* first bytes, so a caller reading from a non-zero offset should pass the
* BOM-less spelling (`utf8` / `utf16le` / `utf16be`).
*
* @param bytes - the window to decode (already known to be text).
* @param encoding - the encoding the first window established.
* @returns the decoded text; undecodable bytes fall back to UTF-8, matching
*  {@link decodeTextBytes}'s replacement-character behavior.
*/
function decodeTextAs(bytes, encoding) {
	switch (encoding) {
		case "utf8":
		case "utf8-bom": return tryDecode(UTF8_DECODER, bytes) ?? bytes.toString("utf8");
		case "utf16le":
		case "utf16le-bom": return decodeUtf16(bytes, true);
		case "utf16be":
		case "utf16be-bom": return decodeUtf16(bytes, false);
		case "utf32le-bom": return decodeUtf32(bytes, true);
		case "utf32be-bom": return decodeUtf32(bytes, false);
		case "gbk": return tryDecode(GBK_DECODER, bytes) ?? bytes.toString("utf8");
		case "gb18030": return tryDecode(GB18030_DECODER, bytes) ?? bytes.toString("utf8");
	}
}
let gbkEncodeMap;
function getGbkEncodeMap() {
	if (gbkEncodeMap !== void 0) return gbkEncodeMap;
	const map = /* @__PURE__ */ new Map();
	for (let byte = 0; byte <= 127; byte += 1) map.set(String.fromCharCode(byte), byte);
	map.set("€", 41699);
	for (let lead = 129; lead <= 254; lead += 1) for (let trail = 64; trail <= 254; trail += 1) {
		if (trail === 127) continue;
		const char = tryDecode(GBK_DECODER, Uint8Array.of(lead, trail));
		if (char !== void 0 && [...char].length === 1 && !map.has(char)) map.set(char, lead << 8 | trail);
	}
	gbkEncodeMap = map;
	return map;
}
function gb18030PointerBytes(pointer) {
	let value = pointer;
	const fourth = value % 10;
	value = Math.floor(value / 10);
	const third = value % 126;
	value = Math.floor(value / 126);
	const second = value % 10;
	value = Math.floor(value / 10);
	return [
		value + 129,
		second + 48,
		third + 129,
		fourth + 48
	];
}
const gb18030PointerCache = /* @__PURE__ */ new Map();
function resolveGb18030Pointers(chars) {
	const pending = new Set([...chars].filter((char) => !gb18030PointerCache.has(char)));
	if (pending.size === 0) return;
	const bytes = Buffer.allocUnsafe(GB18030_POINTERS * 4);
	for (let pointer = 0; pointer < GB18030_POINTERS; pointer += 1) bytes.set(gb18030PointerBytes(pointer), pointer * 4);
	const decoded = GB18030_LOOSE_DECODER.decode(bytes);
	let pointer = 0;
	for (const char of decoded) {
		if (char !== "�" && pending.has(char)) {
			gb18030PointerCache.set(char, pointer);
			pending.delete(char);
			if (pending.size === 0) break;
		}
		pointer += 1;
	}
	if (pending.size > 0) throw new RangeError(`text contains characters not representable in GB18030: ${JSON.stringify([...pending])}`);
}
function encodeLegacy(text, gb18030) {
	const map = getGbkEncodeMap();
	const chars = [...text];
	if (gb18030) resolveGb18030Pointers(new Set(chars.filter((char) => !map.has(char))));
	const bytes = [];
	for (const char of chars) {
		const gbk = map.get(char);
		if (gbk !== void 0) {
			if (gbk <= 255) bytes.push(gbk);
			else bytes.push(gbk >> 8, gbk & 255);
			continue;
		}
		if (!gb18030) throw new RangeError(`text contains a character not representable in GBK: ${JSON.stringify(char)}`);
		const pointer = gb18030PointerCache.get(char);
		if (pointer === void 0) throw new RangeError(`text contains a character not representable in GB18030: ${JSON.stringify(char)}`);
		bytes.push(...gb18030PointerBytes(pointer));
	}
	return Buffer.from(bytes);
}
function encodeText(text, encoding) {
	switch (encoding) {
		case "utf8": return Buffer.from(text, "utf8");
		case "utf8-bom": return Buffer.concat([UTF8_BOM, Buffer.from(text, "utf8")]);
		case "utf16le": return encodeUtf16(text, true);
		case "utf16le-bom": return Buffer.concat([UTF16LE_BOM, encodeUtf16(text, true)]);
		case "utf16be": return encodeUtf16(text, false);
		case "utf16be-bom": return Buffer.concat([UTF16BE_BOM, encodeUtf16(text, false)]);
		case "utf32le-bom": return Buffer.concat([UTF32LE_BOM, encodeUtf32(text, true)]);
		case "utf32be-bom": return Buffer.concat([UTF32BE_BOM, encodeUtf32(text, false)]);
		case "gbk": return encodeLegacy(text, false);
		case "gb18030": return encodeLegacy(text, true);
	}
}
/**
* Majority vote over the leading {@link EOL_SNIFF_LIMIT} characters: CRLF wins
* only when the CRLF pairs outnumber the bare LFs. A file with a single trailing
* CRLF among many LF lines therefore reads as LF, and a `\r`-only (classic Mac)
* file reads as LF without its bytes being touched — both the same verdict the
* host backend reaches, so a plugin save and a model `edit` agree.
*/
function detectEol(text) {
	const sample = text.slice(0, EOL_SNIFF_LIMIT);
	const crlf = sample.split("\r\n").length - 1;
	return crlf > sample.split("\n").length - 1 - crlf ? "crlf" : "lf";
}
/**
* Convert the editor's LF document back to the file's own style before
* encoding. CRLF content is normalized first (unlike a naive `split('\n').join`
* this can never turn an existing pair into `\r\r\n`) — the same guard the host
* backend's `restoreLineEndings` documents. Everything else, including a lone
* `\r`, is passed through untouched.
*/
function restoreEol(text, eol) {
	if (eol === "lf") return text;
	return text.replaceAll("\r\n", "\n").split("\n").join("\r\n");
}
/**
* Detect the on-disk format a save has to round-trip: byte encoding AND line
* endings, from one sniff read. Called before the temp write on every save, so
* the editor never silently converts GBK / UTF-16 / BOM'd UTF-8 bytes — nor a
* CRLF file to LF, which for a one-line edit would land as a whole-file diff
* (#871). A missing file yields UTF-8 + LF (see the comment below).
*/
async function fileFormatOf(path) {
	let handle;
	try {
		handle = await open(path, "r");
	} catch (error) {
		if (error.code === "ENOENT") return {
			encoding: "utf8",
			eol: "lf"
		};
		throw error;
	}
	try {
		const info = await handle.stat();
		const truncated = info.size > ENCODING_SNIFF_LIMIT;
		const bytes = Buffer.alloc(Math.min(info.size, ENCODING_SNIFF_LIMIT));
		const { bytesRead } = await handle.read(bytes, 0, bytes.length, 0);
		const decoded = decodeTextBytes(bytes.subarray(0, bytesRead), truncated);
		return {
			encoding: decoded?.encoding ?? "utf8",
			eol: decoded === null ? "lf" : detectEol(decoded.content)
		};
	} finally {
		await handle.close();
	}
}
// src/host/fs/fs-read.ts
/**
* Whole-file and paged text reads for the host filesystem API.
*
* Extracted verbatim from the `/sidebar` route module so the clue local-file
* source can reuse the EXACT same read semantics (binary sniffing, editable
* threshold, line-aligned pages, one locked wide encoding per file) instead of
* growing a second implementation that could drift. `src/index.ts` imports
* these back for `fs.read` / `fs.readPage`; behaviour is unchanged.
*
* Host-half only: imports `node:fs`, hence never reachable from the browser
* bundle.
*/
/** How many leading bytes a binary read returns for client-side detect sniffing. */
const READ_HEAD_LIMIT = 4096;
/**
* Read one file for the editor host.
*
* Three outcomes, and the size policy is deliberately about EDITING rather
* than about transfer:
*
* - at or below {@link MAX_EDITABLE_BYTES}: the whole document (or the binary
*   verdict + a 4 KiB sniff head);
* - above it: `too-large` (reason `size`), carrying only the 4 KiB head;
* - at or below it, but with a line at or above `MAX_EDITABLE_LINE_CHARS` in
*   the document head: also `too-large`, with reason `line` (#1165). CodeMirror
*   virtualizes by line, so one line of a few hundred KB is laid out in one
*   frame and hangs the renderer — the explicit probe is what keeps such a
*   document out of the edit buffer even though it passes the byte limit.
*
* Every `too-large` carries only the 4 KiB head. The client answers it with
* the read-only paged preview, and the head still lets a `detect`-based
* third-party viewer claim the file — which is also what keeps the binary
* path (images, office documents) intact for a file of any size.
*
* There is no truncation outcome any more. The old capped read handed the
* editor a partial document it could neither trust nor save (issue #732);
* "too big to edit" is now its own state instead of a quietly damaged one.
*
* Text encoding is detected before the NUL-based binary verdict, so UTF-16 /
* UTF-32 / GBK text stays text.
*/
async function readText(path) {
	const info = await stat(path).catch((error) => {
		throw fileReadError(path, error);
	});
	if (info.isDirectory()) throw new SidebarError("fs-directory", `"${path}" is a directory`, 400);
	const size = info.size;
	const oversized = size > MAX_EDITABLE_BYTES;
	const handle = await open(path, "r").catch((error) => {
		throw fileReadError(path, error);
	});
	try {
		const window = oversized ? READ_HEAD_LIMIT : size;
		const buffer = Buffer.alloc(window);
		const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
		const slice = buffer.subarray(0, bytesRead);
		const decoded = decodeTextBytes(slice, oversized);
		if (decoded === null) return {
			kind: "binary",
			size,
			mtimeMs: info.mtimeMs,
			head: slice.subarray(0, Math.min(slice.length, READ_HEAD_LIMIT)).toString("base64")
		};
		if (oversized) return {
			kind: "too-large",
			size,
			mtimeMs: info.mtimeMs,
			head: slice.toString("base64"),
			reason: "size"
		};
		if (hasOverlongLine(decoded.content)) return {
			kind: "too-large",
			size,
			mtimeMs: info.mtimeMs,
			head: slice.subarray(0, Math.min(slice.length, READ_HEAD_LIMIT)).toString("base64"),
			reason: "line"
		};
		return {
			kind: "text",
			content: decoded.content,
			size,
			mtimeMs: info.mtimeMs
		};
	} finally {
		await handle.close();
	}
}
/**
* The WIDE encoding a file was found to use, per (path, size, mtime) triple.
*
* Only wide encodings (UTF-16/UTF-32) are memoized, and that is the whole
* point: a page window that happens to contain no NUL bytes cannot tell wide
* text from byte-oriented text, so a later window of a UTF-16 document must
* not be allowed to re-decide. Byte-oriented encodings (UTF-8 / GBK / GB18030)
* are deliberately NOT memoized — a long ASCII prefix sniffs as UTF-8 while a
* later GBK window sniffs as GBK, and decoding each window on its own terms is
* what recovers the right text for both. (That is safe because pages are
* line-aligned: 0x0A can be neither a UTF-8 continuation byte nor a GBK trail
* byte, so a window boundary never splits a character.)
*
* The size+mtime in the key drops the entry the moment the file changes.
*/
const wideEncodingCache = /* @__PURE__ */ new Map();
/** Bound on {@link wideEncodingCache} (a paged read is a handful of entries). */
const PAGE_ENCODING_CACHE_MAX = 64;
/**
* Read one byte window of a text file, trimmed back to the last newline so a
* page is a whole number of lines — and, for a JSONL file, a whole number of
* records.
*
* A window with no newline at all (one line longer than {@link PAGE_BYTES}) is
* returned untrimmed: the client stitches consecutive pages back together and
* gives up on a single record past its own bound.
*
* @param path - absolute, already resolved path.
* @param offset - byte offset to start at (`0` for the first page).
* @throws {SidebarError} fs-error for an unreadable path or a bad offset.
*/
async function readPage(path, offset) {
	const info = await stat(path).catch((error) => {
		throw fileReadError(path, error);
	});
	if (info.isDirectory()) throw new SidebarError("fs-directory", `"${path}" is a directory`, 400);
	const size = info.size;
	if (offset >= size) return {
		kind: "text",
		text: "",
		offset,
		nextOffset: size,
		eof: true,
		size,
		mtimeMs: info.mtimeMs,
		encoding: "utf8"
	};
	const handle = await open(path, "r").catch((error) => {
		throw fileReadError(path, error);
	});
	try {
		const length = Math.min(PAGE_BYTES, size - offset);
		const buffer = Buffer.alloc(length);
		const { bytesRead } = await handle.read(buffer, 0, length, offset);
		let slice = buffer.subarray(0, bytesRead);
		let nextOffset = offset + bytesRead;
		const cacheKey = `${path}\u0000${size}\u0000${info.mtimeMs}`;
		const locked = wideEncodingCache.get(cacheKey);
		let decoded = decodeTextBytes(slice, true);
		if (nextOffset < size) {
			const lastBreak = lastLineBreakEnd(slice, locked ?? decoded?.encoding ?? "utf8");
			if (lastBreak >= 0 && lastBreak < slice.length) {
				slice = slice.subarray(0, lastBreak);
				nextOffset = offset + lastBreak;
				decoded = decodeTextBytes(slice, true);
			}
		}
		let encoding;
		let text;
		if (locked !== void 0) {
			encoding = locked;
			text = offset === 0 && decoded !== null ? decoded.content : decodeTextAs(slice, locked);
		} else {
			encoding = decoded?.encoding ?? "utf8";
			text = decoded?.content ?? decodeTextAs(slice, "utf8");
			if (decoded !== null && isWideEncoding(decoded.encoding)) {
				if (wideEncodingCache.size >= PAGE_ENCODING_CACHE_MAX) {
					const oldest = wideEncodingCache.keys().next();
					if (!oldest.done) wideEncodingCache.delete(oldest.value);
				}
				wideEncodingCache.set(cacheKey, decoded.encoding);
			}
		}
		return {
			kind: "text",
			text,
			offset,
			nextOffset,
			eof: nextOffset >= size,
			size,
			mtimeMs: info.mtimeMs,
			encoding
		};
	} finally {
		await handle.close();
	}
}
// src/host/fs/fs-tree.ts
/**
* Single-level directory listing for the sidebar explorer.
*
* The hot path here IS the explorer's latency budget, so the implementation is
* deliberately allocation-shy: one `readdir(withFileTypes)` call (no
* `opendir` stream), rows built only for the capped slice, paths composed by
* string concatenation, and a hand-rolled case-insensitive sort (see
* {@link compareEntries} — `localeCompare` alone costs ~15ms/10k rows, ~40x
* the whole listing budget). A short TTL cache ({@link DIRECTORY_CACHE_TTL_MS})
* absorbs the repeat listings a tree view makes on every re-render.
*
* Row semantics are unchanged: directories first, case-insensitive name order
* with a deterministic tie-break, POSIX-hidden entries flagged for dimming,
* symlinks stat'ed once so a link to a directory expands like a directory and
* a dangling one is flagged broken. Directory rows additionally get one
* bounded read of their own level to mark singleton-dir chains (`compact`)
* for the explorer's breadcrumb folding.
*/
/**
* Directory-first, case-insensitive name ordering (VSCode explorer order).
*
* `toLowerCase()` + code-point comparison instead of `localeCompare`: measured
* at ~0.35ms/10k rows against ~14.6ms for the collator, and the tie-break on
* the ORIGINAL name keeps the order total and deterministic for names that
* only differ in case (`A` before `a`).
*/
function compareEntries(a, b) {
	if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
	const la = a.name.toLowerCase();
	const lb = b.name.toLowerCase();
	if (la !== lb) return la < lb ? -1 : 1;
	if (a.name === b.name) return 0;
	return a.name < b.name ? -1 : 1;
}
/** How many symlink target stats run in flight during one level listing. */
const SYMLINK_PROBE_CONCURRENCY = 32;
/**
* The level cache, keyed by `"<absoluteDir>\0<cap>\0<excludeKey>"`.
*
* Keyed by ABSOLUTE PATH, not by session: a listing is a pure function of the
* path plus the cap AND the exclude pattern set, and its rows already carry
* absolute paths, so sharing an entry between two sessions that read the same
* directory is correct (and desirable — one directory read serves both).
* Nothing session-scoped is stored, so no session's data can leak into
* another's listing.
*
* The exclude set is part of the key, never ambient host state: a listing
* filtered by one pattern list must never be served to a request carrying
* another (the user's edit must show up on the next read, and the pattern list
* travels WITH the request — see {@link ExcludeMatcher.key}).
*/
const directoryCache = /* @__PURE__ */ new Map();
/** Cache key of one level read. */
function cacheKey(path, maxEntries, exclude) {
	return `${path}\0${maxEntries}\0${exclude?.key ?? ""}`;
}
/**
* Drop the cached level(s) for one directory (and, when called with no
* argument, everything). Writers call this after any mutation: `fs.write`,
* `fs.rename`, `fs.remove`, `fs.mkdir`, the upload route and the fs-watch
* notifier all funnel here, so a stale level is never served past the write
* that changed it.
* @param path - absolute (or session-relative) directory to invalidate; absent
*  clears the whole cache.
*/
function invalidateDirectoryCache(path) {
	if (path === void 0) {
		directoryCache.clear();
		return;
	}
	const prefix = `${resolve(path)}\0`;
	for (const key of directoryCache.keys()) if (key.startsWith(prefix)) directoryCache.delete(key);
}
/** Max entries tracked in the TTL cache before the oldest are evicted. */
const DIRECTORY_CACHE_MAX = 512;
/** Read one level through the cache when it is fresh. */
async function listDirectoryCached(path, maxEntries, exclude, gate) {
	const key = cacheKey(path, maxEntries, exclude);
	const now = Date.now();
	const hit = directoryCache.get(key);
	if (hit !== void 0 && now - hit.at < 1500) return hit.listing;
	const listing = await readDirectory(path, maxEntries, exclude, gate);
	if (directoryCache.size >= DIRECTORY_CACHE_MAX) {
		const oldest = directoryCache.keys().next().value;
		if (oldest !== void 0) directoryCache.delete(oldest);
	}
	directoryCache.set(key, {
		at: now,
		listing
	});
	return listing;
}
/**
* List one directory level (cached for {@link DIRECTORY_CACHE_TTL_MS}).
* @param path - absolute directory path.
* @param maxEntries - row bound of one level (extra rows flag `truncated`).
* @param exclude - compiled exclude-pattern probe (the explorerExclude pref):
*  matched entries are dropped from the listing AND the singleton fold probe,
*  so they never render nor block a breadcrumb fold.
* @param gate - optional shared probe budget; a batch listing many levels
*  passes ONE gate ({@link createProbeGate}) so the per-level probe bounds do
*  not multiply. Cache hits never touch it.
* @returns the sorted listing.
* @throws {SidebarError} fs-error when the level is unreadable or not a directory.
*/
async function listDirectory(path, maxEntries = 1e3, exclude, gate) {
	return await listDirectoryCached(path, maxEntries, exclude, gate);
}
/** Read one level straight from the filesystem (the cache's slow path). */
async function readDirectory(path, maxEntries, exclude, gate) {
	let dirents;
	try {
		dirents = await readdir(path, { withFileTypes: true });
	} catch (error) {
		throw new SidebarError("fs-error", `cannot list "${path}": ${messageOf(error)}`, 400);
	}
	const prefix = path.endsWith(sep) ? path : `${path}${sep}`;
	const visible = exclude === void 0 ? dirents : dirents.filter((dirent) => !exclude(`${prefix}${dirent.name}`, dirent.name));
	const truncated = visible.length > maxEntries;
	const kept = truncated ? visible.slice(0, maxEntries) : visible;
	const rows = new Array(kept.length);
	for (let index = 0; index < kept.length; index += 1) {
		const dirent = kept[index];
		rows[index] = {
			name: dirent.name,
			path: `${prefix}${dirent.name}`,
			isDir: dirent.isDirectory(),
			isSymlink: dirent.isSymbolicLink(),
			broken: false,
			hidden: dirent.name.startsWith(".")
		};
	}
	await probeSymlinkTargets(rows, gate);
	if (!truncated) await probeCompactRows(rows, exclude, gate);
	rows.sort(compareEntries);
	return {
		path,
		entries: rows,
		truncated
	};
}
/**
* Visit every row with at most `concurrency` visitors in flight, in row order.
* Both probes below spend one await per row (a network stat, an opendir) on a
* level that can hold thousands of rows, so the bound has to exist — and be
* shared, or the two probes drift into two different ones.
*/
async function forEachRow(rows, concurrency, visit) {
	let next = 0;
	const workers = Array.from({ length: Math.min(concurrency, rows.length) }, async () => {
		for (;;) {
			const index = next;
			next += 1;
			if (index >= rows.length) return;
			await visit(rows[index]);
		}
	});
	await Promise.all(workers);
}
/**
* Run one FILESYSTEM probe under the request's budget.
*
* The slot is taken here, around the syscall, not around the row visit: a row
* the visitor skips without touching the filesystem must not spend budget.
* @param gate - the request's gate, or absent for an unbounded probe.
* @param task - the probe operation.
* @returns the probe's own result.
*/
function runProbe(gate, task) {
	return gate === void 0 ? task() : gate.run(task);
}
/** Probe each symlink row's target once (bounded concurrency, order-preserving). */
async function probeSymlinkTargets(rows, gate, concurrency = SYMLINK_PROBE_CONCURRENCY) {
	await forEachRow(rows, concurrency, async (row) => {
		if (!row.isSymlink) return;
		const info = await runProbe(gate, () => stat(row.path)).catch(() => void 0);
		row.isDir = info !== void 0 ? info.isDirectory() : row.isDir;
		row.broken = info === void 0;
	});
}
/** How many compact probes run in flight during one level listing. */
const COMPACT_PROBE_CONCURRENCY = 32;
/**
* How many children of ONE level are probed for the singleton fold mark.
*
* Folding is decorative — it decides whether a row renders as `a/b/c` instead
* of three rows — so a wide level must not pay one `opendir` per directory row:
* a cold listing of a 100-directory level issued 100 syscalls to decorate rows
* the user may never look at. Past this many ELIGIBLE directory rows the
* remaining rows are simply left unmarked (an un-folded listing), in row order.
*/
const COMPACT_PROBE_MAX = 32;
/**
* Mark each directory row whose contents are EXACTLY one non-symlink child
* (`compact`), so the explorer can fold singleton chains into one breadcrumb
* row. The terminal link (sole FILE child) is marked too: the client
* preloads marked levels to stabilize the fold label before expansion.
* Bounded concurrency like the symlink probe: each probe is one opendir + up
* to two dirent reads, so a directory-heavy level stays responsive. A shared
* {@link ProbeGate} also keeps a whole batch's levels within one probe budget,
* and at most {@link COMPACT_PROBE_MAX} rows of one level are probed at all.
* Probe failures (unreadable child level) leave the row unmarked — it simply
* does not fold.
*/
async function probeCompactRows(rows, exclude, gate, concurrency = COMPACT_PROBE_CONCURRENCY) {
	let probed = 0;
	await forEachRow(rows, concurrency, async (row) => {
		if (!row.isDir || row.broken) return;
		if (probed >= COMPACT_PROBE_MAX) return;
		probed += 1;
		if (await runProbe(gate, () => hasSingletonChild(row.path, exclude))) row.compact = true;
	});
}
/**
* Whether `dir` holds exactly one EFFECTIVE entry (POSIX-hidden entries —
* dot-prefixed, e.g. macOS's `.DS_Store` — don't count, and neither do
* entries the user's exclude list removes) and that entry is NOT a symlink.
* Symlink children never qualify: the client's fold chain follows `compact`
* links eagerly, and a self-referential link would otherwise fold forever.
* Hidden/excluded entries never qualify either: the client walks chains
* with the same filters, so a fold never hides a visible row — the user's
* "show hidden files" switch only affects rendering, never the fold itself.
*/
async function hasSingletonChild(dir, exclude) {
	let level;
	try {
		level = await opendir(dir);
		let only = null;
		for (;;) {
			const entry = await level.read();
			if (entry === null) break;
			if (entry.name.startsWith(".")) continue;
			if (exclude !== void 0 && exclude(`${dir}${sep}${entry.name}`, entry.name)) continue;
			if (only !== null) return false;
			only = entry;
		}
		return only !== null && !only.isSymbolicLink();
	} catch {
		return false;
	} finally {
		await level?.close().catch(() => void 0);
	}
}
/**
* Normalize a caller-supplied path to an absolute, resolved path or throw
* fs-error. `path.isAbsolute()` is the OS's own notion of absolute: POSIX
* roots (`/...`), Windows drive letters (`C:\...`) and — on win32 — UNC
* network shares (`\\server\share\...`); drive-relative forms (`C:foo`)
* stay rejected.
*/
function requireAbsolute(path) {
	if (!isAbsolute(path)) throw new SidebarError("fs-error", `"${path}" is not an absolute path`, 400);
	return resolve(path);
}
/** Message text of an unknown thrown value. */
function messageOf(error) {
	return error instanceof Error ? error.message : String(error);
}
// src/host/fs/path-security.ts
/**
* Lexical path resolution for the sidebar's filesystem routes.
*
* ⚠️ **This module no longer enforces workspace containment.** It used to
* canonicalize through `realpath` and reject anything outside the session
* workspace; the user asked for that guard to be removed, so the sidebar fs
* routes now reach any path the HOST USER can reach, bounded only by OS
* permissions (and by the browser-trust fence on the routes themselves).
*
* What remains is the part every caller still needs: turn the client's
* (possibly session-relative) target into one absolute, lexically-normalized
* path. `resolveSessionPath` joins it under the session cwd, `resolve()`
* collapses `.` / `..` segments, and {@link requireAbsolute} rejects
* non-absolute input. No `realpath`, no containment guard, no 403.
*
* Kept as one module so the call sites read the same way they did with the
* fence: the change is the SEMANTICS — "resolve" rather than "guard".
*/
/**
* The single resolution primitive: session-relative targets resolve under the
* session cwd, absolute targets stay absolute, and the result is `resolve()`d
* (lexical `..` collapse). Throws fs-error for a non-absolute result.
*/
function resolveTarget(cwd, target) {
	const homeExpanded = target === "~" || target.startsWith("~/") || target.startsWith("~\\") ? join(homedir(), target.slice(1)) : target;
	return requireAbsolute(resolveSessionPath(cwd, isAbsolute(homeExpanded) ? homeExpanded : join(cwd, homeExpanded)));
}
// src/host/fs/search-debug.ts
/**
* Gated debug instrumentation for the fs.search engine pipeline (host half).
* Off by default: with DSH_SEARCH_DEBUG unset nothing is logged, nothing
* touches the disk, and no console output is emitted. Setting
* `DSH_SEARCH_DEBUG=1` in the dsh web environment appends one line per
* probe/search/engine-failure to `<config-dir>/search-debug.log` and mirrors
* it to the host console.
*
* The log file lives under $DSH_HOME (the DSH config dir) when set, exactly
* like pty-deps.ts resolves it; otherwise it falls back to `~/.dsh`. A
* missing/unwritable log dir must never break a search — write errors are
* swallowed.
*
* The flag is read once at module load: toggling it requires restarting the
* host, the same as any other host-side change.
*/
const SEARCH_DEBUG = process.env.DSH_SEARCH_DEBUG === "1";
const LOG_FILE = join(process.env.DSH_HOME !== void 0 && process.env.DSH_HOME.trim() !== "" ? process.env.DSH_HOME : join(homedir(), ".dsh"), "search-debug.log");
/** Append one debug line (gated; no-op unless DSH_SEARCH_DEBUG=1). */
function debugLog(msg) {
	if (!SEARCH_DEBUG) return;
	try {
		appendFileSync(LOG_FILE, `[${(/* @__PURE__ */ new Date()).toISOString()}] ${msg}\n`);
	} catch {}
	console.log(msg);
}
// src/host/fs/search-engines.ts
/**
* Optional native search engines (fd / ripgrep) behind the editor's file-name
* search (fs.search). The probe runs lazily once per process: each candidate
* binary is verified with `--version` under a 500ms budget so a dead path is
* never used. Engine stdout streams are always capped (fd's --max-results
* included; rg is capped by killing the child).
*
* Engine output is normalized to the walk contract (see fs-search.ts):
* root-relative, '/'-separated paths, case-insensitive NAME matching, sorted
* by the caller, plus the directory/file split the client needs. fd reports
* directories natively (`--type d`); rg --files reports files only, so
* `deriveRgMatches` turns a matching path segment into the directory hit the
* walk would have reported — the one real gap left is an EMPTY directory
* whose name matches (no file path carries it, so rg cannot see it; fd and
* the walk both report it).
*
* Repeated consecutive failures disable that engine (a broken binary must not
* slow every later search); a single bad query or a timeout only degrades THAT
* one search, and a timeout breaks the failure streak. A disabled engine is
* retried after a cooldown — a transient cause (a replaced binary, one EMFILE
* burst) must not cost the fast path for the rest of the session — and a
* success recovers it immediately. Hooks are swappable for tests
* (setEngineHooks).
*/
const PROBE_TIMEOUT_MS = 500;
const ENGINE_TIMEOUT_MS = 15e3;
const PATH_SEPARATOR = process.platform === "win32" ? ";" : ":";
/**
* Where DeepSeek Harness keeps its own `@vscode/ripgrep` platform package
* (`@vscode/ripgrep-<platform>-<arch>/bin/rg` — the binary the harness's
* agent-side search tools run on, so the sidebar search should prefer it
* over a random PATH rg). The roots below are PACKAGE-MANAGER ROOTS (the
* directory holding `@vscode/`), not `<root>/@deepseek-ai/dsh/node_modules`
* style dependency dirs: npm and pnpm hoist the platform package next to
* `@deepseek-ai`, not under it (verified against a real install: the
* profile tree carries `<profile>/node_modules/@vscode/ripgrep-<…>` and no
* `@deepseek-ai/dsh/node_modules` at all). Both shapes are still probed —
* a tree that did not hoist keeps the package under the CLI. Deriving "the
* node_modules that provided @deepseek-ai/dsh" from the running paths also
* covers pnpm's `.pnpm/node_modules` hoist layer for free (verified on
* fnm/pnpm: execPath `.../node/versions/v22/bin/node` walks
* `bin/node_modules` → `versions/node_modules` → … → `.pnpm/node_modules`),
* and `modulePath` (the CLI entry, `…/@deepseek-ai/dsh/lib/bin.js`) covers
* a desktop shell whose bundled tree sits next to a node it did not ship —
* a Homebrew node + this checkout's dependency tree is exactly that layout
* (verified: the candidate resolves to the bundled rg on macOS).
* Wrong guesses are cheap: every candidate goes through verify() and
* unusable ones are dropped.
*
* Pure in `platform`: every path below is built with that platform's
* `node:path` dialect (see `P` in the body), so the returned shape depends
* only on the arguments — never on the OS running the probe.
*/
function bundledRgCandidates(platform, arch, execPath, env, home, modulePath = process.argv[1]) {
	const binName = platform === "win32" ? "rg.exe" : "rg";
	const platformPkg = `@vscode/ripgrep-${platform}-${arch}`;
	const P = platform === "win32" ? win32 : posix;
	const roots = [];
	const addRoot = (root) => {
		if (root !== "" && !roots.includes(root)) roots.push(root);
	};
	const walkRoots = (start) => {
		if (start === "") return;
		let current = P.dirname(start);
		while (current !== P.dirname(current)) {
			if (current.endsWith(`${P.sep}node_modules`)) addRoot(current);
			current = P.dirname(current);
		}
	};
	if (modulePath !== void 0 && modulePath !== "") walkRoots(modulePath);
	walkRoots(execPath);
	if (platform === "win32") {
		if (env.APPDATA !== void 0 && env.APPDATA !== "") addRoot(P.join(env.APPDATA, "npm", "node_modules"));
	} else {
		addRoot(P.join(P.dirname(P.dirname(execPath)), "lib", "node_modules"));
		addRoot("/opt/homebrew/lib/node_modules");
		addRoot("/usr/local/lib/node_modules");
	}
	addRoot(P.join(home, ".dsh", "profiles", "node_modules"));
	const candidates = [];
	const seen = /* @__PURE__ */ new Set();
	for (const root of roots) for (const candidate of [P.join(root, platformPkg, "bin", binName), P.join(root, "@deepseek-ai", "dsh", "node_modules", platformPkg, "bin", binName)]) if (!seen.has(candidate)) {
		seen.add(candidate);
		candidates.push(candidate);
	}
	return candidates;
}
/**
* Candidate binaries for one engine: the harness's bundled rg, then PATH
*  entries, then fixed well-known locations. A PATH that misses Homebrew
*  (seen in launchd-spawned processes) is covered by the fixed paths.
*/
function candidates(engine) {
	const env = process.env;
	const pathNames = {
		fd: ["fd", "fdfind"],
		rg: ["rg"]
	};
	const out = [];
	if (engine === "rg") out.push(...bundledRgCandidates(process.platform, process.arch, process.execPath, env, homedir()));
	for (const name of pathNames[engine]) if (env.PATH !== void 0 && env.PATH !== "") {
		for (const dir of env.PATH.split(PATH_SEPARATOR)) if (dir !== "") out.push(join(dir, name));
	}
	if (engine === "fd") out.push("/opt/homebrew/bin/fd", "/usr/local/bin/fd", "/usr/bin/fd", join(homedir(), ".cargo/bin/fd"));
	else out.push("/opt/homebrew/bin/rg", "/usr/local/bin/rg", "/usr/bin/rg");
	return out;
}
/** Verify one binary actually runs (a broken install must not be used). */
function verify(binary) {
	return new Promise((resolve) => {
		let settled = false;
		let timer;
		const finish = (ok) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			resolve(ok);
		};
		let child;
		try {
			child = spawn(binary, ["--version"], { stdio: "ignore" });
		} catch {
			finish(false);
			return;
		}
		timer = setTimeout(() => {
			child.kill();
			finish(false);
		}, PROBE_TIMEOUT_MS);
		child.once("error", () => {
			finish(false);
		});
		child.once("exit", (code) => {
			finish(code === 0);
		});
	});
}
/**
* Escape glob metacharacters so a query matches literally inside -g.
*  Braces are metacharacters too ({a,b} alternation): an unbalanced '{'
*  makes rg fail to parse the glob (exit 2 → the run fails), and
*  a balanced one silently matches a DIFFERENT literal ('a{b}' searches
*  'ab'). Verified against rg 15: '\{' is a valid brace escape.
*/
function escapeGlob(query) {
	return query.replace(/[[\]{}*?\\]/g, "\\$&");
}
/**
* Directory names that are never useful filename-search results (VCS
*  internals, dependency forests, package-manager stores, build caches,
*  worktree forests, language environments).
*  The plain walk in fs-search.ts builds its case-insensitive skip set
*  from this list, and BOTH engine argvs exclude every name — with
*  --no-ignore active an rg/fd run would otherwise re-enter node_modules
*  and regress the budget-saving behavior of the walk. Excludes are
*  matched case-insensitively (fd honors --ignore-case; rg uses --iglob),
*  mirroring the walk's toLowerCase comparison.
*/
const SKIP_DIR_NAMES = [
	".git",
	"node_modules",
	".pnpm-store",
	".yarn",
	".turbo",
	".turbopack",
	".next",
	".nuxt",
	".output",
	".cache",
	".parcel-cache",
	"coverage",
	"dist",
	"build",
	"out",
	".worktrees",
	".worktree",
	"target",
	"venv",
	".venv",
	"__pycache__",
	".umi",
	".umi-production",
	".dumi"
];
/**
* A timeout means the tree is too big, not that the binary is broken —
*  it must not disable the engine for every other search root.
*/
var EngineTimeoutError = class extends Error {};
/**
* Stream a child's stdout line-by-line, capped at `max` lines (the child is
*  killed past the cap so a huge result set never buffers into memory).
*/
function streamLines(child, max) {
	return new Promise((resolve, reject) => {
		const lines = [];
		let truncated = false;
		let closed = false;
		const finish = (error) => {
			if (closed) return;
			closed = true;
			clearTimeout(timer);
			if (error !== void 0) {
				child.kill();
				reject(error);
			} else resolve({
				lines,
				truncated
			});
		};
		const timer = setTimeout(() => {
			finish(new EngineTimeoutError("search engine timed out"));
		}, ENGINE_TIMEOUT_MS);
		child.once("error", (error) => {
			finish(error);
		});
		child.once("close", (code) => {
			if (truncated) finish(void 0);
			else if (code !== 0 && code !== 1) finish(/* @__PURE__ */ new Error(`search engine exited with ${String(code)}`));
			else finish(void 0);
		});
		const stdout = child.stdout;
		if (stdout === null) {
			finish(/* @__PURE__ */ new Error("search engine stdout unavailable"));
			return;
		}
		createInterface({ input: stdout }).on("line", (line) => {
			if (line === "" || truncated) return;
			lines.push(line);
			if (lines.length > max) {
				truncated = true;
				child.kill();
			}
		});
	});
}
/**
* Normalize one engine's stdout lines to the walk contract: root-relative,
*  '/'-separated, no leading './'. fd/rg emit relative paths with the
*  PLATFORM separator; the walk contract is '/'-separated on every platform.
*  `separator` defaults to the platform separator — pass '\\' to model
*  Windows engine output (rg on Windows emits '\' paths and '.\' prefixes;
*  Windows file names can never contain '\' or '/', so the substitution is
*  lossless there). A trailing '\r' is also stripped: Windows engines emit
*  CRLF line endings, and while readline usually swallows the CR, a leftover
*  one must never leak into a path (safe on every platform — a POSIX file
*  whose name ends in CR is pathological).
*/
function normalizeEnginePaths(lines, separator = sep) {
	const out = [];
	for (const line of lines) {
		if (line === "") continue;
		const trimmed = line.endsWith("\r") ? line.slice(0, -1) : line;
		if (trimmed === "") continue;
		const normalized = trimmed.split(separator).join("/");
		const bare = normalized.startsWith("./") ? normalized.slice(2) : normalized;
		const clean = bare.endsWith("/") ? bare.replace(/\/+$/, "") : bare;
		if (clean !== "" && clean !== ".") out.push(clean);
	}
	return out;
}
/**
* The fd argv: the query as a literal substring, every SKIP_DIR_NAMES
*  excluded (a bare name excludes the entry at any depth; a worktree-style
*  `.git` FILE is covered too — verified against real fd), '/' separators
*  pinned, and --max-results one ABOVE the stream sentinel (cap + 1) so a
*  full result set overflows into the same truncation detected for rg
*  (see runChild). Directory matches are read from a second invocation
*  (`type: 'd'`, see runChild) because fd cannot label its matches.
*  `--` ends option parsing BEFORE the query: a `-`-leading pattern must stay
*  a positional, not become an fd option.
*/
function fdArgv(cap, query, type) {
	return [
		"--hidden",
		"--no-ignore",
		...SKIP_DIR_NAMES.flatMap((name) => ["--exclude", name]),
		"--fixed-strings",
		"--ignore-case",
		...type === void 0 ? [] : ["--type", type],
		"--path-separator",
		"/",
		"--max-results",
		String(cap + 1),
		"--",
		query,
		"."
	];
}
/**
* The rg argv: --files listing filtered by a case-insensitive literal-name
*  glob, '/' separators pinned (rg emits '\' in cmd/PowerShell on Windows,
*  '/' in Git Bash — rg#501; the flag exists since rg 0.8, a build without
*  it fails at spawn and is disabled at runtime). Every SKIP_DIR_NAME gets
*  a glob pair: a '<name>-anywhere' glob prunes the directory tree, and the second
*  entry-only glob excludes an entry NAMED the skip word itself — a git
*  worktree has a `.git` FILE (not a directory) at its root, and the
*  directory-exclusion glob requires a path segment AFTER the word so it
*  does not cover the pointer file (verified against real rg). fd's
*  --exclude and the plain walk both skip it without the extra glob.
*/
function rgArgv(query) {
	const skipGlobs = SKIP_DIR_NAMES.flatMap((name) => [
		"--iglob",
		`!**/${name}/**`,
		"--iglob",
		`!**/${name}`
	]);
	const escaped = escapeGlob(query);
	return [
		"--files",
		"--hidden",
		"--no-ignore",
		...skipGlobs,
		"--iglob",
		`*${escaped}*`,
		"--iglob",
		`**/*${escaped}*/*`,
		"--iglob",
		`**/*${escaped}*/**`,
		"--path-separator",
		"/",
		"."
	];
}
/**
* rg reports FILES only (`rg --files` never emits a directory line), while
*  the walk contract matches entry names — files AND directories. Every rg
*  line is a file path whose glob already guarantees the query appears
*  somewhere in it, so: a basename hit stays a file match, and a matching
*  DIRECTORY segment is derived as a directory match (a directory named X
*  holding at least one file surfaces exactly as fd/walk report it).
*  EMPTY directories stay invisible to rg — no file path carries them —
*  the one gap left versus fd and the walk. Both lists are sorted and
*  capped at the same sentinel (maxMatches + 1, the caller slices back and
*  re-derives the directory subset from what it keeps, so `dirs` stays a
*  subset of `matches`); `truncated` is raised when the derived set exceeded
*  the budget — the budget, not the engine, cut the result short (runChild
*  ORs it with the stream's own sentinel).
*/
function deriveRgMatches(paths, query, maxMatches) {
	const needle = query.toLowerCase();
	const files = /* @__PURE__ */ new Set();
	const dirs = /* @__PURE__ */ new Set();
	for (const path of paths) {
		const segments = path.split("/");
		const base = segments[segments.length - 1];
		if (base !== void 0 && base.toLowerCase().includes(needle)) files.add(path);
		let prefix = "";
		for (let index = 0; index < segments.length - 1; index += 1) {
			const segment = segments[index];
			if (segment === void 0) continue;
			prefix = prefix === "" ? segment : `${prefix}/${segment}`;
			if (segment.toLowerCase().includes(needle)) dirs.add(prefix);
		}
	}
	const derived = [.../* @__PURE__ */ new Set([...files, ...dirs])].sort();
	return {
		paths: derived.slice(0, maxMatches + 1),
		dirs: [...dirs].sort().slice(0, maxMatches + 1),
		truncated: derived.length > maxMatches
	};
}
/**
* One child invocation per engine, emitting normalized relative paths.
*  fd needs two runs to fill the walk contract: the plain literal match (both
*  files and directories — the walk's own shape) and a `--type d` run for the
*  directory subset. rg's query globs admit basename hits AND files under
*  matching directories; deriveRgMatches converts the latter into the
*  directory matches the walk contract reports and drops nothing else.
*
*  Truncation symmetry: `streamLines` marks truncated when the stream
*  exceeds `cap = maxMatches + 1` lines (the +1 is a sentinel proving
*  "there is more"). rg has no --max-results so it naturally overflows
*  into the sentinel; fd MUST NOT cap at `cap` (it would stop exactly at
*  the sentinel and never be seen as truncated) — pin its --max-results
*  one higher (maxMatches + 2) so a full result set trips the same
*  sentinel and both engines report truncated identically, with the
*  caller slicing back to maxMatches.
*/
function runChild(probe, root, query, maxMatches) {
	const cap = maxMatches + 1;
	if (probe.engine === "rg") return streamLines(spawner(probe.binary, rgArgv(query), {
		cwd: root,
		stdio: [
			"ignore",
			"pipe",
			"ignore"
		]
	}), cap).then(({ lines, truncated }) => {
		const derived = deriveRgMatches(normalizeEnginePaths(lines), query, maxMatches);
		return {
			paths: derived.paths,
			dirs: derived.dirs,
			truncated: truncated || derived.truncated
		};
	});
	const child = spawner(probe.binary, fdArgv(cap, query), {
		cwd: root,
		stdio: [
			"ignore",
			"pipe",
			"ignore"
		]
	});
	const dirChild = spawner(probe.binary, fdArgv(cap, query, "d"), {
		cwd: root,
		stdio: [
			"ignore",
			"pipe",
			"ignore"
		]
	});
	return Promise.all([streamLines(child, cap), streamLines(dirChild, cap)]).then(([matches, dirs]) => {
		const paths = normalizeEnginePaths(matches.lines);
		const dirSet = new Set(normalizeEnginePaths(dirs.lines));
		return {
			paths,
			dirs: paths.filter((path) => dirSet.has(path)),
			truncated: matches.truncated
		};
	});
}
let prober = () => probeOnce();
let runner = runChild;
/**
* Child spawn behind runChild — injectable so tests can drive the real
*  orchestration with scripted children (event order, stream timing).
*/
let spawner = spawn;
/**
* Engines disabled after repeated failures → the moment each may be retried;
*  a success clears the entry outright.
*/
const broken = /* @__PURE__ */ new Map();
/** Streak length that disables an engine (failure policy: see module header). */
const BROKEN_AFTER = 3;
/** Cooldown before a disabled engine gets one more attempt. */
const BROKEN_RETRY_MS = 6e4;
const failures = /* @__PURE__ */ new Map();
let probePromise = null;
/** Probe once per process (lazy): each engine's first working candidate. */
async function probeOnce() {
	const found = [];
	for (const engine of ["fd", "rg"]) for (const binary of candidates(engine)) if (await verify(binary)) {
		found.push({
			engine,
			binary
		});
		break;
	}
	debugLog(`[dsh-search] engines probed: ${found.length > 0 ? found.map((p) => `${p.engine}(${p.binary})`).join(", ") : "none (plain-walk fallback)"}`);
	return found;
}
/** The verified engines for this process (cached across searches). */
function probeEngines() {
	probePromise ??= prober();
	return probePromise;
}
/**
* Run one engine and get capped, normalized matches. Failure policy: see
*  the module header.
*/
async function runEngine(probe, root, query, maxMatches) {
	try {
		const result = await runner(probe, root, query, maxMatches);
		failures.delete(probe.engine);
		broken.delete(probe.engine);
		return result;
	} catch (error) {
		if (error instanceof EngineTimeoutError) {
			failures.delete(probe.engine);
			debugLog(`[dsh-search] engine ${probe.engine} timed out (tree too large), falling back`);
		} else {
			const count = (failures.get(probe.engine) ?? 0) + 1;
			failures.set(probe.engine, count);
			const why = error instanceof Error ? error.message : String(error);
			if (count >= BROKEN_AFTER) {
				broken.set(probe.engine, Date.now() + BROKEN_RETRY_MS);
				debugLog(`[dsh-search] engine ${probe.engine} failed ${String(count)} times in a row, disabled: ${why}`);
			} else debugLog(`[dsh-search] engine ${probe.engine} query failed (${String(count)}/${String(BROKEN_AFTER)}), will retry: ${why}`);
		}
		throw error;
	}
}
/**
* The engines a caller may actually try (verified, and not inside a disable
*  cooldown).
*/
async function usableEngines() {
	const probes = await probeEngines();
	const now = Date.now();
	return probes.filter((probe) => {
		const retryAt = broken.get(probe.engine);
		if (retryAt === void 0) return true;
		if (now < retryAt) return false;
		broken.delete(probe.engine);
		return true;
	});
}
// src/host/fs/fs-search.ts
const DEFAULT_MAX_MATCHES = 200;
const DEFAULT_MAX_VISITED = 1e5;
/**
* Directory names that are never useful filename-search results and would
* burn the visit budget before the walk reaches project files. Compared
* case-insensitively so `Node_Modules` / `.GIT` stay skipped on every
* platform. The name list lives in search-engines.ts (SKIP_DIR_NAMES) — the
* engine argvs exclude the same names so the fallback and the engines return
* the same result shape. An entry with a skip name is neither matched nor
* descended — including a worktree-style `.git` FILE, which the engine
* excludes cover as well.
*/
const SEARCH_SKIP_DIRS = new Set(SKIP_DIR_NAMES);
/** Shorten an absolute search root for log lines: ~/ for the config home. */
function relRoot(root) {
	const home = process.env.DSH_HOME !== void 0 && process.env.DSH_HOME.trim() !== "" ? process.env.DSH_HOME : homedir();
	if (root === home) return "~";
	const boundary = home.endsWith(sep) ? home : home + sep;
	return root.startsWith(boundary) ? `~${root.slice(home.length)}` : root;
}
/**
* Whether one matched entry is a DIRECTORY, following symlinks the way the
* tree and `fs.read` do: the dirent answers for real directories, a link is
* stat'ed (a link to a directory is a directory row — `fs.read` refuses it as
* a file), and an unresolvable link stays a plain entry.
*/
async function isDirectoryEntry(absolute, dirent) {
	if (dirent.isDirectory()) return true;
	if (!dirent.isSymbolicLink()) return false;
	return (await stat(absolute).catch(() => void 0))?.isDirectory() === true;
}
/**
* The platform's OWN path separators — on POSIX only `/`, on win32 both
* spellings. Shared by every "does this query carry a separator?" decision so
* they cannot drift apart: on POSIX a backslash is a legal name character (a
* name like `back\slash.ts` or `.\notes.md`), and reading one as a separator
* both steals the query from name matching and costs it engine eligibility.
*/
const SEPARATOR_RE = process.platform === "win32" ? /[/\\]/ : /\//;
/**
* A dot-anchored relative path (`./x`, `../x`) — the separator after the dots
* must be one of the platform's own ({@link SEPARATOR_RE}), for the same
* reason `~\` is win32-gated below: `.\notes` is a POSIX entry NAME, so
* counting its backslash here would stat a path that cannot exist instead of
* matching the name.
*/
const DOT_ANCHORED_RE = process.platform === "win32" ? /^\.+[/\\]/ : /^\.+\//;
/**
* Whether `query` carries a path separator: such a query can never hit an
* entry NAME and takes the path branches instead of name matching. Only the
* platform's own separators count — on POSIX a backslash is a legal name
* character, not a separator (the engines must stay eligible for names
* like `back\slash.ts`).
*/
function hasSeparator(query) {
	return SEPARATOR_RE.test(query);
}
/**
* Whether `query` NAMES one path (a direct-open gesture) instead of
* filtering: node's own absolute forms, the `~`-relative home spellings the
* resolution primitive expands (#713 — the client's own `isAbsolutePath`
* treats the same forms as absolute), and dot-anchored relative paths
* (`./x`, `../x`). No entry NAME can take these shapes — a name never
* contains a separator — so the predicate steals no name query, with one
* platform-bent exception: the `~\` form (and the `.\` spelling of a
* dot-anchored path) counts only on win32, because on POSIX a backslash is a
* legal name character and both `~\foo` and `.\foo` can be a file's NAME.
* Plain fragments (`records/exp1`) stay with the path-fragment branch.
*/
function isDirectPathQuery(query) {
	return isAbsolute(query) || query === "~" || query.startsWith("~/") || process.platform === "win32" && query.startsWith("~\\") || DOT_ANCHORED_RE.test(query);
}
/**
* The plain-JS fallback walk: search `root` recursively for entries whose
* name contains `query` (case-insensitive), or — for a query carrying a
* path separator, which no NAME can contain — whose root-relative path
* does.
* @param root - absolute search root.
* @param query - the name substring, or the path fragment for
*  separator-carrying queries; empty matches nothing.
* @param opts - budget overrides (tests).
* @returns the matching paths RELATIVE to `root` ('/'-separated), sorted,
*  plus which of them are directories and whether a budget cut the walk
*  short. An unreadable SUBDIRECTORY is skipped (a partial search is still
*  useful), but a PERMISSION failure on the root itself fails as `fs-error`:
*  answering "no matches" for a directory the host user cannot open hides a
*  permission problem behind a legitimate-looking empty result. A missing
*  root keeps answering an empty result (callers that need `not-found` stat
*  it first).
*/
async function searchFilesPlain(root, query, opts = {}) {
	const needle = query.trim().toLowerCase();
	if (needle === "") return {
		matches: [],
		dirs: [],
		truncated: false
	};
	const maxMatches = opts.maxMatches ?? DEFAULT_MAX_MATCHES;
	const maxVisited = opts.maxVisited ?? DEFAULT_MAX_VISITED;
	const pathNeedle = hasSeparator(needle) ? needle.replace(/\//g, sep) : void 0;
	const matches = [];
	const dirs = [];
	let visited = 0;
	let truncated = false;
	const walk = async (dir, relDir) => {
		if (truncated) return;
		const level = await opendir(dir).catch((error) => {
			const code = error?.code;
			if (dir === root && (code === "EACCES" || code === "EPERM")) throw new SidebarError("fs-error", `cannot search "${root}": ${error instanceof Error ? error.message : String(error)}`, 400, void 0, error);
		});
		if (level === void 0) return;
		const entries = [];
		for await (const dirent of level) entries.push(dirent);
		entries.sort((left, right) => left.name < right.name ? -1 : left.name > right.name ? 1 : 0);
		for (const dirent of entries) {
			visited += 1;
			if (visited > maxVisited) {
				truncated = true;
				return;
			}
			if (SEARCH_SKIP_DIRS.has(dirent.name.toLowerCase())) continue;
			const relativePath = relDir === "" ? dirent.name : `${relDir}${sep}${dirent.name}`;
			const absolute = join(dir, dirent.name);
			if (opts.exclude !== void 0 && opts.exclude(absolute, dirent.name)) continue;
			if (pathNeedle === void 0 ? dirent.name.toLowerCase().includes(needle) : relativePath.toLowerCase().includes(pathNeedle)) {
				matches.push(relativePath);
				if (await isDirectoryEntry(absolute, dirent)) dirs.push(relativePath);
				if (matches.length >= maxMatches) {
					truncated = true;
					return;
				}
			}
			if (dirent.isDirectory() && !dirent.isSymbolicLink()) {
				await walk(absolute, relativePath);
				if (truncated) return;
			}
		}
	};
	await walk(root, "");
	const normalize = (path) => path.split(sep).join("/");
	return {
		matches: matches.sort().map(normalize),
		dirs: dirs.sort().map(normalize),
		truncated
	};
}
/**
* The walk's exclude probe applied to a FLAT engine listing (the engines have
* no notion of the user's patterns). The engines are a faster walk, not a
* different surface, so the walk's two rules carry over verbatim: a row whose
* name is excluded disappears, and so does every row BELOW an excluded
* directory — the walk never descended into one, so it could never have
* reported a child as a match either. Verdicts are memoized per directory:
* the engines report hundreds of rows under the same few directories.
*/
function engineExcludeProbe(root, exclude) {
	const excludedDirs = /* @__PURE__ */ new Map();
	/**
	* Whether the directory at `relativeDir` ('' = the search root) is
	*  excluded, itself or through an ancestor.
	*/
	const dirExcluded = (relativeDir) => {
		if (relativeDir === "") return false;
		const cached = excludedDirs.get(relativeDir);
		if (cached !== void 0) return cached;
		const cut = relativeDir.lastIndexOf("/");
		const parent = cut === -1 ? "" : relativeDir.slice(0, cut);
		const name = cut === -1 ? relativeDir : relativeDir.slice(cut + 1);
		const verdict = dirExcluded(parent) || exclude(join(root, ...relativeDir.split("/")), name);
		excludedDirs.set(relativeDir, verdict);
		return verdict;
	};
	return (relativePath) => {
		const cut = relativePath.lastIndexOf("/");
		const parent = cut === -1 ? "" : relativePath.slice(0, cut);
		const name = cut === -1 ? relativePath : relativePath.slice(cut + 1);
		return dirExcluded(parent) || exclude(join(root, ...relativePath.split("/")), name);
	};
}
/**
* The fs.search dispatch: an absolute query is stat'ed directly (see the
* module header), a separator-carrying fragment goes to the walk, and plain
* name queries run the native engines first (when verified and healthy) with
* the plain walk as fallback. Engine output is normalized onto the walk
* contract — root-relative, '/'-separated, sorted, and split into
* matches/dirs — so the route and the client stay unchanged. A blank query
* matches nothing and touches neither the engines nor the filesystem.
*
* The engines keep their own cap (and report it through `truncated`), so a
* root whose first `maxMatches` rows are ALL excluded comes back short with
* `truncated: true` rather than silently hiding the remainder — the same
* signal a budget-cut walk gives.
*/
async function searchFiles(root, query, opts = {}) {
	const needle = query.trim();
	if (needle === "") return {
		matches: [],
		dirs: [],
		truncated: false
	};
	const started = performance.now();
	if (isDirectPathQuery(needle)) {
		const target = resolveTarget(root, needle);
		const info = await stat(target).catch(() => void 0);
		const result = info === void 0 ? {
			matches: [],
			dirs: [],
			truncated: false
		} : info.isDirectory() ? {
			matches: [target],
			dirs: [target],
			truncated: false
		} : {
			matches: [target],
			dirs: [],
			truncated: false
		};
		debugLog(`[dsh-search] engine=stat root=${relRoot(root)} query="${needle}" hits=${result.matches.length} truncated=${result.truncated} ${(performance.now() - started).toFixed(0)}ms`);
		return result;
	}
	if (hasSeparator(needle)) {
		const result = await searchFilesPlain(root, query, opts);
		debugLog(`[dsh-search] engine=plain root=${relRoot(root)} query="${needle}" hits=${result.matches.length} truncated=${result.truncated} ${(performance.now() - started).toFixed(0)}ms`);
		return result;
	}
	const maxMatches = opts.maxMatches ?? DEFAULT_MAX_MATCHES;
	const isExcluded = opts.exclude === void 0 ? void 0 : engineExcludeProbe(root, opts.exclude);
	for (const probe of await usableEngines()) try {
		const result = await runEngine(probe, root, needle, maxMatches);
		const paths = isExcluded === void 0 ? result.paths : result.paths.filter((path) => !isExcluded(path));
		const matches = [...paths].sort().slice(0, maxMatches);
		const truncated = result.truncated || paths.length > maxMatches;
		const kept = new Set(matches);
		const dirs = [...new Set(result.dirs)].filter((dir) => kept.has(dir)).sort();
		debugLog(`[dsh-search] engine=${probe.engine} bin=${probe.binary} root=${relRoot(root)} query="${needle}" hits=${matches.length} truncated=${truncated} ${(performance.now() - started).toFixed(0)}ms`);
		return {
			matches,
			dirs,
			truncated
		};
	} catch {}
	const result = await searchFilesPlain(root, query, opts);
	debugLog(`[dsh-search] engine=plain root=${relRoot(root)} query="${needle}" hits=${result.matches.length} truncated=${result.truncated} ${(performance.now() - started).toFixed(0)}ms`);
	return result;
}
// src/clues/resource-info.ts
/**
* Validation and time normalization for the display metadata snapshot
* ({@link ClueResourceInfo}) and the clue subtitle.
*
* This module is deliberately node-free: host sources, the service, the store
* and the browser bundle may import it. It owns the ONE bounded shape the core
* accepts from a source or from `clues.ensure`; unknown keys are dropped and
* malformed values fail as a typed `invalid-request` instead of reaching the
* persisted library.
*
* Time mapping follows the same rule as the rest of the feature line: a
* provider value is converted ONLY when it is present. Epoch numbers are
* interpreted in the unit the caller declares, or auto-detected by magnitude
* for providers that have used both spellings (seconds < 1e12 <= millis).
* There is no "now" fallback.
*/
/** Longest display subtitle persisted on a clue. */
const MAX_CLUE_SUBTITLE_LENGTH = 500;
/** Longest person id/name/handle string. */
const MAX_CLUE_PERSON_TEXT = 300;
/** Longest display URL accepted for a person/resource link. */
const MAX_CLUE_INFO_URL = 2048;
/** Longest repository/path display string. */
const MAX_CLUE_INFO_PATH = 4096;
/** Longest label string. */
const MAX_CLUE_INFO_LABEL = 100;
/** Maximum people in one assignees/followers list. */
const MAX_CLUE_INFO_PEOPLE = 50;
/** Maximum labels on one resource. */
const MAX_CLUE_INFO_LABELS = 100;
/** Longest check name/job string (a workflow may prefix a long matrix leg). */
const MAX_CLUE_CHECK_NAME = 300;
/** Whether a value is a plain JSON object (not null / array). */
function isRecord$3(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
/** Whether a string contains an ASCII control character (never display text). */
function hasControlCharacters(value) {
	for (const character of value) {
		const code = character.codePointAt(0) ?? 0;
		if (code < 32 || code === 127) return true;
	}
	return false;
}
/** A bounded, trimmed display string (rejects empty/control/oversized). */
function displayText(value, what, max) {
	if (typeof value !== "string") throw new ClueError("invalid-request", `${what} must be a string`);
	const trimmed = value.trim();
	if (trimmed === "") throw new ClueError("invalid-request", `${what} must be a non-empty string`);
	if (trimmed.length > max) throw new ClueError("invalid-request", `${what} is longer than ${max} characters`);
	if (hasControlCharacters(trimmed)) throw new ClueError("invalid-request", `${what} contains control characters`);
	return trimmed;
}
/** A bounded display path: whitespace is significant on POSIX, so no trim. */
function displayPath(value) {
	if (typeof value !== "string" || value === "") throw new ClueError("invalid-request", "clue resource info.path must be a non-empty string");
	if (value.length > 4096) throw new ClueError("invalid-request", `clue resource info.path is longer than ${MAX_CLUE_INFO_PATH} characters`);
	if (hasControlCharacters(value)) throw new ClueError("invalid-request", "clue resource info.path contains control characters");
	return value;
}
/** A safe http(s) display URL. */
function displayUrl(value, what) {
	const url = displayText(value, what, MAX_CLUE_INFO_URL);
	let parsed;
	try {
		parsed = new URL(url);
	} catch {
		throw new ClueError("invalid-request", `${what} must be an absolute http(s) URL`);
	}
	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new ClueError("invalid-request", `${what} must be an absolute http(s) URL`);
	return url;
}
/**
* Normalize one provider instant (ISO string, epoch milliseconds or epoch
* seconds) to an ISO-8601 UTC string.
*
* @param value - the provider value; absent/empty/invalid answers undefined.
* @param unit - the declared epoch unit, or `auto` to pick by magnitude.
*/
function isoInstantOf(value, unit = "auto") {
	if (typeof value === "number") {
		if (!Number.isFinite(value)) return void 0;
		return isoOfEpoch(value, unit);
	}
	if (typeof value !== "string") return void 0;
	const text = value.trim();
	if (text === "") return void 0;
	if (/^-?\d+(?:\.\d+)?$/.test(text)) {
		const numeric = Number(text);
		return Number.isFinite(numeric) ? isoOfEpoch(numeric, unit) : void 0;
	}
	const local = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(text);
	if (local !== null) {
		const millis = new Date(Number(local[1]), Number(local[2]) - 1, Number(local[3]), Number(local[4]), Number(local[5]), Number(local[6])).getTime();
		return Number.isFinite(millis) ? new Date(millis).toISOString() : void 0;
	}
	const millis = Date.parse(text);
	if (!Number.isFinite(millis)) return void 0;
	return new Date(millis).toISOString();
}
/** Convert one finite epoch value to ISO using the requested unit. */
function isoOfEpoch(value, unit) {
	let millis;
	if (unit === "ms") millis = value;
	else if (unit === "s") millis = value * 1e3;
	else millis = Math.abs(value) < 0xe8d4a51000 ? value * 1e3 : value;
	if (!Number.isFinite(millis)) return void 0;
	const date = new Date(millis);
	if (Number.isNaN(date.getTime())) return void 0;
	return date.toISOString();
}
/** Normalize one person snapshot, or undefined when the value is absent. */
function personOf(value, what) {
	if (value === void 0) return void 0;
	if (!isRecord$3(value)) throw new ClueError("invalid-request", `${what} must be a JSON object`);
	const person = {};
	if (value.id !== void 0) person.id = displayText(value.id, `${what}.id`, 300);
	if (value.name !== void 0) person.name = displayText(value.name, `${what}.name`, 300);
	if (value.handle !== void 0) person.handle = displayText(value.handle, `${what}.handle`, 300);
	if (value.url !== void 0) person.url = displayUrl(value.url, `${what}.url`);
	if (Object.keys(person).length === 0) throw new ClueError("invalid-request", `${what} must name at least one id, name, handle or url`);
	if (value.avatarUrl !== void 0) person.avatarUrl = displayUrl(value.avatarUrl, `${what}.avatarUrl`);
	return person;
}
/** Normalize one bounded person list. */
function peopleOf(value, what) {
	if (value === void 0) return void 0;
	if (!Array.isArray(value)) throw new ClueError("invalid-request", `${what} must be an array`);
	if (value.length > 50) throw new ClueError("invalid-request", `${what} has more than 50 entries`);
	return value.map((entry, index) => {
		const person = personOf(entry, `${what}[${index}]`);
		if (person === void 0) throw new ClueError("invalid-request", `${what}[${index}] must be a person object`);
		return person;
	});
}
/** Normalize the label names of one resource (duplicates are corrupt input). */
function labelsOf(value) {
	if (value === void 0) return void 0;
	if (!Array.isArray(value)) throw new ClueError("invalid-request", "clue resource info labels must be an array");
	if (value.length > 100) throw new ClueError("invalid-request", `clue resource info has more than 100 labels`);
	const labels = [];
	const seen = /* @__PURE__ */ new Set();
	for (const [index, entry] of value.entries()) {
		const label = displayText(entry, `clue resource info labels[${index}]`, 100);
		if (seen.has(label)) throw new ClueError("invalid-request", `clue resource info labels contain duplicate "${label}"`);
		seen.add(label);
		labels.push(label);
	}
	return labels;
}
/** Normalize one display time; absent stays absent. */
function timeOf(value, what) {
	if (value === void 0) return void 0;
	if (!isRecord$3(value)) throw new ClueError("invalid-request", `${what} must be a JSON object`);
	if (value.at === void 0) throw new ClueError("invalid-request", `${what}.at is required`);
	const at = isoInstantOf(value.at);
	if (at === void 0) throw new ClueError("invalid-request", `${what}.at must be an ISO instant`);
	if (value.allDay !== void 0 && typeof value.allDay !== "boolean") throw new ClueError("invalid-request", `${what}.allDay must be a boolean`);
	return {
		at,
		...value.allDay === void 0 ? {} : { allDay: value.allDay }
	};
}
/** Normalize one branch block; an empty block is dropped. */
function branchesOf(value) {
	if (value === void 0) return void 0;
	if (!isRecord$3(value)) throw new ClueError("invalid-request", "clue resource info branches must be a JSON object");
	const branches = {};
	for (const key of [
		"head",
		"base",
		"headRepository",
		"baseRepository"
	]) if (value[key] !== void 0) branches[key] = displayText(value[key], `clue resource info branches.${key}`, 300);
	return Object.keys(branches).length === 0 ? void 0 : branches;
}
/** Normalize the provider count block; unknown keys and empty blocks are dropped. */
function countsOf(value) {
	if (value === void 0) return void 0;
	if (!isRecord$3(value)) throw new ClueError("invalid-request", "clue resource info counts must be a JSON object");
	const counts = {};
	for (const key of [
		"comments",
		"commits",
		"changedFiles",
		"additions",
		"deletions"
	]) {
		const raw = value[key];
		if (raw === void 0) continue;
		if (typeof raw !== "number" || !Number.isSafeInteger(raw) || raw < 0) throw new ClueError("invalid-request", `clue resource info counts.${key} must be a non-negative integer`);
		counts[key] = raw;
	}
	return Object.keys(counts).length === 0 ? void 0 : counts;
}
/** Normalize one CI state value; only the shared vocabulary is accepted. */
function checkStateOf(value, what) {
	if (typeof value !== "string" || !CLUE_CHECK_STATES.includes(value)) throw new ClueError("invalid-request", `${what} must be one of ${CLUE_CHECK_STATES.join(", ")}`);
	return value;
}
/**
* Normalize the individual checks of one detail read.
*
* Bounded twice — by {@link CLUE_MAX_CHECK_RUNS} entries and by a per-name
* limit — because this list is an untrusted provider payload that the client
* renders inline. Provider order is preserved; ranking failures first is a
* display decision the client owns.
*/
function checkRunsOf(value) {
	if (value === void 0) return void 0;
	if (!Array.isArray(value)) throw new ClueError("invalid-request", "clue resource info checkRuns must be an array");
	if (value.length > 20) throw new ClueError("invalid-request", `clue resource info has more than 20 checkRuns`);
	return value.map((entry, index) => {
		const what = `clue resource info checkRuns[${index}]`;
		if (!isRecord$3(entry)) throw new ClueError("invalid-request", `${what} must be a JSON object`);
		const name = displayText(entry.name, `${what}.name`, 300);
		if (typeof entry.state !== "string" || !CLUE_CHECK_RUN_STATES.includes(entry.state)) throw new ClueError("invalid-request", `${what}.state is not a check run state`);
		const state = entry.state;
		const url = entry.url === void 0 ? void 0 : displayUrl(entry.url, `${what}.url`);
		return {
			name,
			state,
			...url === void 0 ? {} : { url }
		};
	});
}
/** Normalize one `state` value. */
function stateOf(value) {
	if (value === void 0) return void 0;
	if (typeof value !== "string" || !CLUE_RESOURCE_STATES.includes(value)) throw new ClueError("invalid-request", `clue resource info state must be one of ${CLUE_RESOURCE_STATES.join(", ")}`);
	return value;
}
/**
* Validate and copy one display metadata snapshot.
*
* Only the public contract fields are retained (no source extensions/tokens);
* every present field is validated. Absent fields stay absent.
*
* @param value - the untrusted value (source result or `clues.ensure` payload).
* @param what - message prefix (defaults to "clue resource info").
*/
function normalizeClueResourceInfo(value, what = "clue resource info") {
	if (!isRecord$3(value)) throw new ClueError("invalid-request", `${what} must be a JSON object`);
	const info = {};
	const state = stateOf(value.state);
	if (state !== void 0) info.state = state;
	if (value.number !== void 0) {
		if (typeof value.number !== "number" || !Number.isSafeInteger(value.number) || value.number <= 0) throw new ClueError("invalid-request", `${what}.number must be a positive integer`);
		info.number = value.number;
	}
	if (value.repository !== void 0) info.repository = displayText(value.repository, `${what}.repository`, 300);
	const author = personOf(value.author, `${what}.author`);
	if (author !== void 0) info.author = author;
	const assignees = peopleOf(value.assignees, `${what}.assignees`);
	if (assignees !== void 0) info.assignees = assignees;
	const followers = peopleOf(value.followers, `${what}.followers`);
	if (followers !== void 0) info.followers = followers;
	const labels = labelsOf(value.labels);
	if (labels !== void 0) info.labels = labels;
	for (const key of [
		"createdAt",
		"updatedAt",
		"completedAt"
	]) {
		if (value[key] === void 0) continue;
		const instant = isoInstantOf(value[key]);
		if (instant === void 0) throw new ClueError("invalid-request", `${what}.${key} must be an ISO instant`);
		info[key] = instant;
	}
	const start = timeOf(value.start, `${what}.start`);
	if (start !== void 0) info.start = start;
	const due = timeOf(value.due, `${what}.due`);
	if (due !== void 0) info.due = due;
	const branches = branchesOf(value.branches);
	if (branches !== void 0) info.branches = branches;
	const counts = countsOf(value.counts);
	if (counts !== void 0) info.counts = counts;
	if (value.sizeBytes !== void 0) {
		if (typeof value.sizeBytes !== "number" || !Number.isSafeInteger(value.sizeBytes) || value.sizeBytes < 0) throw new ClueError("invalid-request", `${what}.sizeBytes must be a non-negative integer`);
		info.sizeBytes = value.sizeBytes;
	}
	if (value.path !== void 0) info.path = displayPath(value.path);
	if (value.review !== void 0) {
		if (value.review !== "approved" && value.review !== "changes-requested" && value.review !== "review-required") throw new ClueError("invalid-request", `${what}.review must be approved, changes-requested or review-required`);
		info.review = value.review;
	}
	if (value.mergeable !== void 0) {
		if (value.mergeable !== "mergeable" && value.mergeable !== "conflicting" && value.mergeable !== "unknown") throw new ClueError("invalid-request", `${what}.mergeable must be mergeable, conflicting or unknown`);
		info.mergeable = value.mergeable;
	}
	if (value.checks !== void 0) info.checks = checkStateOf(value.checks, `${what}.checks`);
	const checkRuns = checkRunsOf(value.checkRuns);
	if (checkRuns !== void 0) info.checkRuns = checkRuns;
	if (value.checkCount !== void 0) {
		if (typeof value.checkCount !== "number" || !Number.isSafeInteger(value.checkCount) || value.checkCount < 0) throw new ClueError("invalid-request", `${what}.checkCount must be a non-negative integer`);
		info.checkCount = value.checkCount;
	}
	if (value.mergeStatus !== void 0) {
		if (typeof value.mergeStatus !== "string" || !CLUE_MERGE_STATES.includes(value.mergeStatus)) throw new ClueError("invalid-request", `${what}.mergeStatus is not a merge state`);
		info.mergeStatus = value.mergeStatus;
	}
	return info;
}
/** Validate one optional snapshot; only `undefined` means absent. */
function optionalClueResourceInfo(value, what = "clue resource info") {
	return value === void 0 ? void 0 : normalizeClueResourceInfo(value, what);
}
/**
* Normalize one display subtitle. An absent subtitle stays absent; a present
* one is bounded display text.
*/
function normalizeClueSubtitle(value) {
	if (value === void 0) return void 0;
	return displayText(value, "clue subtitle", 500);
}
/** Stable JSON text (sorted keys) for snapshot equality. */
function stableJson(value) {
	if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
	if (Array.isArray(value)) return `[${value.map((item) => stableJson(item)).join(",")}]`;
	const record = value;
	return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`).join(",")}}`;
}
/** Whether two normalized snapshots are structurally identical. */
function sameClueResourceInfo(left, right) {
	if (left === void 0 || right === void 0) return left === right;
	return stableJson(left) === stableJson(right);
}
// src/clues/local-files.ts
/**
* `builtin.files`: the local-file reference source (S1).
*
* It is deliberately a THIN adapter over the host's existing filesystem
* capabilities rather than a second file backend:
* - listing goes through `fs-tree.listDirectory` (one level, capped, cached,
*   sorted, symlink-aware);
* - search goes through `fs-search.searchFiles` (engines when healthy, the
*   bounded walk otherwise);
* - reads go through `fs-read.readText` / `readPage` (binary sniffing, editable
*   threshold, line-aligned pages, one locked wide encoding per file);
* - saves re-detect the file's own encoding/EOL via `fileFormatOf` and encode
*   with `restoreEol` + `encodeText`, exactly like the editor's own save.
*
* Stable references (`Clue.locator`) carry a RESOLUTION ROOT, not a cwd:
*
* ```
* { root: { kind: 'workspace', workspaceId }, path: '../docs/a.md', dialect: 'posix' }
* { root: { kind: 'external' }, path: 'C:\\notes\\a.md', dialect: 'win32' }
* ```
*
* A workspace-relative path resolves against the owning workspace's registered
* directory (`context.workspacePath` from the host workspace registry), never
* against whatever directory the current session happens to sit in. An
* external path keeps its platform dialect and is only ever normalized with
* that dialect's own `node:path` module, so a win32 reference is never
* reinterpreted by the POSIX host functions (or vice versa).
*
* Four types, no pretense:
* - `builtin.files.markdown` — `.md` / `.markdown`, `text/markdown`, editable;
* - `builtin.files.text` — any other text, `text/plain`, editable;
* - `builtin.files.binary` — read-only; a read answers an asset entry instead
*   of pretending the bytes are a string;
* - `builtin.files.directory` — read-only, no formats; a resolved directory is
*   NEVER classified as binary (there is nothing to decode).
*/
/** Built-in source id (`builtin.files`). */
const LOCAL_FILE_SOURCE_ID = BUILTIN_SOURCE_IDS.files;
/** The three content types the local source offers. */
const LOCAL_FILE_TYPE_IDS = {
	markdown: "builtin.files.markdown",
	text: "builtin.files.text",
	binary: "builtin.files.binary",
	directory: "builtin.files.directory"
};
/** The host platform's own dialect: what a bare relative input means here. */
const HOST_DIALECT = process.platform === "win32" ? "win32" : "posix";
/** The `node:path` flavour a locator's dialect must be handled with. */
function dialectPath(dialect) {
	return dialect === "win32" ? win32 : posix;
}
/**
* Trim trailing separators while keeping a filesystem root intact (`/`,
* `C:\`, a UNC share root). Two spellings of the same directory/file
* therefore normalize to ONE locator (and one stable clue), which is the
* equality rule the source documents.
*/
function withoutTrailingSeparator(value, dialect) {
	const rootLength = dialectPath(dialect).parse(value).root.length;
	let end = value.length;
	while (end > rootLength && (value[end - 1] === "/" || dialect === "win32" && value[end - 1] === "\\")) end -= 1;
	return end === value.length ? value : value.slice(0, end);
}
/** Extensions rendered through the markdown type (everything else text is plain). */
const MARKDOWN_EXTENSIONS = /* @__PURE__ */ new Set([".md", ".markdown"]);
/**
* Extensions the listing classifies as binary without sniffing. A read still
* sniffs the actual bytes (the verdict that matters is the read's), this list
* only keeps browsing/resolution from having to open every file.
*/
const BINARY_EXTENSIONS = /* @__PURE__ */ new Set([
	".png",
	".jpg",
	".jpeg",
	".gif",
	".webp",
	".svg",
	".bmp",
	".ico",
	".avif",
	".tif",
	".tiff",
	".heic",
	".psd",
	".pdf",
	".zip",
	".gz",
	".tgz",
	".tar",
	".bz2",
	".xz",
	".7z",
	".rar",
	".doc",
	".docx",
	".xls",
	".xlsx",
	".ppt",
	".pptx",
	".odt",
	".ods",
	".odp",
	".mp3",
	".wav",
	".flac",
	".ogg",
	".m4a",
	".mp4",
	".mov",
	".webm",
	".mkv",
	".avi",
	".woff",
	".woff2",
	".ttf",
	".otf",
	".eot",
	".exe",
	".dll",
	".so",
	".dylib",
	".bin",
	".wasm",
	".class",
	".o",
	".a",
	".lib",
	".sqlite",
	".sqlite3",
	".db"
]);
/** MIME hints for the asset entry of a binary read (optional metadata). */
const MIME_TYPES = {
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".webp": "image/webp",
	".svg": "image/svg+xml",
	".bmp": "image/bmp",
	".ico": "image/x-icon",
	".avif": "image/avif",
	".pdf": "application/pdf",
	".zip": "application/zip",
	".gz": "application/gzip",
	".tar": "application/x-tar",
	".7z": "application/x-7z-compressed",
	".wasm": "application/wasm",
	".json": "application/json"
};
/** Format of each editable type. */
const TYPE_FORMATS = {
	[LOCAL_FILE_TYPE_IDS.markdown]: "text/markdown",
	[LOCAL_FILE_TYPE_IDS.text]: "text/plain",
	[LOCAL_FILE_TYPE_IDS.binary]: "application/octet-stream"
};
/** A safe page bound for a cursor walk (a huge offset cannot scan forever). */
const MAX_PAGE_OFFSET = 1e4;
/** The source descriptor (stable host-side metadata; no React here). */
function localFileSourceDescriptor() {
	return {
		sourceId: LOCAL_FILE_SOURCE_ID,
		name: "Local files",
		icon: "files",
		order: 0,
		pluginId: "dsh-better-sidebar",
		types: [
			LOCAL_FILE_TYPE_IDS.markdown,
			LOCAL_FILE_TYPE_IDS.text,
			LOCAL_FILE_TYPE_IDS.binary,
			LOCAL_FILE_TYPE_IDS.directory
		],
		transport: "files",
		capabilities: {
			resolve: true,
			list: true,
			search: true,
			read: true,
			edit: true,
			portable: true
		}
	};
}
/** The three type descriptors the local source registers. */
function localFileTypeDescriptors() {
	return [
		{
			typeId: LOCAL_FILE_TYPE_IDS.markdown,
			sourceId: LOCAL_FILE_SOURCE_ID,
			formats: ["text/markdown"],
			capabilities: {
				read: true,
				edit: true,
				concurrency: "check-before-save"
			}
		},
		{
			typeId: LOCAL_FILE_TYPE_IDS.text,
			sourceId: LOCAL_FILE_SOURCE_ID,
			formats: ["text/plain"],
			capabilities: {
				read: true,
				edit: true,
				concurrency: "check-before-save"
			}
		},
		{
			typeId: LOCAL_FILE_TYPE_IDS.binary,
			sourceId: LOCAL_FILE_SOURCE_ID,
			formats: ["application/octet-stream"],
			capabilities: {
				read: true,
				edit: false,
				concurrency: "none"
			}
		},
		{
			typeId: LOCAL_FILE_TYPE_IDS.directory,
			sourceId: LOCAL_FILE_SOURCE_ID,
			formats: [],
			capabilities: {
				read: false,
				edit: false,
				concurrency: "none"
			}
		}
	];
}
/** Whether a value is a plain record. */
function isRecord$2(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
/** Throw the fixed cancellation category when the caller aborted. */
function throwIfAborted$1(context) {
	if (context.signal?.aborted === true) throw new ClueError("cancelled", "clue operation was cancelled");
}
/** A non-empty string field of an untrusted object. */
function requireString(value, what) {
	if (typeof value !== "string" || value.trim() === "") throw new ClueError("invalid-request", `local file ${what} must be a non-empty string`);
	return value;
}
/** The dialect a raw user path is written in. */
function dialectOfText(text) {
	if (/^[A-Z]:[\\/]/i.test(text) || text.startsWith("\\\\")) return "win32";
	if (text.startsWith("//")) return HOST_DIALECT === "win32" ? "win32" : "posix";
	if (text.startsWith("/")) return "posix";
	return HOST_DIALECT;
}
/**
* Whether raw user text is a URL rather than a local filesystem path.
*
* Auto resolution asks every source about the same text: a pasted
* `https://example.com/doc` belongs to a remote source, not to
* `<workspace>/https:/example.com/doc`. The local source therefore answers
* "no candidate" instead of stat-ing that invented path (which would raise
* `not-found` and, before the service learned to continue, hide the remote
* source entirely). The scheme needs at least two characters on purpose: a
* one-letter prefix (`C://notes/a.md`) is a Windows drive spelling, not a
* URL.
*/
function isUrlText(text) {
	return /^[A-Z][A-Z0-9+.-]+:\/\//i.test(text);
}
/**
* Whether an untrusted locator is shaped like this source's own address at
* all. A locator owned by another source (an HTTP URL record, an issue key)
* is "not mine" during auto resolution; a locator that IS local-file-shaped
* but malformed still fails loudly below.
*/
function isLocalFileLocatorShape(value) {
	if (!isRecord$2(value) || !isRecord$2(value.root)) return false;
	if (value.root.kind !== "workspace" && value.root.kind !== "external") return false;
	return typeof value.path === "string" && (value.dialect === "posix" || value.dialect === "win32");
}
/**
* Expand a leading `~` to the host user's home directory.
*
* A pasted `~/notes/a.md` is an absolute host path, not a workspace-relative
* literal: the built-in local source follows the same expansion every host fs
* route already applies (`resolveTarget` in path-security.ts), so the same
* text resolves to the same file through both surfaces. Only the bare `~` and
* `~/` / `~\` spellings expand; `~user` is intentionally not a thing here.
*/
function expandHome(text) {
	if (text === "~") return homedir();
	if (text.startsWith("~/") || text.startsWith("~\\")) return join(homedir(), text.slice(2));
	return text;
}
/** Whether `path` is absolute in `dialect` (never the host's own guess). */
function isAbsoluteIn(dialect, path) {
	return dialect === "win32" ? win32.isAbsolute(path) : posix.isAbsolute(path);
}
/**
* Normalize one path with its own dialect. Workspace-relative paths must stay
* inside the workspace after normalization (an explicit `../` cannot climb
* out); external paths must stay absolute.
*/
function normalizePath(path, dialect, kind) {
	const flavour = dialectPath(dialect);
	if (kind === "external") {
		if (!flavour.isAbsolute(path)) throw new ClueError("invalid-request", "an external local file locator needs an absolute path");
		return withoutTrailingSeparator(flavour.normalize(path), dialect);
	}
	const normalized = flavour.normalize(path === "" ? "." : path);
	const rootless = withoutTrailingSeparator(normalized === "." ? "" : normalized, dialect);
	if (rootless === "" || rootless === ".") return "";
	if (flavour.isAbsolute(rootless) || rootless === ".." || rootless.startsWith(`..${flavour.sep}`)) throw new ClueError("invalid-request", "a workspace-local file path must stay inside its workspace");
	return rootless;
}
/**
* Parse and canonicalize an untrusted locator. The returned form is the
* equality basis: every source operation normalizes before comparing.
* @param locator - the raw locator.
*/
function normalizeLocalFileLocator(locator) {
	const raw = locator;
	if (!isRecord$2(raw) || !isRecord$2(raw.root)) throw new ClueError("invalid-request", "a local file locator needs a root, a path and a dialect");
	const dialect = raw.dialect === "win32" || raw.dialect === "posix" ? raw.dialect : (() => {
		throw new ClueError("invalid-request", "a local file locator needs a posix or win32 dialect");
	})();
	if (typeof raw.path !== "string") throw new ClueError("invalid-request", "a local file locator needs a path");
	const rawPath = raw.path;
	const root = raw.root;
	if (root.kind === "workspace") return {
		root: {
			kind: "workspace",
			workspaceId: requireString(root.workspaceId, "workspace id")
		},
		path: normalizePath(rawPath, dialect, "workspace"),
		dialect
	};
	if (root.kind === "external") {
		if (rawPath === "") throw new ClueError("invalid-request", "an external local file locator needs a path");
		return {
			root: { kind: "external" },
			path: normalizePath(rawPath, dialect, "external"),
			dialect
		};
	}
	throw new ClueError("invalid-request", "a local file locator root must be a workspace or external root");
}
/** Stable equality key of a normalized locator (win32 paths fold case). */
function localFileLocatorKey(locator) {
	const path = locator.dialect === "win32" ? locator.path.toLowerCase() : locator.path;
	return `${locator.root.kind === "workspace" ? `workspace:${locator.root.workspaceId}` : "external"}\u0000${locator.dialect}\u0000${path}`;
}
/** Build a workspace-root locator for an id + relative path. */
function workspaceLocator(workspaceId, path, dialect = HOST_DIALECT) {
	return {
		root: {
			kind: "workspace",
			workspaceId
		},
		path,
		dialect
	};
}
/** Build an external locator for an absolute path. */
function externalLocator(path, dialect = HOST_DIALECT) {
	return {
		root: { kind: "external" },
		path,
		dialect
	};
}
/**
* Turn a raw scope (directory) into a locator. Absent scope = the workspace
* root; a string is the same text a resolve accepts; an object may carry an
* existing locator or a path.
*/
function scopeLocator(scope, context) {
	if (scope === void 0 || scope === null) return workspaceLocator(context.workspaceId, "", HOST_DIALECT);
	if (typeof scope === "string") return locatorOfText(scope, context);
	if (isRecord$2(scope)) {
		if (scope.locator !== void 0) return normalizeLocalFileLocator(scope.locator);
		if (typeof scope.path === "string") return locatorOfText(scope.path, context);
		if (Object.keys(scope).length === 0) return workspaceLocator(context.workspaceId, "", HOST_DIALECT);
	}
	throw new ClueError("invalid-request", "a local file scope must be a path, a locator or an object carrying one");
}
/** Parse user text into a locator (absolute = external, relative = workspace). */
function locatorOfText(text, context) {
	const trimmed = text.trim();
	if (trimmed === "") throw new ClueError("invalid-request", "a local file path is required");
	const expanded = expandHome(trimmed);
	const dialect = dialectOfText(expanded);
	if (isAbsoluteIn(dialect, expanded)) return externalLocator(normalizePath(expanded, dialect, "external"), dialect);
	return workspaceLocator(context.workspaceId, normalizePath(expanded, dialect, "workspace"), dialect);
}
/**
* Reject a workspace locator that belongs to a different workspace.
*
* A workspace locator stores its resolution root by `workspaceId` (see the
* module header). Resolving it against `context.workspacePath` without this
* check would read a file in the CALLER's workspace while the locator claims
* another one — a copied/foreign locator would silently point at the wrong
* file. The reference is refused instead.
*/
function requireOwnWorkspace(locator, context) {
	if (locator.root.kind === "workspace" && locator.root.workspaceId !== context.workspaceId) throw new ClueError("invalid-request", `the local file reference belongs to workspace "${locator.root.workspaceId}", not "${context.workspaceId}"`);
}
/** Absolute host path of a locator, resolved against its own root. */
function absolutePathOf(locator, context) {
	if (locator.dialect !== HOST_DIALECT) throw new ClueError("unsupported", `a ${locator.dialect} file reference cannot be read on a ${HOST_DIALECT} host`);
	if (locator.root.kind === "external") return locator.path;
	requireOwnWorkspace(locator, context);
	if (context.workspacePath === void 0 || context.workspacePath === "") throw new ClueError("dependency-missing", "the workspace directory is unknown to the host registry");
	return locator.path === "" ? context.workspacePath : join(context.workspacePath, locator.path);
}
/** The type a path is listed/resolved as (extension heuristic, read sniffs). */
function localFileTypeOf(path, dialect = HOST_DIALECT) {
	const ext = dialectPath(dialect).extname(path).toLowerCase();
	if (MARKDOWN_EXTENSIONS.has(ext)) return LOCAL_FILE_TYPE_IDS.markdown;
	if (BINARY_EXTENSIONS.has(ext)) return LOCAL_FILE_TYPE_IDS.binary;
	return LOCAL_FILE_TYPE_IDS.text;
}
/** Display title of a path in its own dialect. */
function titleOf(locator) {
	const name = dialectPath(locator.dialect).basename(locator.path);
	return name === "" || name === "." ? locator.root.kind === "workspace" ? "Workspace" : locator.path : name;
}
/** MIME hint of a path (only used to describe binary assets). */
function mimeOf(path) {
	const ext = extname(path).toLowerCase();
	return MIME_TYPES[ext] ?? "application/octet-stream";
}
/** The opaque baseline a loadEdit hands back and a saveEdit compares. */
function revisionOf(info) {
	return `${info.mtimeMs}:${info.size}`;
}
/**
* Display metadata of one local file.
*
* The path comes from the locator (no filesystem call). Size/mtime are added
* ONLY when the caller already performed the read/stat that needs them: a
* directory listing never stats every row just to render metadata.
*/
function fileInfoOf(locator, stat) {
	const path = locator.path === "" ? void 0 : locator.path;
	const updatedAt = stat === void 0 ? void 0 : isoInstantOf(stat.mtimeMs, "ms");
	if (path === void 0 && stat === void 0) return void 0;
	return {
		...path === void 0 ? {} : { path },
		...stat === void 0 ? {} : { sizeBytes: stat.size },
		...updatedAt === void 0 ? {} : { updatedAt }
	};
}
/** A bounded page limit from the source call (service already validates it). */
function pageLimitOf$1(input) {
	const limit = input.limit ?? 100;
	if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new ClueError("invalid-request", "a local file page limit must be between 1 and 500");
	return limit;
}
/** The opaque offset a cursor carries (absent = 0). */
function cursorOffsetOf(cursor) {
	if (cursor === void 0 || cursor === "") return 0;
	if (!/^\d+$/.test(cursor)) throw new ClueError("invalid-request", "the local file cursor is not valid");
	const offset = Number(cursor);
	if (!Number.isSafeInteger(offset) || offset > MAX_PAGE_OFFSET) throw new ClueError("invalid-request", "the local file cursor is out of range");
	return offset;
}
/** Build one candidate from a path under `scope`. */
function candidateOf(locator, isDir, relativeTitle) {
	const typeId = isDir ? LOCAL_FILE_TYPE_IDS.directory : localFileTypeOf(locator.path, locator.dialect);
	const meta = isDir ? { kind: "directory" } : { kind: "file" };
	const info = fileInfoOf(locator);
	return {
		sourceId: LOCAL_FILE_SOURCE_ID,
		typeId,
		locator,
		title: relativeTitle ?? titleOf(locator),
		...locator.root.kind === "workspace" && locator.path !== "" ? { subtitle: locator.path } : {},
		...info === void 0 ? {} : { info },
		meta
	};
}
/** Child locator: workspace-relative joins keep the scope's dialect. */
function childLocator(scope, name) {
	const flavour = dialectPath(scope.dialect);
	const path = flavour.join(scope.path === "" ? "." : scope.path, name);
	return scope.root.kind === "workspace" ? workspaceLocator(scope.root.workspaceId, normalizePath(path, scope.dialect, "workspace"), scope.dialect) : externalLocator(flavour.normalize(path), scope.dialect);
}
/** Whether `candidate` is `root` itself or one of its descendants. */
function isWithin(flavour, root, candidate) {
	const relativePath = flavour.relative(root, candidate);
	return relativePath === "" || !flavour.isAbsolute(relativePath) && relativePath !== ".." && !relativePath.startsWith(`..${flavour.sep}`);
}
/**
* Map one search match onto a locator.
*
* Most queries answer scope-relative '/'-separated paths, but a direct-path
* query (`./a.md`, `~/x`, an absolute path) makes `searchFiles` answer the
* RESOLVED absolute target. An in-workspace absolute target must become the
* SAME workspace locator `resolve('./a.md')` produces — otherwise one file
* gets two stable clue ids (dedupe and portability break). A target outside
* the declared scope is dropped: a search never reports resources outside
* its own range.
*/
function searchedLocator(scope, absoluteScope, match, context) {
	const flavour = dialectPath(scope.dialect);
	if (isAbsoluteIn(scope.dialect, match)) {
		const absoluteMatch = flavour.normalize(match);
		if (!isWithin(flavour, absoluteScope, absoluteMatch)) return void 0;
		if (scope.root.kind === "external") return externalLocator(absoluteMatch, scope.dialect);
		const workspacePath = context.workspacePath;
		if (workspacePath === void 0 || workspacePath === "") throw new ClueError("dependency-missing", "the workspace directory is unknown to the host registry");
		if (!isWithin(flavour, workspacePath, absoluteMatch)) return void 0;
		return workspaceLocator(scope.root.workspaceId, normalizePath(flavour.relative(workspacePath, absoluteMatch), scope.dialect, "workspace"), scope.dialect);
	}
	const joined = flavour.join(scope.path === "" ? "." : scope.path, ...match.split("/"));
	return scope.root.kind === "workspace" ? workspaceLocator(scope.root.workspaceId, normalizePath(joined, scope.dialect, "workspace"), scope.dialect) : externalLocator(flavour.normalize(joined), scope.dialect);
}
/** The format of one type id, refusing unknown/foreign ids loudly. */
function formatOf(typeId) {
	const format = TYPE_FORMATS[typeId];
	if (format === void 0) throw new ClueError("unsupported", `the local file source does not offer type "${typeId}"`);
	return format;
}
/** Asset entry of one binary read. */
function assetOf(absolute, size) {
	return {
		kind: "open",
		path: absolute,
		mime: mimeOf(absolute),
		size
	};
}
/** Permission bits a directory needs for a listing / search walk. */
const DIRECTORY_ACCESS = constants.R_OK | constants.X_OK;
/** Permission bits a file needs for a read / edit load / save preflight. */
const FILE_ACCESS = constants.R_OK;
/**
* Preflight the host user's permission on a path.
*
* The shared filesystem helpers (`listDirectory`, `searchFiles`, `readText`,
* `readPage`) wrap every failure as `SidebarError('fs-error')`, which loses the
* errno the clue categories need. `stat` succeeds on an entry the user may not
* read, so an explicit access probe is the cheap way to answer
* `permission-denied` instead of falling back to `failed` — or, for search, to
* an empty result that looks like "nothing matched".
*/
async function requireAccess(absolute, mode) {
	await access(absolute, mode).catch((error) => {
		throw normalizeFileError(error, absolute);
	});
}
/**
* Stat the scope itself before listing/searching it. `listDirectory` and
* `searchFiles` turn a missing/file scope into their own route errors (or, for
* search, an empty result), which loses the clue categories: a missing
* directory is `not-found`, a file is `unsupported`, an unreadable directory is
* `permission-denied`.
*/
async function requireDirectoryScope(absolute) {
	if (!(await stat(absolute).catch((error) => {
		throw normalizeFileError(error, absolute);
	})).isDirectory()) throw new ClueError("unsupported", `"${absolute}" is not a directory`);
	await requireAccess(absolute, DIRECTORY_ACCESS);
}
/**
* The cursor of the next page, or undefined at the paging bound.
*
* The source must never emit a cursor it would itself reject:
* {@link cursorOffsetOf} refuses offsets above {@link MAX_PAGE_OFFSET}, so a
* page that crosses that bound ends the walk (`limited` stays true) instead of
* handing the caller an unusable cursor.
*/
function nextCursorOf(offset, limit, hasMore) {
	if (!hasMore) return void 0;
	const next = offset + limit;
	return next <= MAX_PAGE_OFFSET ? String(next) : void 0;
}
/** List one directory page. */
async function listDirectoryPage(scope, input, context) {
	throwIfAborted$1(context);
	const absolute = absolutePathOf(scope, context);
	await requireDirectoryScope(absolute);
	throwIfAborted$1(context);
	const offset = cursorOffsetOf(input.cursor);
	const limit = pageLimitOf$1(input);
	const listing = await listDirectory(absolute, Math.min(offset + limit + 1, 10501)).catch((error) => {
		throw normalizeFileError(error, absolute);
	});
	throwIfAborted$1(context);
	const page = listing.entries.slice(offset, offset + limit);
	const hasMore = listing.entries.length > offset + limit;
	const items = page.map((entry) => candidateOf(childLocator(scope, entry.name), entry.isDir));
	const nextCursor = nextCursorOf(offset, limit, hasMore);
	return {
		items,
		...nextCursor === void 0 ? {} : { nextCursor },
		...listing.truncated ? {} : { total: listing.entries.length },
		...hasMore || listing.truncated ? { limited: true } : {}
	};
}
/** Search below one directory page. */
async function searchDirectoryPage(scope, input, context) {
	throwIfAborted$1(context);
	const absolute = absolutePathOf(scope, context);
	await requireDirectoryScope(absolute);
	throwIfAborted$1(context);
	const query = typeof input.query === "string" ? input.query : "";
	if (query.trim() === "") return {
		items: [],
		total: 0
	};
	const offset = cursorOffsetOf(input.cursor);
	const limit = pageLimitOf$1(input);
	const result = await searchFiles(absolute, query, { maxMatches: Math.min(offset + limit + 1, 10501) }).catch((error) => {
		throw normalizeFileError(error, absolute);
	});
	throwIfAborted$1(context);
	const dirs = new Set(result.dirs);
	const page = result.matches.slice(offset, offset + limit);
	const items = [];
	/** Matches dropped for being outside the declared scope (direct paths). */
	let offScope = 0;
	for (const match of page) {
		const locator = searchedLocator(scope, absolute, match, context);
		if (locator === void 0) {
			offScope += 1;
			continue;
		}
		items.push(candidateOf(locator, dirs.has(match)));
	}
	const hasMore = result.matches.length > offset + limit;
	const nextCursor = nextCursorOf(offset, limit, hasMore);
	return {
		items,
		...nextCursor === void 0 ? {} : { nextCursor },
		...result.truncated ? {} : { total: result.matches.length - offScope },
		...hasMore || result.truncated ? { limited: true } : {}
	};
}
/** Normalize a filesystem failure without echoing raw transport output. */
function normalizeFileError(error, path) {
	if (error instanceof ClueError) return error;
	const cause = error?.cause;
	const code = error?.code ?? cause?.code;
	if (code === "ENOENT") return new ClueError("not-found", `"${path}" does not exist`);
	if (code === "EACCES" || code === "EPERM") return new ClueError("permission-denied", `"${path}" is not readable by the host user`);
	if (code === "EISDIR") return new ClueError("unsupported", `"${path}" is a directory`);
	return new ClueError("failed", `the local file operation failed for "${path}"`);
}
/** Binary read of one file (no text projection is invented). */
function binaryReadResult(locator, absolute, info, fetchedAt, limited = false) {
	return {
		format: TYPE_FORMATS[LOCAL_FILE_TYPE_IDS.binary],
		data: {
			kind: "binary",
			path: absolute,
			size: info.size
		},
		revision: revisionOf(info),
		fetchedAt,
		assets: [assetOf(absolute, info.size)],
		info: fileInfoOf(locator, info),
		...limited ? { limited: true } : {}
	};
}
/** Read one local file, explicitly paged for large text. */
async function readFileContent(typeId, locator, offset, context) {
	throwIfAborted$1(context);
	const format = formatOf(typeId);
	const absolute = absolutePathOf(locator, context);
	const info = await stat(absolute).catch((error) => {
		throw normalizeFileError(error, absolute);
	});
	if (info.isDirectory()) throw new ClueError("unsupported", `"${absolute}" is a directory`);
	await requireAccess(absolute, FILE_ACCESS);
	if (typeId === LOCAL_FILE_TYPE_IDS.binary || localFileTypeOf(locator.path, locator.dialect) === LOCAL_FILE_TYPE_IDS.binary) return binaryReadResult(locator, absolute, info, (/* @__PURE__ */ new Date()).toISOString());
	const result = await readText(absolute).catch((error) => {
		throw normalizeFileError(error, absolute);
	});
	throwIfAborted$1(context);
	const fetchedAt = (/* @__PURE__ */ new Date()).toISOString();
	if (result.kind === "binary") return binaryReadResult(locator, absolute, result, fetchedAt);
	if (result.kind === "too-large" || offset !== void 0) {
		const page = await readPage(absolute, offset !== void 0 && offset > 0 ? offset : 0).catch((error) => {
			throw normalizeFileError(error, absolute);
		});
		throwIfAborted$1(context);
		return {
			format,
			data: { text: page.text },
			revision: revisionOf(page),
			fetchedAt,
			text: page.text,
			info: fileInfoOf(locator, page),
			limited: !page.eof,
			...page.eof ? {} : { nextOffset: page.nextOffset }
		};
	}
	return {
		format,
		data: { text: result.content },
		revision: revisionOf(result),
		fetchedAt,
		text: result.content,
		info: fileInfoOf(locator, result),
		limited: false
	};
}
/** Load one editable document (the full text + its opaque baseline). */
async function loadEditDocument(typeId, locator, context) {
	throwIfAborted$1(context);
	const format = formatOf(typeId);
	if (typeId === LOCAL_FILE_TYPE_IDS.binary || localFileTypeOf(locator.path, locator.dialect) === LOCAL_FILE_TYPE_IDS.binary) throw new ClueError("unsupported", "a binary local file is read-only");
	const absolute = absolutePathOf(locator, context);
	if ((await stat(absolute).catch((error) => {
		throw normalizeFileError(error, absolute);
	})).isDirectory()) throw new ClueError("unsupported", `"${absolute}" is a directory`);
	await requireAccess(absolute, FILE_ACCESS);
	const result = await readText(absolute).catch((error) => {
		throw normalizeFileError(error, absolute);
	});
	if (result.kind === "binary") throw new ClueError("unsupported", "a binary local file cannot be edited");
	if (result.kind === "too-large") throw new ClueError("unsupported", `"${absolute}" exceeds the editable size limit (${MAX_EDITABLE_BYTES} bytes)`);
	return {
		format,
		data: { text: result.content.replaceAll("\r\n", "\n") },
		baseRevision: revisionOf(result),
		info: fileInfoOf(locator, result)
	};
}
/** Save one editable document after re-reading the file's current baseline. */
async function saveEditDocument(typeId, locator, document, context) {
	throwIfAborted$1(context);
	const expectedFormat = formatOf(typeId);
	if (typeId === LOCAL_FILE_TYPE_IDS.binary || localFileTypeOf(locator.path, locator.dialect) === LOCAL_FILE_TYPE_IDS.binary) throw new ClueError("unsupported", "a binary local file is read-only");
	if (document.format !== expectedFormat) throw new ClueError("invalid-request", `the edit format "${document.format}" does not match "${expectedFormat}"`);
	if (!isRecord$2(document.data) || typeof document.data.text !== "string") throw new ClueError("invalid-request", "a local file edit must carry { text: string }");
	const absolute = absolutePathOf(locator, context);
	if (document.baseRevision === void 0 || document.baseRevision === "") throw new ClueError("conflict", "the local file save carries no baseline revision");
	const before = await stat(absolute).catch((error) => {
		if (error?.code === "ENOENT") throw new ClueError("conflict", `"${absolute}" no longer exists on disk`);
		throw normalizeFileError(error, absolute);
	});
	if (before.isDirectory()) throw new ClueError("unsupported", `"${absolute}" is a directory`);
	await requireAccess(absolute, FILE_ACCESS);
	if (document.baseRevision !== revisionOf(before)) throw new ClueError("conflict", `"${absolute}" changed on disk since it was loaded`);
	throwIfAborted$1(context);
	const { encoding, eol } = await fileFormatOf(absolute);
	const encoded = encodeText(restoreEol(document.data.text, eol), encoding);
	if (encoded.length > 5242880) throw new ClueError("unsupported", `the local file edit exceeds the editable size limit (${MAX_EDITABLE_BYTES} bytes)`);
	const tmp = join(dirname(absolute), `.${basename(absolute)}.dsh-clues-tmp-${randomUUID()}.tmp`);
	try {
		await writeFile(tmp, encoded, { flag: "wx" });
		await rename(tmp, absolute);
	} catch {
		await rm(tmp, { force: true }).catch(() => void 0);
		throw new ClueError("failed", `the local file could not be written: "${absolute}"`);
	}
	invalidateDirectoryCache(dirname(absolute));
	const after = await stat(absolute).catch(() => void 0);
	return {
		...after === void 0 ? {} : { revision: revisionOf(after) },
		savedAt: (/* @__PURE__ */ new Date()).toISOString(),
		...after === void 0 ? {} : { info: fileInfoOf(locator, after) }
	};
}
/** Portable locator: workspace-relative only; absolute paths have no share form. */
function portableOf(locator) {
	if (locator.root.kind === "external") return {
		portable: false,
		reason: "an absolute path outside a workspace has no portable reference"
	};
	return {
		portable: true,
		locator
	};
}
/**
* Create the `builtin.files` source registration. The returned object is what
* `CluesService.registerSource` takes; installing it is the caller's job.
*/
function createLocalFileSource() {
	return {
		descriptor: localFileSourceDescriptor(),
		types: localFileTypeDescriptors(),
		operations: {
			async resolve(input, context) {
				throwIfAborted$1(context);
				let locator;
				if (input.locator !== void 0) {
					if (!isLocalFileLocatorShape(input.locator) && input.explicit !== true) return void 0;
					locator = normalizeLocalFileLocator(input.locator);
				} else if (input.text !== void 0) {
					if (isUrlText(input.text.trim())) return void 0;
					locator = locatorOfText(input.text, context);
				} else return;
				const typeId = input.typeId ?? localFileTypeOf(locator.path, locator.dialect);
				if (typeId !== LOCAL_FILE_TYPE_IDS.directory) formatOf(typeId);
				const absolute = absolutePathOf(locator, context);
				const statInfo = await stat(absolute).catch((error) => {
					throw normalizeFileError(error, absolute);
				});
				throwIfAborted$1(context);
				if (statInfo.isDirectory()) return candidateOf(locator, true);
				if (typeId === LOCAL_FILE_TYPE_IDS.directory) throw new ClueError("unsupported", `"${absolute}" is not a directory`);
				return {
					sourceId: LOCAL_FILE_SOURCE_ID,
					typeId,
					locator,
					title: titleOf(locator),
					...locator.root.kind === "workspace" && locator.path !== "" ? { subtitle: locator.path } : {},
					info: fileInfoOf(locator, statInfo),
					meta: {
						kind: "file",
						size: statInfo.size
					}
				};
			},
			async list(input, context) {
				return listDirectoryPage(scopeLocator(input.scope, context), input, context);
			},
			async search(input, context) {
				return searchDirectoryPage(scopeLocator(input.scope, context), input, context);
			},
			async read(input, context) {
				return readFileContent(input.typeId, normalizeLocalFileLocator(input.locator), input.offset, context);
			},
			async loadEdit(input, context) {
				return loadEditDocument(input.typeId, normalizeLocalFileLocator(input.locator), context);
			},
			async saveEdit(input, context) {
				return saveEditDocument(input.typeId, normalizeLocalFileLocator(input.locator), input.document, context);
			},
			async portable(input, context) {
				throwIfAborted$1(context);
				const locator = normalizeLocalFileLocator(input.locator);
				requireOwnWorkspace(locator, context);
				return portableOf(locator);
			},
			normalizeLocator(locator, context) {
				const normalized = normalizeLocalFileLocator(locator);
				requireOwnWorkspace(normalized, context);
				return normalized;
			},
			locatorKey(locator) {
				return localFileLocatorKey(normalizeLocalFileLocator(locator));
			}
		}
	};
}
// src/clues/context/tokens.ts
/**
* The stable clue reference protocol (S5).
*
* One spelling, shared by the composer codec, the prompt injection text and
* the agent tools:
*
* - `[[dsh-clue:<id>]]` — a live clue (read the CURRENT source content);
* - `[[dsh-cluepack:<id>]]` — a local pack (read its CURRENT members);
* - `[[dsh-clue-snapshot:<snapshotId>]]` — one explicit historical snapshot.
*
* Titles are metadata, never part of the token: {@link escapeClueTitle}
* replaces ASCII brackets with their full-width forms so a hostile or merely
* unlucky title cannot mint a token, and `serializeClueToken` never appends a
* title to the model-facing reference.
*
* This module is pure (no `node:*`, no service access): both halves import it.
*/
/** Opening spellings, one per kind (closed vocabulary). */
const CLUE_TOKEN_PREFIXES = {
	clue: "[[dsh-clue:",
	pack: "[[dsh-cluepack:",
	snapshot: "[[dsh-clue-snapshot:"
};
/**
* One stable id: non-empty, no whitespace, no brackets, no control characters.
* Anything else would make the token boundary ambiguous (or enable injection
* of a second token through an id), so it is refused at serialization time.
*/
const ID_PATTERN = /^[^\s[\]\p{Cc}]+$/u;
/**
* One token occurrence. The lookarounds keep a token from being carved out of
* a longer bracket run (`[[[dsh-clue:x]]]`), which is what makes the boundary
* rule symmetric with the titles' bracket escaping.
*/
const TOKEN_PATTERN = /(?<!\[)\[\[(?:dsh-clue-snapshot|dsh-cluepack|dsh-clue):([^\s[\]\p{Cc}]+)\]\](?!\])/gu;
/** Whether one id can be serialized without breaking the token boundary. */
function isValidClueReferenceId(id) {
	return typeof id === "string" && ID_PATTERN.test(id);
}
/**
* Serialize one stable reference.
* @param kind - the reference kind.
* @param id - the S1 stable id.
* @returns the exact model-facing token.
* @throws {ClueError} `invalid-request` when the id cannot be represented.
*/
function serializeClueToken(kind, id) {
	if (!isValidClueReferenceId(id)) throw new ClueError("invalid-request", `a ${kind} reference needs a stable id without whitespace, brackets or control characters`);
	return `${CLUE_TOKEN_PREFIXES[kind]}${id}]]`;
}
/** The kind named by a matched token's opening spelling. */
function kindOfRaw(raw) {
	if (raw.startsWith(CLUE_TOKEN_PREFIXES.snapshot)) return "snapshot";
	if (raw.startsWith(CLUE_TOKEN_PREFIXES.pack)) return "pack";
	return "clue";
}
/**
* Parse a reference that must occupy the whole input (surrounding whitespace
* is allowed).
* @param text - candidate text.
* @returns the token, or undefined when the input is not exactly one token.
*/
function parseClueToken(text) {
	if (typeof text !== "string") return void 0;
	const trimmed = text.trim();
	const match = TOKEN_PATTERN.exec(trimmed);
	TOKEN_PATTERN.lastIndex = 0;
	if (match === null || match.index !== 0 || match[0].length !== trimmed.length) return void 0;
	const raw = match[0];
	return {
		kind: kindOfRaw(raw),
		id: match[1],
		raw
	};
}
/**
* Every reference occurrence in free text, in order.
* @param text - text possibly carrying reference tokens.
*/
function parseClueTokens(text) {
	if (typeof text !== "string") return [];
	const tokens = [];
	TOKEN_PATTERN.lastIndex = 0;
	for (const match of text.matchAll(TOKEN_PATTERN)) {
		const raw = match[0];
		tokens.push({
			kind: kindOfRaw(raw),
			id: match[1],
			raw
		});
	}
	return tokens;
}
BUILTIN_SOURCE_IDS.githubIssues, BUILTIN_SOURCE_IDS.githubPulls;
// src/clues/sources/github/url.ts
/** GitHub account names: alphanumeric + hyphens, starting alphanumeric. */
const OWNER_PATTERN = /^[A-Z0-9][A-Z0-9-]{0,38}$/i;
/** GitHub repository names: alphanumeric plus `.`, `_`, `-`. */
const REPO_PATTERN = /^[\w.-]{1,100}$/;
/** Whether one owner segment is a valid GitHub account/org login. */
function isOwner(value) {
	return OWNER_PATTERN.test(value);
}
/** Whether one repository segment is a usable name. */
function isRepoName(value) {
	return REPO_PATTERN.test(value) && value !== "." && value !== "..";
}
/**
* Parse one explicit repository range: `owner/repo` or a repository URL
* (`https://github.com/owner/repo`). A resource URL is NOT a repository
* scope; it names one issue/PR.
*
* @param text - user-supplied range text.
*/
function parseGithubRepoRef(text) {
	if (typeof text !== "string") return void 0;
	const trimmed = text.trim();
	if (/^https?:\/\//i.test(trimmed)) {
		let url;
		try {
			url = new URL(trimmed);
		} catch {
			return;
		}
		if (url.protocol !== "http:" && url.protocol !== "https:") return void 0;
		if (url.hostname !== "github.com" || url.port !== "") return void 0;
		if (url.username !== "" || url.password !== "") return void 0;
		const match = /^\/([^/]+)\/([^/]+)\/?$/.exec(url.pathname);
		if (match === null) return void 0;
		const owner = match[1];
		const repo = match[2];
		if (owner === void 0 || repo === void 0 || !isOwner(owner) || !isRepoName(repo)) return void 0;
		return {
			owner,
			repo
		};
	}
	const match = /^([^/\s#?]+)\/([^/\s#?]+)$/.exec(trimmed);
	if (match === null) return void 0;
	const owner = match[1];
	const repo = match[2];
	if (owner === void 0 || repo === void 0 || !isOwner(owner) || !isRepoName(repo)) return void 0;
	return {
		owner,
		repo
	};
}
// src/clues/default-scope.ts
/** Read-only, fresh defaults from the registered workspace; no CLI auth or persistence. */
const GIT_TIMEOUT_MS = 3e3;
const GIT_MAX_BYTES = 65536;
/** Reduce supported clone transports to a credential-free canonical repo reference. */
function githubRepoOfRemote(value) {
	const text = value.trim();
	let pathname;
	const scp = /^git@github\.com:([^\s?#]+)$/i.exec(text);
	if (scp !== null) pathname = scp[1];
	else {
		let url;
		try {
			url = new URL(text);
		} catch {
			return;
		}
		if (url.hostname.toLowerCase() !== "github.com" || url.port !== "" || url.search !== "" || url.hash !== "") return void 0;
		if (url.protocol !== "https:" && url.protocol !== "ssh:") return void 0;
		pathname = url.pathname.replace(/^\//, "");
	}
	const repo = parseGithubRepoRef(pathname.replace(/\/$/, "").replace(/\.git$/i, ""));
	return repo === void 0 ? void 0 : `${repo.owner}/${repo.repo}`;
}
/** Only canonical repo names leave this function; raw git output stays private. */
function scopeOfRemotes(output) {
	const remotes = /* @__PURE__ */ new Map();
	for (const entry of output.split("\0")) {
		const separator = entry.indexOf("\n");
		if (separator < 0) continue;
		const name = /^remote\.(.+)\.url$/.exec(entry.slice(0, separator))?.[1];
		const repo = githubRepoOfRemote(entry.slice(separator + 1));
		if (name === void 0 || repo === void 0) continue;
		const repos = remotes.get(name) ?? /* @__PURE__ */ new Set();
		repos.add(repo);
		remotes.set(name, repos);
	}
	const result = (repo) => ({ scope: {
		repo,
		state: "open"
	} });
	for (const preferred of ["origin", "upstream"]) {
		const repos = remotes.get(preferred);
		if (repos === void 0) continue;
		if (repos.size > 1) return { reason: "ambiguous-github-remotes" };
		return result([...repos][0]);
	}
	const repos = new Set([...remotes.values()].flatMap((values) => [...values]));
	if (repos.size === 0) return { reason: "no-github-remote" };
	if (repos.size > 1) return { reason: "ambiguous-github-remotes" };
	return result([...repos][0]);
}
/** Resolves without running gh/lark, so it also works before installing either dependency. */
async function inferClueDefaultScope(sourceId, workspacePath) {
	if (sourceId === BUILTIN_SOURCE_IDS.feishuDocs) return { scope: { kind: "drive-root" } };
	if (sourceId !== BUILTIN_SOURCE_IDS.githubIssues && sourceId !== BUILTIN_SOURCE_IDS.githubPulls) return { reason: "no-default" };
	if (workspacePath === void 0) return { reason: "workspace-unavailable" };
	try {
		return scopeOfRemotes(await runGit(workspacePath, [
			"config",
			"--local",
			"--null",
			"--get-regexp",
			"^remote\\..*\\.url$"
		], GIT_TIMEOUT_MS, { maxBytes: GIT_MAX_BYTES }));
	} catch (error) {
		if (error instanceof Error && error.message === "git exited with 1") return { reason: "no-github-remote" };
		return { reason: "git-unavailable" };
	}
}
// src/clues/discussion.ts
/** One discussion schema shared by sources, HTTP, snapshots and cluepack import/export. */
function isRecord$1(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
/**
* Maximum number of comments one COMPLETE captured discussion may carry.
*
* A snapshot stores the aggregated multi-page discussion (the source pages
* remain bounded separately), so this bound covers the whole captured
* resource rather than one wire page. Share import/export uses the same
* validator and therefore the same limit.
*/
const MAX_DISCUSSION_PAGE_ITEMS = 1e4;
/** Deepest JSON value accepted inside one anchor locator (matches the manifest). */
const MAX_DISCUSSION_JSON_DEPTH = 64;
/** The strict ISO-8601 form captured discussion fetch times must use. */
const DISCUSSION_ISO_TIMESTAMP = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/;
/** Days in one proleptic Gregorian month. */
function daysInMonth(year, month) {
	if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
	return [
		31,
		28,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31
	][month - 1];
}
/**
* Whether one string is a real ISO-8601 instant, not merely something
* `Date.parse` accepts (Feb 30, hour 24 and a +14:30 offset are all refused).
*
* Kept in sync with the cluepack manifest's writer/reader rule; both ends of a
* share must agree on the exact timestamp spelling.
*/
function isDiscussionIsoTimestamp(value) {
	const match = DISCUSSION_ISO_TIMESTAMP.exec(value);
	if (match === null || Number.isNaN(Date.parse(value))) return false;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const hour = Number(match[4]);
	const minute = Number(match[5]);
	const second = Number(match[6]);
	const zone = match[7];
	if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return false;
	if (hour > 23 || minute > 59 || second > 59) return false;
	if (zone !== "Z") {
		const zoneHour = Number(zone.slice(1, 3));
		const zoneMinute = Number(zone.slice(4, 6));
		if (zoneHour > 14 || zoneMinute > 59 || zoneHour === 14 && zoneMinute !== 0) return false;
	}
	return true;
}
const DISCUSSION_STATUSES = /* @__PURE__ */ new Set([
	"ok",
	"unavailable",
	"not-captured"
]);
const COMMENT_KINDS = /* @__PURE__ */ new Set([
	"comment",
	"reply",
	"review"
]);
const COMMENT_FORMATS = /* @__PURE__ */ new Set(["text/plain", "text/markdown"]);
const COMMENT_ANCHOR_KINDS = /* @__PURE__ */ new Set(["text", "code"]);
const CLUE_ERROR_CATEGORY_SET = new Set(CLUE_ERROR_CATEGORIES);
/**
* Strictly validate one captured discussion page and return a normalized copy.
*
* This is the ONE validator shared by the local snapshot store and share
* import/export: unknown extension keys are dropped, every documented field is
* copied only when it has the documented type, and a malformed page fails with
* `invalid-request` instead of reaching the UI/Agent as a partial object.
*
* An omitted `body` is accepted only for a `review`, where a status-only
* summary is meaningful (contract: "empty review body may be omitted"); it is
* normalized to the empty string so the returned shape always satisfies
* {@link ClueComment}.
*
* @param value - untrusted discussion value (archive JSON or store document).
* @param source - safe context used in the failure message (never raw input).
*/
function parseClueDiscussion(value, source = "discussion") {
	const fail = (detail) => {
		throw new ClueError("invalid-request", `the ${source} is not a valid clue discussion page: ${detail}`);
	};
	const recordOf = (raw, what) => {
		if (!isRecord$1(raw)) fail(`${what} must be a JSON object`);
		return raw;
	};
	const optionalString = (raw, key, what) => {
		const field = raw[key];
		if (field === void 0) return void 0;
		if (typeof field !== "string") fail(`${what}.${key} must be a string`);
		return field;
	};
	const requiredString = (raw, key, what) => {
		const field = raw[key];
		if (typeof field !== "string") fail(`${what}.${key} must be a string`);
		return field;
	};
	const requiredNonBlankString = (raw, key, what) => {
		const field = requiredString(raw, key, what);
		if (field.trim() === "") fail(`${what}.${key} must not be blank`);
		return field;
	};
	const optionalCount = (raw, key, what) => {
		const field = raw[key];
		if (field === void 0) return void 0;
		if (typeof field !== "number" || !Number.isSafeInteger(field) || field < 0) fail(`${what}.${key} must be a non-negative safe integer`);
		return field;
	};
	const optionalBoolean = (raw, key, what) => {
		const field = raw[key];
		if (field === void 0) return void 0;
		if (typeof field !== "boolean") fail(`${what}.${key} must be a boolean`);
		return field;
	};
	/**
	* Deep-clone one JSON value with strict bounds.
	*
	* `JSON.parse(JSON.stringify(...))` silently drops functions/undefined and
	* turns NaN into null; an anchor locator must reject those instead. Cycles,
	* BigInt, non-finite numbers, class instances and values deeper than
	* {@link MAX_DISCUSSION_JSON_DEPTH} are refused. The clone keeps the
	* caller's strings verbatim.
	*/
	const jsonClone = (raw, what, depth = 0, seen = /* @__PURE__ */ new Set()) => {
		if (depth > MAX_DISCUSSION_JSON_DEPTH) fail(`${what} is nested too deeply (limit ${MAX_DISCUSSION_JSON_DEPTH})`);
		if (raw === null || typeof raw === "string" || typeof raw === "boolean") return raw;
		if (typeof raw === "number") {
			if (!Number.isFinite(raw)) fail(`${what} must be a finite JSON number`);
			return raw;
		}
		if (typeof raw !== "object" || raw === null) fail(`${what} must be a JSON value`);
		const objectValue = raw;
		if (seen.has(objectValue)) fail(`${what} must not contain cycles`);
		seen.add(objectValue);
		if (Array.isArray(objectValue)) {
			const clone = objectValue.map((item, index) => jsonClone(item, `${what}[${index}]`, depth + 1, seen));
			seen.delete(objectValue);
			return clone;
		}
		const prototype = Object.getPrototypeOf(objectValue);
		if (prototype !== Object.prototype && prototype !== null) {
			seen.delete(objectValue);
			fail(`${what} must contain only plain JSON objects`);
		}
		if (Object.getOwnPropertySymbols(objectValue).length > 0) {
			seen.delete(objectValue);
			fail(`${what} must not contain symbol keys`);
		}
		const clone = {};
		for (const [key, item] of Object.entries(objectValue)) clone[key] = jsonClone(item, `${what}.${key}`, depth + 1, seen);
		seen.delete(objectValue);
		return clone;
	};
	const personOf = (raw, what) => {
		const record = recordOf(raw, what);
		const id = optionalString(record, "id", what);
		const name = optionalString(record, "name", what);
		const handle = optionalString(record, "handle", what);
		const url = optionalString(record, "url", what);
		const avatarUrl = optionalString(record, "avatarUrl", what);
		return {
			...id === void 0 ? {} : { id },
			...name === void 0 ? {} : { name },
			...handle === void 0 ? {} : { handle },
			...url === void 0 ? {} : { url },
			...avatarUrl === void 0 ? {} : { avatarUrl }
		};
	};
	const anchorOf = (raw, what) => {
		const record = recordOf(raw, what);
		const kind = record.kind;
		if (typeof kind !== "string" || !COMMENT_ANCHOR_KINDS.has(kind)) fail(`${what}.kind must be "text" or "code"`);
		const quote = optionalString(record, "quote", what);
		const revision = optionalString(record, "revision", what);
		let locator;
		if (record.locator !== void 0) {
			recordOf(record.locator, `${what}.locator`);
			locator = jsonClone(record.locator, `${what}.locator`);
		}
		return {
			kind,
			...quote === void 0 ? {} : { quote },
			...revision === void 0 ? {} : { revision },
			...locator === void 0 ? {} : { locator }
		};
	};
	const errorOf = (raw, what) => {
		const record = recordOf(raw, what);
		const category = record.category;
		if (typeof category !== "string" || !CLUE_ERROR_CATEGORY_SET.has(category)) fail(`${what}.category must be a fixed clue error category`);
		return {
			category,
			message: requiredString(record, "message", what)
		};
	};
	const commentOf = (raw, what) => {
		const record = recordOf(raw, what);
		const id = requiredNonBlankString(record, "id", what);
		const kind = record.kind;
		if (typeof kind !== "string" || !COMMENT_KINDS.has(kind)) fail(`${what}.kind must be "comment", "reply" or "review"`);
		const format = record.format;
		if (typeof format !== "string" || !COMMENT_FORMATS.has(format)) fail(`${what}.format must be "text/plain" or "text/markdown"`);
		const rawBody = record.body;
		let body;
		if (typeof rawBody === "string") body = rawBody;
		else if (rawBody === void 0 && kind === "review") body = "";
		else {
			fail(`${what}.body must be a string`);
			body = "";
		}
		const author = record.author === void 0 ? void 0 : personOf(record.author, `${what}.author`);
		const createdAt = optionalString(record, "createdAt", what);
		const updatedAt = optionalString(record, "updatedAt", what);
		const url = optionalString(record, "url", what);
		const replyToId = optionalString(record, "replyToId", what);
		const resolved = optionalBoolean(record, "resolved", what);
		const reviewState = optionalString(record, "reviewState", what);
		const replyCount = optionalCount(record, "replyCount", what);
		const nextRepliesCursor = record.nextRepliesCursor === void 0 ? void 0 : requiredNonBlankString(record, "nextRepliesCursor", what);
		const anchor = record.anchor === void 0 ? void 0 : anchorOf(record.anchor, `${what}.anchor`);
		return {
			id,
			kind,
			format,
			body,
			...author === void 0 ? {} : { author },
			...createdAt === void 0 ? {} : { createdAt },
			...updatedAt === void 0 ? {} : { updatedAt },
			...url === void 0 ? {} : { url },
			...replyToId === void 0 ? {} : { replyToId },
			...resolved === void 0 ? {} : { resolved },
			...reviewState === void 0 ? {} : { reviewState },
			...replyCount === void 0 ? {} : { replyCount },
			...nextRepliesCursor === void 0 ? {} : { nextRepliesCursor },
			...anchor === void 0 ? {} : { anchor }
		};
	};
	const page = recordOf(value, "discussion");
	const status = page.status;
	if (typeof status !== "string" || !DISCUSSION_STATUSES.has(status)) fail("status must be \"ok\", \"unavailable\" or \"not-captured\"");
	const itemsValue = Array.isArray(page.items) ? page.items : fail("items must be an array");
	if (itemsValue.length > 1e4) fail(`items must contain at most ${MAX_DISCUSSION_PAGE_ITEMS} comments`);
	const fetchedAt = requiredNonBlankString(page, "fetchedAt", "discussion");
	if (!isDiscussionIsoTimestamp(fetchedAt)) fail("fetchedAt must be a strict ISO-8601 timestamp");
	const complete = typeof page.complete === "boolean" ? page.complete : fail("complete must be a boolean");
	if (page.coverage !== "document") fail("coverage must be \"document\"");
	const seenCommentIds = /* @__PURE__ */ new Set();
	const items = itemsValue.map((item, index) => {
		const comment = commentOf(item, `items[${index}]`);
		if (seenCommentIds.has(comment.id)) fail("items must not contain duplicate comment ids");
		seenCommentIds.add(comment.id);
		return comment;
	});
	const nextCursor = page.nextCursor === void 0 ? void 0 : requiredNonBlankString(page, "nextCursor", "discussion");
	const total = optionalCount(page, "total", "discussion");
	const error = page.error === void 0 ? void 0 : errorOf(page.error, "error");
	if (complete) {
		if (status !== "ok") fail("complete cannot be true for an unavailable or not-captured discussion");
		if (error !== void 0) fail("complete cannot be true when the discussion carries an error");
		if (nextCursor !== void 0) fail("complete cannot be true when a comment page remains");
		if (items.some((comment) => comment.nextRepliesCursor !== void 0)) fail("complete cannot be true when a reply page remains");
	}
	return {
		status,
		items,
		fetchedAt,
		...nextCursor === void 0 ? {} : { nextCursor },
		...total === void 0 ? {} : { total },
		complete,
		coverage: "document",
		...error === void 0 ? {} : { error }
	};
}
/** Live source pages are smaller than complete captured discussions. */
function normalizeClueComment(value) {
	const item = parseClueDiscussion({
		status: "ok",
		items: [value],
		fetchedAt: "1970-01-01T00:00:00.000Z",
		complete: false,
		coverage: "document"
	}).items[0];
	const fail = () => {
		throw new ClueError("invalid-request", "the source comment exceeds its limit or has an unsafe display field");
	};
	if (item.id.length > 2048 || new TextEncoder().encode(item.body).byteLength > 1 << 20) fail();
	const checked = { ...item };
	if (item.author !== void 0) Object.assign(checked, { author: normalizeClueResourceInfo({ author: item.author }).author });
	for (const key of ["createdAt", "updatedAt"]) {
		const timestamp = item[key];
		if (timestamp !== void 0) {
			if (!isDiscussionIsoTimestamp(timestamp)) fail();
			Object.assign(checked, { [key]: new Date(timestamp).toISOString() });
		}
	}
	if (item.url !== void 0) {
		let url;
		try {
			url = new URL(item.url);
		} catch {
			return fail();
		}
		if (url.protocol !== "http:" && url.protocol !== "https:" || url.username !== "" || url.password !== "") fail();
		Object.assign(checked, { url: url.href });
	}
	if (item.anchor !== void 0 && JSON.stringify(item.anchor).length > 16384) fail();
	return checked;
}
function normalizeClueDiscussion(value) {
	if (!isRecord$1(value) || typeof value.complete !== "boolean" || !Array.isArray(value.items) || value.items.length > 5e3) throw new ClueError("invalid-request", "the source discussion page is invalid or exceeds its limit");
	const parsed = parseClueDiscussion({
		...value,
		complete: false
	});
	const result = {
		...parsed,
		items: parsed.items.map(normalizeClueComment),
		fetchedAt: new Date(parsed.fetchedAt).toISOString(),
		complete: value.complete && parsed.status === "ok" && parsed.error === void 0 && parsed.nextCursor === void 0 && parsed.items.every((item) => item.nextRepliesCursor === void 0)
	};
	if (new TextEncoder().encode(JSON.stringify(result)).byteLength > 8 << 20) throw new ClueError("invalid-request", "the source discussion page exceeds its byte limit");
	return result;
}
// src/clues/store.ts
/**
* Durable clue storage (S1): one state file per host workspace plus one file
* pair per imported snapshot.
*
* Layout (under the plugin's own user-data directory, which is rooted at the
* DSH profile home):
*
* ```
* workspaces/<encoded workspaceId>/state.json
* workspaces/<encoded workspaceId>/snapshots/<snapshotId>.meta.json
* workspaces/<encoded workspaceId>/snapshots/<snapshotId>.content.json
* ```
*
* The workspace component is percent-encoded with `%2E` standing in for every
* dot, so no id (including `.`/`..`) can address the workspaces root itself.
*
* Guarantees this module owns:
* - **atomic writes** — a uniquely named temp sibling is renamed into place, so
*   a crash never leaves a truncated state document;
* - **one serial writer per workspace** — concurrent mutations are queued, so
*   two callers cannot interleave read-modify-write cycles;
* - **revision CAS** — a transaction handed a stale `expectedRevision` is
*   refused with `conflict` and the previous data stays on disk;
* - **loud corruption** — an unparseable/malformed document raises an explicit
*   error instead of being silently replaced with an empty library (which
*   would erase every stable reference);
* - **discussion validation** — one strict `parseClueDiscussion` validator is
*   shared with share import/export; malformed captured discussions fail
*   loudly here and as `invalid-request` there;
* - **snapshot separation** — metadata and content are separate files, so a
*   snapshot can be read without the source that produced it (and a future
*   cache eviction can never touch it).
*/
const STATE_FILE = "state.json";
const SNAPSHOT_DIR = "snapshots";
const WORKSPACES_DIR = "workspaces";
const META_SUFFIX = ".meta.json";
const CONTENT_SUFFIX = ".content.json";
/** A fresh, empty workspace library. */
function emptyWorkspaceState() {
	return {
		revision: 0,
		clues: [],
		packs: [],
		pins: [],
		bindings: []
	};
}
/** Whether a value is a plain JSON object (not null / array). */
function isRecord(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
/** Clone a JSON document without touching the caller's object. */
function cloneJson(value) {
	return JSON.parse(JSON.stringify(value));
}
/**
* The directory owning one workspace's library.
*
* The id is percent-encoded, but `encodeURIComponent` leaves dots untouched:
* the ids `..` and `.` would then name the workspaces root (or its parent)
* instead of a child directory, and two workspaces could end up sharing one
* state file. Escaping every dot before joining, plus the containment check
* below, keeps each id in exactly one directory under `workspaces/`.
* @param root - plugin user-data directory.
* @param workspaceId - host-stable workspace id.
*/
function workspaceStoreDir(root, workspaceId) {
	const workspacesRoot = join(root, WORKSPACES_DIR);
	const component = encodeStorageComponent(workspaceId, "workspace id").replaceAll(".", "%2E");
	const dir = join(workspacesRoot, component);
	const relativePath = relative(workspacesRoot, dir);
	if (relativePath === "" || isAbsolute(relativePath) || relativePath === ".." || relativePath.startsWith(`..${sep}`)) throw new ClueError("failed", `the workspace id "${workspaceId}" is not a valid clue storage name`);
	return dir;
}
/**
* Percent-encode one caller-supplied id for use as a filename component.
*
* `encodeURIComponent` throws a raw URIError for a lone surrogate; the store's
* public contract is the fixed {@link ClueError} vocabulary, so a malformed id
* must not escape as an untyped exception callers cannot branch on.
*/
function encodeStorageComponent(id, what) {
	if (typeof id !== "string" || id === "") throw new ClueError("failed", `the ${what} must be a non-empty string`);
	try {
		return encodeURIComponent(id);
	} catch {
		throw new ClueError("failed", `the ${what} is not a valid clue storage name`);
	}
}
/** Path of one snapshot half (`<encoded id><suffix>` inside the snapshot dir). */
function snapshotFilePath(dir, snapshotId, suffix) {
	return join(dir, `${encodeStorageComponent(snapshotId, "snapshot id")}${suffix}`);
}
/** The state document path of one workspace (exposed for diagnostics/tests). */
function workspaceStatePath(root, workspaceId) {
	return join(workspaceStoreDir(root, workspaceId), STATE_FILE);
}
/** The snapshot directory path of one workspace. */
function workspaceSnapshotDir(root, workspaceId) {
	return join(workspaceStoreDir(root, workspaceId), SNAPSHOT_DIR);
}
/** A loud corruption failure with the document and row context. */
function corrupt(workspaceId, detail) {
	throw new ClueError("failed", `clue library for workspace "${workspaceId}" is corrupt: ${detail}`);
}
/** Whether a stored row is a non-empty string field. */
function isNonEmptyString(value) {
	return typeof value === "string" && value !== "";
}
/** Validate one stored clue row (a malformed element must fail loudly). */
function parseClueRow(raw, workspaceId, index) {
	if (!isRecord(raw) || !isNonEmptyString(raw.id) || !isNonEmptyString(raw.sourceId) || !isNonEmptyString(raw.typeId) || !isRecord(raw.locator) || typeof raw.title !== "string" || !isNonEmptyString(raw.workspaceId) || typeof raw.createdAt !== "string" || typeof raw.updatedAt !== "string") corrupt(workspaceId, `clues[${index}] is not a valid clue row`);
	if (raw.workspaceId !== workspaceId) corrupt(workspaceId, `clues[${index}] belongs to workspace "${String(raw.workspaceId)}"`);
	if (raw.unresolved !== void 0) {
		const unresolved = raw.unresolved;
		if (!isRecord(unresolved) || !isNonEmptyString(unresolved.reason)) corrupt(workspaceId, `clues[${index}].unresolved is not a valid unresolved marker`);
		if (unresolved.portable !== void 0) {
			const portable = unresolved.portable;
			if (!isRecord(portable) || typeof portable.portable !== "boolean" || portable.locator !== void 0 && !isRecord(portable.locator) || portable.reason !== void 0 && typeof portable.reason !== "string") corrupt(workspaceId, `clues[${index}].unresolved.portable is not a valid portable reference`);
		}
	}
	if (raw.subtitle !== void 0) {
		if (typeof raw.subtitle !== "string" || raw.subtitle === "" || raw.subtitle.length > 500) corrupt(workspaceId, `clues[${index}].subtitle is not a valid display subtitle`);
	}
	let info;
	if (raw.info !== void 0) try {
		info = normalizeClueResourceInfo(raw.info, `clues[${index}].info`);
	} catch {
		corrupt(workspaceId, `clues[${index}].info is not a valid resource metadata snapshot`);
	}
	return {
		...raw,
		...info === void 0 ? {} : { info }
	};
}
/** Validate one stored pack row. */
function parsePackRow(raw, workspaceId, index) {
	if (!isRecord(raw) || !isNonEmptyString(raw.id) || typeof raw.name !== "string" || !isNonEmptyString(raw.workspaceId) || !Array.isArray(raw.members) || raw.members.some((member) => !isNonEmptyString(member)) || typeof raw.revision !== "number" || !Number.isInteger(raw.revision) || raw.revision < 0 || typeof raw.createdAt !== "string" || typeof raw.updatedAt !== "string") corrupt(workspaceId, `packs[${index}] is not a valid pack row`);
	if (raw.workspaceId !== workspaceId) corrupt(workspaceId, `packs[${index}] belongs to workspace "${String(raw.workspaceId)}"`);
	return raw;
}
/** Validate one stored pin row. */
function parsePinRow(raw, workspaceId, index) {
	if (!isRecord(raw) || !isNonEmptyString(raw.workspaceId) || !isNonEmptyString(raw.clueId) || typeof raw.createdAt !== "string") corrupt(workspaceId, `pins[${index}] is not a valid pin row`);
	if (raw.workspaceId !== workspaceId) corrupt(workspaceId, `pins[${index}] belongs to workspace "${String(raw.workspaceId)}"`);
	return raw;
}
/** Validate one stored binding row. */
function parseBindingRow(raw, workspaceId, index) {
	const target = isRecord(raw) ? raw.target : void 0;
	const validTarget = isRecord(target) && (target.kind === "clue" && isNonEmptyString(target.clueId) || target.kind === "pack" && isNonEmptyString(target.packId));
	if (!isRecord(raw) || !isNonEmptyString(raw.workspaceId) || !validTarget || typeof raw.createdAt !== "string") corrupt(workspaceId, `bindings[${index}] is not a valid binding row`);
	if (raw.workspaceId !== workspaceId) corrupt(workspaceId, `bindings[${index}] belongs to workspace "${String(raw.workspaceId)}"`);
	return raw;
}
/**
* Reject a repeated stable id inside one state collection. Ids are the
* library's durable identity: a duplicated row makes "find by id" ambiguous
* and silently hides one of the two records, so the document is corrupt.
*/
function requireUniqueIds(rows, key, workspaceId) {
	const seen = /* @__PURE__ */ new Set();
	for (const row of rows) {
		if (seen.has(row.id)) corrupt(workspaceId, `${key} contains duplicate id "${row.id}"`);
		seen.add(row.id);
	}
}
/** Parse one stored state document, rejecting malformed shapes loudly. */
function parseState(text, workspaceId) {
	let raw;
	try {
		raw = JSON.parse(text);
	} catch {
		throw new ClueError("failed", `clue library for workspace "${workspaceId}" is corrupt: ${STATE_FILE} is not valid JSON`);
	}
	if (!isRecord(raw) || typeof raw.revision !== "number" || !Number.isInteger(raw.revision) || raw.revision < 0) throw new ClueError("failed", `clue library for workspace "${workspaceId}" is corrupt: ${STATE_FILE} has no valid revision`);
	for (const key of [
		"clues",
		"packs",
		"pins",
		"bindings"
	]) if (!Array.isArray(raw[key])) throw new ClueError("failed", `clue library for workspace "${workspaceId}" is corrupt: ${STATE_FILE}.${key} is not an array`);
	const document = raw;
	const state = {
		revision: document.revision,
		clues: document.clues.map((row, index) => parseClueRow(row, workspaceId, index)),
		packs: document.packs.map((row, index) => parsePackRow(row, workspaceId, index)),
		pins: document.pins.map((row, index) => parsePinRow(row, workspaceId, index)),
		bindings: document.bindings.map((row, index) => parseBindingRow(row, workspaceId, index))
	};
	requireUniqueIds(state.clues, "clues", workspaceId);
	requireUniqueIds(state.packs, "packs", workspaceId);
	return state;
}
/** Whether a path exists (either half of a snapshot is enough to refuse). */
async function fileExists(path) {
	try {
		await access(path);
		return true;
	} catch {
		return false;
	}
}
/** A missing entry is valid only if the nearest existing ancestor is a directory. */
async function isMissingStoreEntry(path, error) {
	if (error.code !== "ENOENT") return false;
	let parent = dirname(path);
	for (;;) {
		try {
			return (await stat(parent)).isDirectory();
		} catch (statError) {
			if (statError.code !== "ENOENT") return false;
		}
		const next = dirname(parent);
		if (next === parent) return false;
		parent = next;
	}
}
/** Read one stored JSON file, or undefined when it does not exist. */
async function readJsonFile(path) {
	let text;
	try {
		text = await readFile(path, "utf8");
	} catch (error) {
		if (await isMissingStoreEntry(path, error)) return void 0;
		throw new ClueError("failed", `clue storage is not readable: ${error instanceof Error ? error.message : String(error)}`);
	}
	try {
		return JSON.parse(text);
	} catch {
		throw new ClueError("failed", `clue storage file "${path}" is corrupt: not valid JSON`);
	}
}
/** Write one JSON document atomically (unique temp sibling + rename). */
async function writeJsonAtomic(path, value) {
	const tmp = `${path}.${randomUUID()}.tmp`;
	try {
		await mkdir(dirname(path), { recursive: true });
		await writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
		await rename(tmp, path);
	} catch (error) {
		await rm(tmp, { force: true }).catch(() => void 0);
		throw new ClueError("failed", `clue storage is not writable: ${error instanceof Error ? error.message : String(error)}`);
	}
}
/**
* One per-workspace durable library. Instances are cheap; callers normally
* share the one created by the clues service.
*/
var CluesStore = class {
	root;
	/** Per-workspace serial writer chain (settled promises, cleaned up). */
	queues = /* @__PURE__ */ new Map();
	constructor(options = {}) {
		this.root = options.root;
	}
	/** Whether a storage root is configured. */
	get available() {
		return this.root !== void 0 && this.root !== "";
	}
	/** The configured storage root (undefined when unavailable). */
	get rootDir() {
		return this.root;
	}
	rootOrThrow() {
		if (this.root === void 0 || this.root === "") throw new ClueError("failed", "clue storage is unavailable: the DSH profile home is unknown");
		return this.root;
	}
	requireWorkspaceId(workspaceId) {
		if (typeof workspaceId !== "string" || workspaceId === "") throw new ClueError("failed", "clue storage requires a non-empty workspace id");
	}
	/**
	* Read one workspace's committed state. A missing document is an empty
	* library (revision 0); a corrupt document is an explicit failure.
	* @param workspaceId - host-stable workspace id.
	*/
	async read(workspaceId) {
		this.requireWorkspaceId(workspaceId);
		const path = workspaceStatePath(this.rootOrThrow(), workspaceId);
		let text;
		try {
			text = await readFile(path, "utf8");
		} catch (error) {
			if (await isMissingStoreEntry(path, error)) return emptyWorkspaceState();
			throw new ClueError("failed", `clue storage is not readable: ${error instanceof Error ? error.message : String(error)}`);
		}
		return parseState(text, workspaceId);
	}
	/**
	* Commit one mutation serially and atomically.
	*
	* @param workspaceId - host-stable workspace id.
	* @param expectedRevision - optional CAS baseline (the state revision the
	*   caller based its edit on); a mismatch refuses with `conflict` and leaves
	*   the old document untouched.
	* @param mutate - mutates the freshly read state in place; its return value
	*   is handed back to the caller.
	* @param options - `writeIf` lets a caller inspect the mutation without
	*   committing it: returning false skips the revision bump and the disk
	*   write (the result still carries the current revision). Used by `ensure`
	*   so an unchanged display snapshot is not a write.
	* @returns the committed workspace revision plus the callback's result.
	*/
	transact(workspaceId, expectedRevision, mutate, options = {}) {
		this.requireWorkspaceId(workspaceId);
		return this.enqueue(workspaceId, async () => {
			const root = this.rootOrThrow();
			const state = await this.read(workspaceId);
			if (expectedRevision !== void 0 && expectedRevision !== state.revision) throw new ClueError("conflict", `clue library for workspace "${workspaceId}" changed: expected revision ${expectedRevision}, found ${state.revision}`);
			const result = mutate(state);
			if (options.writeIf !== void 0 && !options.writeIf(result)) return {
				revision: state.revision,
				result: result === void 0 ? result : cloneJson(result)
			};
			state.revision += 1;
			await writeJsonAtomic(workspaceStatePath(root, workspaceId), state);
			return {
				revision: state.revision,
				result: result === void 0 ? result : cloneJson(result)
			};
		});
	}
	/**
	* Snapshot metadata rows of one workspace (newest first is NOT guaranteed;
	* callers order by {@link ClueSnapshotMeta.fetchedAt} when they need it).
	*/
	async listSnapshots(workspaceId) {
		this.requireWorkspaceId(workspaceId);
		const dir = workspaceSnapshotDir(this.rootOrThrow(), workspaceId);
		let names;
		try {
			names = await readdir(dir);
		} catch (error) {
			if (await isMissingStoreEntry(dir, error)) return [];
			throw new ClueError("failed", `clue snapshots are not readable: ${error instanceof Error ? error.message : String(error)}`);
		}
		const metas = [];
		for (const name of names) {
			if (!name.endsWith(META_SUFFIX)) continue;
			const parsed = await readJsonFile(join(dir, name));
			if (parsed === void 0) continue;
			const idPart = name.slice(0, -10);
			let expectedId;
			try {
				expectedId = decodeURIComponent(idPart);
			} catch {
				throw new ClueError("failed", `clue snapshot metadata "${name}" is corrupt: unreadable snapshot id`);
			}
			metas.push(parseSnapshotMeta(parsed, workspaceId, name, expectedId));
		}
		return metas.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.snapshotId.localeCompare(b.snapshotId));
	}
	/** Read one snapshot's metadata file only. */
	async readSnapshotMeta(workspaceId, snapshotId) {
		this.requireWorkspaceId(workspaceId);
		const path = snapshotFilePath(workspaceSnapshotDir(this.rootOrThrow(), workspaceId), snapshotId, META_SUFFIX);
		const parsed = await readJsonFile(path);
		if (parsed === void 0) throw new ClueError("not-found", `clue snapshot "${snapshotId}" does not exist`);
		return parseSnapshotMeta(parsed, workspaceId, path, snapshotId);
	}
	/** Read one snapshot's content file only (independent of any source). */
	async readSnapshotContent(workspaceId, snapshotId) {
		this.requireWorkspaceId(workspaceId);
		const path = snapshotFilePath(workspaceSnapshotDir(this.rootOrThrow(), workspaceId), snapshotId, CONTENT_SUFFIX);
		const parsed = await readJsonFile(path);
		if (parsed === void 0) throw new ClueError("not-found", `clue snapshot content "${snapshotId}" does not exist`);
		return parseSnapshotContent(parsed, snapshotId, path);
	}
	/** Read one snapshot (metadata + content). */
	async readSnapshot(workspaceId, snapshotId) {
		return {
			meta: await this.readSnapshotMeta(workspaceId, snapshotId),
			content: await this.readSnapshotContent(workspaceId, snapshotId)
		};
	}
	/**
	* Persist one snapshot. Content is written first so a committed metadata
	* row can never point at missing content; both files are atomic.
	*
	* Snapshot ids are caller-visible stable identities: an existing id is
	* refused with `conflict` rather than silently overwriting the earlier
	* import's content/metadata.
	*
	* The existence check and both writes run inside the SAME per-workspace
	* writer queue: two concurrent puts of one id are serialized (otherwise both
	* could pass the check and the later one would silently win), and a failed
	* metadata write removes the content that was already committed, so the id
	* does not become permanently un-retryable.
	*/
	async putSnapshot(workspaceId, meta, content) {
		this.requireWorkspaceId(workspaceId);
		if (meta.workspaceId !== workspaceId) throw new ClueError("failed", "clue snapshot meta belongs to another workspace");
		return this.enqueue(workspaceId, async () => {
			const dir = workspaceSnapshotDir(this.rootOrThrow(), workspaceId);
			const contentPath = snapshotFilePath(dir, meta.snapshotId, CONTENT_SUFFIX);
			const metaPath = snapshotFilePath(dir, meta.snapshotId, META_SUFFIX);
			if (await fileExists(metaPath) || await fileExists(contentPath)) throw new ClueError("conflict", `clue snapshot "${meta.snapshotId}" already exists`);
			let contentWritten = false;
			try {
				await writeJsonAtomic(contentPath, content);
				contentWritten = true;
				await writeJsonAtomic(metaPath, meta);
			} catch (error) {
				if (contentWritten) await rm(contentPath, { force: true }).catch(() => void 0);
				throw error;
			}
			return cloneJson(meta);
		});
	}
	/** Run one task after every previously queued task of the same workspace. */
	enqueue(workspaceId, task) {
		const run = (this.queues.get(workspaceId) ?? Promise.resolve()).then(task);
		const settled = run.then(() => void 0, () => void 0);
		this.queues.set(workspaceId, settled);
		settled.then(() => {
			if (this.queues.get(workspaceId) === settled) this.queues.delete(workspaceId);
		});
		return run;
	}
};
/**
* Validate one stored snapshot metadata document.
*
* `expectedSnapshotId` is the id the caller requested or the one encoded in
* the file name: a metadata document that names another snapshot would let a
* corrupted/copied file masquerade as a different import, so it is refused
* loudly instead of being attributed to the requested id.
*/
function parseSnapshotMeta(raw, workspaceId, source, expectedSnapshotId) {
	if (!isRecord(raw) || !isNonEmptyString(raw.snapshotId) || raw.snapshotId !== expectedSnapshotId || typeof raw.clueId !== "string" || typeof raw.format !== "string" || typeof raw.fetchedAt !== "string" || typeof raw.createdAt !== "string" || raw.workspaceId !== void 0 && raw.workspaceId !== workspaceId) throw new ClueError("failed", `clue snapshot metadata "${source}" is corrupt`);
	return {
		snapshotId: raw.snapshotId,
		workspaceId,
		clueId: raw.clueId,
		format: raw.format,
		fetchedAt: raw.fetchedAt,
		createdAt: raw.createdAt,
		...typeof raw.sourceVersion === "string" ? { sourceVersion: raw.sourceVersion } : {},
		...raw.integrity === "verified" || raw.integrity === "unknown" ? { integrity: raw.integrity } : {}
	};
}
/** Validate one stored snapshot content document. */
function parseSnapshotContent(raw, snapshotId, source) {
	if (!isRecord(raw) || typeof raw.format !== "string" || !("data" in raw)) throw new ClueError("failed", `clue snapshot content "${source}" is corrupt (snapshot ${snapshotId})`);
	if (raw.discussion === void 0) return raw;
	let discussion;
	try {
		discussion = parseClueDiscussion(raw.discussion, `clue snapshot content "${source}" discussion`);
	} catch {
		throw new ClueError("failed", `clue snapshot content "${source}" is corrupt (snapshot ${snapshotId}): discussion is malformed`);
	}
	return {
		...raw,
		discussion
	};
}
// src/clues/service.ts
/**
* The clue service: the host-authoritative registry and domain operations of
* S1 (published as the Cordis service `betterSidebarClues`).
*
* Responsibilities:
* - **registration** — sources register their descriptor, type descriptors and
*   operations through one API; duplicates are rejected explicitly, the
*   returned disposer only removes runtime capability (never persisted data),
*   so re-registering the same source id restores resolution of every existing
*   reference;
* - **dispatch** — resolve/list/search/read/loadEdit/saveEdit/portable are
*   routed to the owning source with an abort signal and the caller identity;
*   errors are normalized to the fixed {@link ClueError} categories without
*   ever echoing transport output, tokens or environment secrets;
* - **stable identity** — `ensureClue` is the only place that mints a durable
*   reference: the source normalizes the locator, the normalized locator is
*   the equality key, and re-ensuring the same resource returns the SAME id
*   (the store's per-workspace transaction makes that true under concurrency);
* - **library semantics** — pins and bindings are shortcut relations, packs are
*   de-duplicated member sets; removing any of them never deletes a clue, and
*   deleting a pack only removes that pack (its members and their other pack
*   memberships stay);
* - **extension seam** — later specs register their own API methods with
*   {@link CluesService.registerApi}; the index.ts dispatcher always falls back
*   here, so those specs never touch the dispatcher.
*/
/** Default page bound accepted from a caller (sources may impose smaller ones). */
const DEFAULT_PAGE_LIMIT = 100;
/** Upper bound of one caller page request (explicit; never silently shrunk). */
const MAX_PAGE_LIMIT = 500;
/** Name length bound of a pack (a title, not an identifier). */
const MAX_PACK_NAME = 200;
/** Maximum number of pack members accepted in one create call. */
const MAX_PACK_MEMBERS = 1e4;
/**
* Failures that mean a source does not own the input rather than "the
* resource failed": auto resolution (no explicit `sourceId`) keeps asking the
* later sources. A missing source dependency is the same kind of miss for the
* caller — the resource may well belong to another source.
*
* Everything else (auth-required, permission-denied, rate-limited, failed,
* timeout, cancelled, conflict) is about a recognized resource, so it
* propagates instead of silently producing "no candidates".
*/
const AUTO_RESOLVE_MISS_CATEGORIES = /* @__PURE__ */ new Set([
	"not-found",
	"unsupported",
	"dependency-missing",
	"dependency-incompatible"
]);
/** Whether a thrown value looks like an aborted operation. */
function isAbortError(error) {
	return error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
}
/** Stable, order-independent JSON text used as the default locator key. */
function stableLocatorKey(value) {
	if (value === null || typeof value !== "object") return JSON.stringify(value);
	if (Array.isArray(value)) return `[${value.map((item) => stableLocatorKey(item)).join(",")}]`;
	return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableLocatorKey(value[key])}`).join(",")}}`;
}
/** Validate a raw locator/value as a plain JSON object. */
function requireLocator(value, what = "locator") {
	if (value === null || typeof value !== "object" || Array.isArray(value)) throw new ClueError("invalid-request", `clue ${what} must be a JSON object`);
	try {
		JSON.stringify(value);
	} catch {
		throw new ClueError("invalid-request", `clue ${what} is not JSON-serializable`);
	}
	return value;
}
/**
* Validate and copy one portable reference supplied by an importer.
*
* The store validates `ClueUnresolved.portable` on every READ, so a malformed
* one written here would make the whole workspace library unreadable (every
* later `listClues` / import fails as corrupt). The public boundary therefore
* refuses it before the write, and copies only the contract fields: unknown
* keys from an untrusted importer must not be persisted.
*/
function portableRefOf(value) {
	if (value === void 0) return void 0;
	if (value === null || typeof value !== "object" || Array.isArray(value)) throw new ClueError("invalid-request", "clue portable reference must be a JSON object");
	const raw = value;
	if (typeof raw.portable !== "boolean") throw new ClueError("invalid-request", "clue portable reference needs a boolean \"portable\" field");
	const locator = raw.locator === void 0 ? void 0 : requireLocator(raw.locator, "portable locator");
	if (raw.reason !== void 0 && typeof raw.reason !== "string") throw new ClueError("invalid-request", "clue portable reference \"reason\" must be a string");
	return {
		portable: raw.portable,
		...locator === void 0 ? {} : { locator },
		...raw.reason === void 0 ? {} : { reason: raw.reason }
	};
}
/** Validate and clamp one explicit page limit. */
function pageLimitOf(limit, sourceId) {
	if (limit === void 0) return DEFAULT_PAGE_LIMIT;
	if (!Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE_LIMIT) throw new ClueError("invalid-request", `source "${sourceId}" received an invalid page limit (1..${MAX_PAGE_LIMIT})`);
	return limit;
}
/** Non-empty workspace id or a clear failure. */
function requireWorkspaceId(workspaceId) {
	if (typeof workspaceId !== "string" || workspaceId.trim() === "") throw new ClueError("invalid-request", "a non-empty workspace id is required");
	return workspaceId;
}
/** Trimmed pack name or a clear failure. */
function packNameOf(name) {
	const trimmed = typeof name === "string" ? name.trim() : "";
	if (trimmed === "" || trimmed.length > MAX_PACK_NAME) throw new ClueError("invalid-request", `a pack name must be 1..${MAX_PACK_NAME} characters`);
	return trimmed;
}
/** Target equality key of a binding. */
function bindingKey(target) {
	return target.kind === "clue" ? `clue:${target.clueId}` : `pack:${target.packId}`;
}
/**
* Whether a value is a plain JSON value (no NaN/Infinity, undefined, function
* or cyclic object). `JSON.stringify` alone would silently turn NaN into
* `null`, which would make a filter value differ from what the registrant
* supplied.
*/
function isPlainJsonValue(value, depth = 0) {
	if (value === null || typeof value === "string" || typeof value === "boolean") return true;
	if (typeof value === "number") return Number.isFinite(value);
	if (typeof value !== "object" || depth > 16) return false;
	if (Array.isArray(value)) return value.every((item) => isPlainJsonValue(item, depth + 1));
	return Object.values(value).every((item) => item !== void 0 && isPlainJsonValue(item, depth + 1));
}
/**
* Validate and copy one source filter declaration.
*
* The descriptor travels to the browser as serializable metadata; the client
* writes an option's `value` into `scope[scopeKey]`. A malformed declaration
* (duplicate/empty ids, a default naming no option, a non-JSON value or an
* unknown `appliesTo`) would produce a dead filter in the UI, so it is refused
* at registration instead of being silently rendered.
*/
function copySourceFilter(filter, sourceId, index) {
	const fail = (detail) => {
		throw new Error(`[clues] source "${sourceId}" filters[${index}] ${detail}`);
	};
	if (filter === null || typeof filter !== "object" || Array.isArray(filter)) fail("must be a JSON object");
	const raw = filter;
	const scopeKey = typeof raw.scopeKey === "string" && raw.scopeKey.trim() !== "" ? raw.scopeKey : fail("needs a non-empty scopeKey");
	const appliesTo = raw.appliesTo;
	if (appliesTo !== void 0 && appliesTo !== "list" && appliesTo !== "search" && appliesTo !== "both") fail("appliesTo must be \"list\", \"search\" or \"both\"");
	const rawOptions = Array.isArray(raw.options) && raw.options.length > 0 ? raw.options : fail("needs at least one option");
	const seen = /* @__PURE__ */ new Set();
	const options = rawOptions.map((option, optionIndex) => {
		if (option === null || typeof option !== "object" || Array.isArray(option)) fail(`options[${optionIndex}] must be a JSON object`);
		const record = option;
		const id = typeof record.id === "string" && record.id.trim() !== "" ? record.id : fail(`options[${optionIndex}] needs a non-empty id`);
		if (seen.has(id)) fail(`has duplicate option id "${id}"`);
		seen.add(id);
		const value = record.value;
		if (value !== void 0 && !isPlainJsonValue(value)) fail(`options[${optionIndex}].value must be a JSON value`);
		return {
			id,
			...value === void 0 ? {} : { value: cloneJsonValue(value) }
		};
	});
	const defaultOptionId = raw.defaultOptionId;
	if (defaultOptionId !== void 0) {
		if (!(typeof defaultOptionId === "string" && seen.has(defaultOptionId))) fail("defaultOptionId must name one of its options");
	}
	return {
		scopeKey,
		...appliesTo === void 0 ? {} : { appliesTo },
		...defaultOptionId === void 0 ? {} : { defaultOptionId },
		options
	};
}
/** Deep-copy one JSON value (a filter option value is caller-owned). */
function cloneJsonValue(value) {
	return JSON.parse(JSON.stringify(value));
}
/**
* Copy one source descriptor down to the mutable-looking leaves.
*
* A plain `{ ...descriptor }` shares `capabilities` (and `dependencyIds`)
* with the registrant and with every caller, so mutating a returned
* `capabilities.read` silently disabled the registered source's read. The
* registry stores this copy and each getter hands out a fresh one.
*/
function copySourceDescriptor(descriptor) {
	return {
		...descriptor,
		types: [...descriptor.types],
		capabilities: {
			...descriptor.capabilities,
			...descriptor.capabilities.comments === void 0 ? {} : { comments: { ...descriptor.capabilities.comments } }
		},
		...descriptor.dependencyIds === void 0 ? {} : { dependencyIds: [...descriptor.dependencyIds] },
		...descriptor.filters === void 0 ? {} : { filters: descriptor.filters.map((filter) => ({
			scopeKey: filter.scopeKey,
			...filter.appliesTo === void 0 ? {} : { appliesTo: filter.appliesTo },
			...filter.defaultOptionId === void 0 ? {} : { defaultOptionId: filter.defaultOptionId },
			options: filter.options.map((option) => ({
				id: option.id,
				...option.value === void 0 ? {} : { value: cloneJsonValue(option.value) }
			}))
		})) },
		...descriptor.extensions === void 0 ? {} : { extensions: { ...descriptor.extensions } }
	};
}
/** Copy one type descriptor (capabilities and formats are the mutable leaves). */
function copyTypeDescriptor(type) {
	return {
		...type,
		formats: [...type.formats],
		capabilities: { ...type.capabilities },
		...type.extensions === void 0 ? {} : { extensions: { ...type.extensions } }
	};
}
/**
* Create one clue service instance. One instance per plugin mount: its
* registries die with {@link CluesService.dispose}, which is what the
* `ctx.effect` in `installClues` hooks into.
* @param options - storage, workspace-path resolver and test seams.
*/
function createCluesService(options = {}) {
	const store = options.store ?? new CluesStore({ root: options.root });
	const now = options.now ?? (() => (/* @__PURE__ */ new Date()).toISOString());
	const newId = options.newId ?? ((kind) => `${kind}-${randomUUID()}`);
	const sources = /* @__PURE__ */ new Map();
	const types = /* @__PURE__ */ new Map();
	const apis = /* @__PURE__ */ new Map();
	const commentWrites = /* @__PURE__ */ new Map();
	let disposed = false;
	const workspacePathOf = (workspaceId) => {
		if (options.resolveWorkspacePath === void 0) return void 0;
		try {
			const path = options.resolveWorkspacePath(workspaceId);
			return typeof path === "string" && path !== "" ? path : void 0;
		} catch {
			return;
		}
	};
	const contextOf = (workspaceId, call = {}) => {
		const workspacePath = workspacePathOf(workspaceId);
		return {
			workspaceId,
			caller: call.caller ?? "ui",
			...workspacePath === void 0 ? {} : { workspacePath },
			...call.signal === void 0 ? {} : { signal: call.signal },
			...call.sessionId === void 0 ? {} : { sessionId: call.sessionId }
		};
	};
	const throwIfAborted = (signal) => {
		if (signal?.aborted === true) throw new ClueError("cancelled", "clue operation was cancelled");
	};
	/**
	* Normalize any thrown value to a clue error. The raw error text is
	* deliberately NOT copied: transport stdout/stderr, Authorization headers,
	* tokens and environment secrets must never reach the wire or the model.
	*/
	const normalizeError = (error, sourceId) => {
		if (isClueError(error)) return error;
		if (isAbortError(error)) return new ClueError("cancelled", "clue operation was cancelled");
		const code = error?.code;
		if (code === "ENOENT") return new ClueError("not-found", "the referenced resource no longer exists");
		if (code === "EACCES" || code === "EPERM") return new ClueError("permission-denied", "the host user cannot access the referenced resource");
		return new ClueError("failed", sourceId === void 0 ? "clue operation failed" : `clue source "${sourceId}" failed`);
	};
	const sourceFor = (sourceId) => {
		const source = sources.get(sourceId);
		if (source === void 0) throw new ClueError("source-missing", `clue source "${sourceId}" is not available`);
		return source;
	};
	const orderedSources = () => [...sources.values()].sort((a, b) => a.descriptor.order - b.descriptor.order || a.descriptor.sourceId.localeCompare(b.descriptor.sourceId));
	/** Run one source operation with abort checks and error normalization. */
	const callSource = async (source, context, operation) => {
		throwIfAborted(context.signal);
		let result;
		try {
			result = await operation();
		} catch (error) {
			throw normalizeError(error, source.descriptor.sourceId);
		}
		throwIfAborted(context.signal);
		return result;
	};
	const normalizeSourceLocator = (source, locator, context) => {
		const raw = requireLocator(locator);
		if (source.operations?.normalizeLocator === void 0) return raw;
		try {
			return requireLocator(source.operations.normalizeLocator(raw, {
				workspaceId: context.workspaceId,
				...context.workspacePath === void 0 ? {} : { workspacePath: context.workspacePath }
			}));
		} catch (error) {
			throw normalizeError(error, source.descriptor.sourceId);
		}
	};
	const locatorKeyOf = (source, locator) => {
		if (source.operations?.locatorKey !== void 0) try {
			const key = source.operations.locatorKey(locator);
			if (typeof key === "string" && key !== "") return key;
		} catch {}
		return stableLocatorKey(locator);
	};
	/**
	* Equality key of a STORED locator. A portable-only import deliberately
	* stores `{}` until the source is re-registered; a source-specific key
	* implementation may reject that placeholder, which is simply "not a
	* match" — it must not make every later lookup in the workspace fail.
	*/
	const storedLocatorKeyOf = (source, locator) => {
		try {
			return locatorKeyOf(source, locator);
		} catch {
			return;
		}
	};
	const findClueByLocator = (state, source, key) => state.clues.find((clue) => clue.sourceId === source.descriptor.sourceId && storedLocatorKeyOf(source, clue.locator) === key);
	const stateOrEmpty = async (workspaceId) => {
		if (!store.available) return {
			revision: 0,
			clues: [],
			packs: [],
			pins: [],
			bindings: []
		};
		return store.read(workspaceId);
	};
	const requireStore = () => {
		if (!store.available) throw new ClueError("failed", "clue storage is unavailable: the DSH profile home is unknown");
		return store;
	};
	const typeOf = (source, typeId) => {
		const type = types.get(typeId);
		if (type === void 0 || type.sourceId !== source.descriptor.sourceId) throw new ClueError("unsupported", `clue source "${source.descriptor.sourceId}" does not offer type "${typeId}"`);
		return type;
	};
	/**
	* Context of one read/edit call. The payload's `sessionId` wins over the
	* method option so S6/S2 integrations that only serialize the payload still
	* hand the caller session to the source.
	*/
	const contextFor = (params, call) => contextOf(requireWorkspaceId(params.workspaceId), {
		...call,
		...params.sessionId === void 0 ? {} : { sessionId: params.sessionId }
	});
	/** Refuse an operation the source's declared capabilities do not advertise. */
	const requireSourceCapability = (source, capability, what) => {
		if (source.descriptor.capabilities[capability] !== true) throw new ClueError("unsupported", `clue source "${source.descriptor.sourceId}" does not support ${what}`);
	};
	/** Refuse an operation the named type's declared capabilities do not advertise. */
	const requireTypeCapability = (source, typeId, capability, what) => {
		if (typeOf(source, typeId).capabilities[capability] !== true) throw new ClueError("unsupported", `clue type "${typeId}" does not support ${what}`);
	};
	const normalizeCandidate = (candidate, fallback, context, existing) => {
		const source = sources.get(candidate.sourceId) ?? fallback.source;
		const declared = candidate.typeId !== void 0 && candidate.typeId !== "" ? candidate.typeId : fallback.typeId ?? source.types[0]?.typeId;
		if (declared === void 0) throw new ClueError("unsupported", `clue source "${source.descriptor.sourceId}" returned a candidate without a type`);
		typeOf(source, declared);
		const locator = normalizeSourceLocator(source, candidate.locator, context);
		const title = typeof candidate.title === "string" && candidate.title.trim() !== "" ? candidate.title : String(locator.path ?? locator.id ?? locator.url ?? "clue");
		const key = locatorKeyOf(source, locator);
		const clueId = existing?.clues.find((clue) => clue.sourceId === source.descriptor.sourceId && storedLocatorKeyOf(source, clue.locator) === key)?.id;
		return {
			sourceId: source.descriptor.sourceId,
			typeId: declared,
			locator,
			title,
			...candidate.subtitle === void 0 ? {} : { subtitle: candidate.subtitle },
			...candidate.info === void 0 ? {} : { info: normalizeClueResourceInfo(candidate.info, "candidate info") },
			...candidate.meta === void 0 ? {} : { meta: candidate.meta },
			...clueId === void 0 ? {} : { clueId }
		};
	};
	/** Validate the display snapshot of one candidate page (list/search). */
	const withValidatedCandidateInfo = (result) => ({
		...result,
		items: result.items.map((candidate) => candidate.info === void 0 ? candidate : {
			...candidate,
			info: normalizeClueResourceInfo(candidate.info, "candidate info")
		})
	});
	/**
	* Reconcile a successful save's source-authoritative display snapshot onto
	* the EXISTING stored clue for the same resource.
	*
	* The save already wrote the remote content; this keeps the local snapshot
	* (pins, packs, library rows) from showing a stale state such as `active`
	* after the source confirmed `completed`. It never creates a clue (a save of
	* an unsaved candidate has no local row) and never writes a caller-supplied
	* snapshot: `info` is only the normalized value the source returned. The
	* write is skipped entirely when the snapshot is unchanged, so a no-op save
	* does not bump the workspace revision.
	*/
	const reconcileSavedInfo = async (workspaceId, source, locator, clueId, info) => {
		if (!store.available) return;
		let changed = false;
		await requireStore().transact(workspaceId, void 0, (state) => {
			const existing = clueId === void 0 ? findClueByLocator(state, source, locatorKeyOf(source, locator)) : state.clues.find((clue) => clue.id === clueId);
			if (existing === void 0) return;
			if (sameClueResourceInfo(info, existing.info)) return;
			const next = {
				...existing,
				info,
				updatedAt: now()
			};
			state.clues[state.clues.indexOf(existing)] = next;
			changed = true;
		}, { writeIf: () => changed });
	};
	const resolveRef = async (params, call) => {
		const workspaceId = requireWorkspaceId(params.workspaceId);
		const context = contextOf(workspaceId, call);
		if (typeof params.clueId === "string" && params.clueId !== "") {
			const clue = (await stateOrEmpty(workspaceId)).clues.find((candidate) => candidate.id === params.clueId);
			if (clue === void 0) throw new ClueError("not-found", `clue "${params.clueId}" does not exist in this workspace`);
			if (clue.unresolved !== void 0) throw new ClueError("source-missing", `clue "${clue.id}" is unresolved: ${clue.unresolved.reason}`);
			return {
				source: sourceFor(clue.sourceId),
				typeId: clue.typeId,
				locator: clue.locator,
				clue
			};
		}
		if (params.sourceId === void 0 || params.typeId === void 0 || params.locator === void 0) throw new ClueError("invalid-request", "reading or editing requires a clueId or a sourceId + typeId + locator");
		const source = sourceFor(params.sourceId);
		typeOf(source, params.typeId);
		const locator = normalizeSourceLocator(source, params.locator, context);
		return {
			source,
			typeId: params.typeId,
			locator
		};
	};
	const sourcePage = async (params, call, kind) => {
		const workspaceId = requireWorkspaceId(params.workspaceId);
		const source = sourceFor(params.sourceId);
		const capability = kind;
		if (source.descriptor.capabilities[capability] !== true || source.operations?.[kind] === void 0) throw new ClueError("unsupported", `clue source "${params.sourceId}" does not support ${kind}`);
		pageLimitOf(params.limit, params.sourceId);
		const context = contextOf(workspaceId, call);
		throwIfAborted(call.signal);
		const inferred = params.scope === void 0 && !(kind === "search" && params.sourceId === BUILTIN_SOURCE_IDS.feishuDocs) ? await inferClueDefaultScope(params.sourceId, context.workspacePath) : void 0;
		throwIfAborted(call.signal);
		const scope = params.scope === void 0 ? inferred?.scope : params.scope;
		const input = {
			...scope === void 0 ? {} : { scope },
			...params.cursor === void 0 ? {} : { cursor: params.cursor },
			...params.limit === void 0 ? {} : { limit: params.limit }
		};
		const result = kind === "list" ? await callSource(source, context, async () => source.operations.list(input, context)) : await callSource(source, context, async () => source.operations.search({
			...input,
			query: params.query
		}, context));
		const validated = withValidatedCandidateInfo(result);
		return inferred?.scope === void 0 ? validated : {
			...validated,
			effectiveScope: inferred.scope
		};
	};
	/**
	* Register one source. `allowReserved` is set only by the core's own
	* construction path ({@link CluesServiceOptions.builtinSources}); every
	* public call rejects the fixed built-in ids.
	*/
	const registerSourceRecord = (registration, allowReserved) => {
		if (disposed) throw new Error("[clues] cannot register a source on a disposed service");
		const descriptor = registration.descriptor;
		const sourceId = descriptor?.sourceId;
		if (typeof sourceId !== "string" || sourceId.trim() === "") throw new Error("[clues] a source registration needs a non-empty sourceId");
		if (!allowReserved && RESERVED_SOURCE_IDS.includes(sourceId)) throw new Error(`[clues] source id "${sourceId}" is reserved by the core`);
		if (sources.has(sourceId)) throw new Error(`[clues] source "${sourceId}" is already registered`);
		const comments = descriptor.capabilities.comments;
		if (comments !== void 0 && (typeof comments !== "object" || comments === null || typeof comments.read !== "boolean" || typeof comments.create !== "boolean" || ![
			"native",
			"quote",
			"none"
		].includes(comments.reply))) throw new ClueError("invalid-request", "the source comment capabilities are invalid");
		const declaredFilters = descriptor.filters === void 0 ? [] : descriptor.filters;
		if (!Array.isArray(declaredFilters)) throw new TypeError(`[clues] source "${sourceId}" filters must be an array`);
		const filters = declaredFilters.map((filter, index) => copySourceFilter(filter, sourceId, index));
		const declaredTypes = Array.isArray(descriptor.types) ? descriptor.types : [];
		const seen = /* @__PURE__ */ new Set();
		for (const type of registration.types) {
			if (type.sourceId !== sourceId) throw new Error(`[clues] type "${type.typeId}" belongs to "${type.sourceId}", not "${sourceId}"`);
			if (seen.has(type.typeId)) throw new Error(`[clues] type "${type.typeId}" declared twice by source "${sourceId}"`);
			if (types.has(type.typeId)) throw new Error(`[clues] type "${type.typeId}" is already registered`);
			if (!declaredTypes.includes(type.typeId)) throw new Error(`[clues] source "${sourceId}" must list type "${type.typeId}" in its descriptor`);
			seen.add(type.typeId);
		}
		if (declaredTypes.length !== registration.types.length || declaredTypes.some((id) => !seen.has(id))) throw new Error(`[clues] source "${sourceId}" declares types it did not register`);
		const registeredTypes = registration.types.map(copyTypeDescriptor);
		const registered = {
			descriptor: copySourceDescriptor({
				...descriptor,
				types: declaredTypes,
				...descriptor.filters === void 0 ? {} : { filters }
			}),
			types: registeredTypes,
			...registration.operations === void 0 ? {} : { operations: registration.operations }
		};
		sources.set(sourceId, registered);
		for (const type of registeredTypes) types.set(type.typeId, type);
		return () => {
			if (sources.get(sourceId) !== registered) return;
			sources.delete(sourceId);
			for (const type of registeredTypes) if (types.get(type.typeId) === type) types.delete(type.typeId);
		};
	};
	const service = {
		codecs: {
			clues: CLUE_CODEC_SOURCE,
			packs: PACK_CODEC_SOURCE
		},
		builtinSourceIds: Object.values(BUILTIN_SOURCE_IDS),
		registerSource(registration) {
			return registerSourceRecord(registration, false);
		},
		getSources() {
			return orderedSources().map((source) => copySourceDescriptor(source.descriptor));
		},
		getSource(sourceId) {
			const source = sources.get(sourceId);
			return source === void 0 ? void 0 : copySourceDescriptor(source.descriptor);
		},
		getTypes(sourceId) {
			const all = [...types.values()];
			return (sourceId === void 0 ? all : all.filter((type) => type.sourceId === sourceId)).map(copyTypeDescriptor);
		},
		async resolve(params, call = {}) {
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const context = contextOf(workspaceId, call);
			let candidates = [];
			const explicitSourceId = params.sourceId;
			const requested = explicitSourceId === void 0 ? orderedSources() : [sourceFor(explicitSourceId)];
			for (const source of requested) {
				if (source.descriptor.capabilities.resolve !== true || source.operations?.resolve === void 0) {
					if (explicitSourceId !== void 0) throw new ClueError("unsupported", `clue source "${source.descriptor.sourceId}" cannot resolve references`);
					continue;
				}
				const input = {
					...params.text === void 0 ? {} : { text: params.text },
					...params.locator === void 0 ? {} : { locator: params.locator },
					...params.typeId === void 0 ? {} : { typeId: params.typeId },
					...explicitSourceId === void 0 ? {} : { explicit: true }
				};
				let raw;
				try {
					raw = await callSource(source, context, async () => source.operations.resolve(input, context));
				} catch (error) {
					if (explicitSourceId === void 0 && isClueError(error) && AUTO_RESOLVE_MISS_CATEGORIES.has(error.category)) continue;
					throw error;
				}
				candidates = (raw === void 0 ? [] : Array.isArray(raw) ? raw : [raw]).map((candidate) => normalizeCandidate(candidate, {
					source,
					...params.typeId === void 0 ? {} : { typeId: params.typeId }
				}, context, void 0));
				if (candidates.length > 0) break;
			}
			const state = await stateOrEmpty(workspaceId);
			const seen = /* @__PURE__ */ new Set();
			const normalized = [];
			for (const candidate of candidates) {
				const source = sourceFor(candidate.sourceId);
				const key = `${candidate.sourceId}\u0000${locatorKeyOf(source, candidate.locator)}`;
				if (seen.has(key)) continue;
				seen.add(key);
				normalized.push(normalizeCandidate(candidate, { source }, context, state));
			}
			return normalized;
		},
		async defaultScope(params, call = {}) {
			const workspaceId = requireWorkspaceId(params.workspaceId);
			sourceFor(params.sourceId);
			throwIfAborted(call.signal);
			const result = await inferClueDefaultScope(params.sourceId, workspacePathOf(workspaceId));
			throwIfAborted(call.signal);
			return result;
		},
		async list(params, call = {}) {
			return sourcePage(params, call, "list");
		},
		async search(params, call = {}) {
			return sourcePage(params, call, "search");
		},
		async read(params, call = {}) {
			const ref = await resolveRef(params, call);
			const context = contextFor(params, call);
			if (ref.source.operations?.read === void 0) throw new ClueError("unsupported", `clue source "${ref.source.descriptor.sourceId}" cannot read content`);
			requireSourceCapability(ref.source, "read", "reads");
			requireTypeCapability(ref.source, ref.typeId, "read", "reads");
			const input = {
				typeId: ref.typeId,
				locator: ref.locator,
				...params.offset === void 0 ? {} : { offset: params.offset }
			};
			const result = await callSource(ref.source, context, async () => ref.source.operations.read(input, context));
			let discussion;
			if (params.includeDiscussion !== false && (params.includeDiscussion === true || (params.offset ?? 0) === 0) && ref.source.descriptor.capabilities.comments?.read === true) try {
				discussion = await service.commentsList({
					...params,
					...params.commentsCursor === void 0 ? {} : { cursor: params.commentsCursor }
				}, call);
			} catch (error) {
				throwIfAborted(call.signal);
				discussion = {
					status: "unavailable",
					items: [],
					fetchedAt: now(),
					complete: false,
					coverage: "document",
					error: {
						category: isClueError(error) ? error.category : "failed",
						message: "the resource discussion could not be read"
					}
				};
			}
			return {
				...result,
				...discussion === void 0 ? {} : { discussion },
				fetchedAt: result.fetchedAt ?? now(),
				...result.info === void 0 ? {} : { info: normalizeClueResourceInfo(result.info, "read info") }
			};
		},
		async commentsList(params, call = {}) {
			const ref = await resolveRef(params, call);
			const context = contextFor(params, call);
			if (ref.source.descriptor.capabilities.comments?.read !== true || ref.source.operations?.listComments === void 0) throw new ClueError("unsupported", "this source does not provide discussion reads");
			if (params.limit !== void 0 && (!Number.isInteger(params.limit) || params.limit < 1 || params.limit > 100)) throw new ClueError("invalid-request", "the comment page limit must be between 1 and 100");
			for (const value of [params.cursor, params.parentId]) if (value !== void 0 && (typeof value !== "string" || value.trim() === "" || value.length > 16384)) throw new ClueError("invalid-request", "the comment cursor or parent is invalid");
			return normalizeClueDiscussion(await callSource(ref.source, context, () => ref.source.operations.listComments({
				typeId: ref.typeId,
				locator: ref.locator,
				limit: params.limit ?? 30,
				...params.cursor === void 0 ? {} : { cursor: params.cursor },
				...params.parentId === void 0 ? {} : { parentId: params.parentId }
			}, context)));
		},
		async commentsCreate(params, call = {}) {
			if ((call.caller ?? "ui") !== "ui") throw new ClueError("permission-denied", "posting a comment requires an explicit interactive action");
			if (typeof params.body !== "string" || params.body.trim() === "" || Buffer.byteLength(params.body) > 1 << 20 || typeof params.requestId !== "string" || !/^[\w-]{1,200}$/u.test(params.requestId) || params.replyToId !== void 0 && (typeof params.replyToId !== "string" || params.replyToId.trim() === "" || params.replyToId.length > 2048)) throw new ClueError("invalid-request", "a comment requires a bounded body and submission identity");
			const ref = await resolveRef(params, call);
			const context = contextFor(params, call);
			const capability = ref.source.descriptor.capabilities.comments;
			if (capability?.create !== true || ref.source.operations?.createComment === void 0 || params.replyToId !== void 0 && capability.reply === "none") throw new ClueError("unsupported", "this source does not support this comment action");
			const key = `${context.workspaceId}\u0000${ref.source.descriptor.sourceId}\u0000${params.requestId}`;
			const signature = JSON.stringify([
				ref.typeId,
				locatorKeyOf(ref.source, ref.locator),
				context.sessionId,
				params.body,
				params.replyToId
			]);
			const existing = commentWrites.get(key);
			if (existing !== void 0) {
				if (existing.signature !== signature) throw new ClueError("conflict", "the submission identity was already used for a different comment");
				return existing.result;
			}
			if (commentWrites.size >= 256) {
				const oldest = [...commentWrites].find(([, value]) => !value.pending)?.[0];
				if (oldest === void 0) throw new ClueError("rate-limited", "too many comment submissions are pending");
				commentWrites.delete(oldest);
			}
			const entry = {
				signature,
				pending: true,
				result: Promise.resolve().then(async () => {
					const result = await callSource(ref.source, context, () => ref.source.operations.createComment({
						typeId: ref.typeId,
						locator: ref.locator,
						body: params.body,
						requestId: params.requestId,
						...params.replyToId === void 0 ? {} : { replyToId: params.replyToId }
					}, context));
					return {
						comment: normalizeClueComment(result.comment),
						savedAt: result.savedAt ?? now()
					};
				}).finally(() => {
					entry.pending = false;
				})
			};
			commentWrites.set(key, entry);
			return entry.result;
		},
		async loadEdit(params, call = {}) {
			const ref = await resolveRef(params, call);
			const context = contextFor(params, call);
			if (ref.source.operations?.loadEdit === void 0) throw new ClueError("unsupported", `clue source "${ref.source.descriptor.sourceId}" is not editable`);
			requireSourceCapability(ref.source, "edit", "edits");
			requireTypeCapability(ref.source, ref.typeId, "edit", "edits");
			const input = {
				typeId: ref.typeId,
				locator: ref.locator
			};
			const result = await callSource(ref.source, context, async () => ref.source.operations.loadEdit(input, context));
			return result.info === void 0 ? result : {
				...result,
				info: normalizeClueResourceInfo(result.info, "edit info")
			};
		},
		async saveEdit(params, call = {}) {
			if (params.document === null || typeof params.document !== "object" || Array.isArray(params.document)) throw new ClueError("invalid-request", "a clue edit save needs a document object");
			const ref = await resolveRef(params, call);
			const context = contextFor(params, call);
			if (ref.source.operations?.saveEdit === void 0) throw new ClueError("unsupported", `clue source "${ref.source.descriptor.sourceId}" is not editable`);
			requireSourceCapability(ref.source, "edit", "edits");
			requireTypeCapability(ref.source, ref.typeId, "edit", "edits");
			const input = {
				typeId: ref.typeId,
				locator: ref.locator,
				document: {
					format: params.document.format,
					data: params.document.data,
					...params.document.baseRevision === void 0 ? {} : { baseRevision: params.document.baseRevision }
				}
			};
			const result = await callSource(ref.source, context, async () => ref.source.operations.saveEdit(input, context));
			const info = result.info === void 0 ? void 0 : normalizeClueResourceInfo(result.info, "saved info");
			if (info !== void 0) try {
				await reconcileSavedInfo(context.workspaceId, ref.source, ref.locator, ref.clue?.id, info);
			} catch {}
			return {
				...result,
				savedAt: result.savedAt ?? now(),
				...info === void 0 ? {} : { info }
			};
		},
		async portable(params, call = {}) {
			const ref = await resolveRef(params, call);
			const context = contextFor(params, call);
			if (ref.source.descriptor.capabilities.portable !== true || ref.source.operations?.portable === void 0) return {
				portable: false,
				reason: "the source does not provide portable references"
			};
			const input = {
				typeId: ref.typeId,
				locator: ref.locator
			};
			return callSource(ref.source, context, async () => ref.source.operations.portable(input, context));
		},
		async ensure(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const source = sourceFor(params.sourceId);
			typeOf(source, params.typeId);
			const context = contextOf(workspaceId, call);
			const locator = normalizeSourceLocator(source, params.locator, context);
			const key = locatorKeyOf(source, locator);
			const title = typeof params.title === "string" && params.title.trim() !== "" ? params.title.trim() : String(locator.path ?? locator.id ?? locator.url ?? "clue");
			const subtitle = normalizeClueSubtitle(params.subtitle);
			const info = params.info === void 0 ? void 0 : normalizeClueResourceInfo(params.info, "clue ensure info");
			let changed = true;
			return (await requireStore().transact(workspaceId, void 0, (state) => {
				const existing = findClueByLocator(state, source, key) ?? state.clues.find((clue) => clue.sourceId === source.descriptor.sourceId && clue.unresolved?.portable?.locator !== void 0 && storedLocatorKeyOf(source, clue.unresolved.portable.locator) === key);
				if (existing !== void 0) {
					if (existing.unresolved === void 0) {
						const infoChanged = info !== void 0 && !sameClueResourceInfo(info, existing.info);
						const subtitleChanged = subtitle !== void 0 && subtitle !== existing.subtitle;
						if (!infoChanged && !subtitleChanged) {
							changed = false;
							return {
								clue: existing,
								created: false
							};
						}
						const next = {
							...existing,
							...infoChanged ? { info } : {},
							...subtitleChanged ? { subtitle } : {},
							updatedAt: now()
						};
						state.clues[state.clues.indexOf(existing)] = next;
						return {
							clue: next,
							created: false,
							updated: true
						};
					}
					const next = {
						...existing,
						typeId: params.typeId,
						locator,
						title,
						...subtitle === void 0 ? {} : { subtitle },
						...info === void 0 ? {} : { info },
						updatedAt: now(),
						unresolved: void 0
					};
					state.clues[state.clues.indexOf(existing)] = next;
					return {
						clue: next,
						created: false,
						updated: true
					};
				}
				const timestamp = now();
				const clue = {
					id: newId("clue"),
					sourceId: source.descriptor.sourceId,
					typeId: params.typeId,
					locator,
					title,
					...subtitle === void 0 ? {} : { subtitle },
					...info === void 0 ? {} : { info },
					workspaceId,
					createdAt: timestamp,
					updatedAt: timestamp
				};
				state.clues.push(clue);
				return {
					clue,
					created: true
				};
			}, { writeIf: () => changed })).result;
		},
		async importUnresolved(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const sourceId = typeof params.sourceId === "string" ? params.sourceId.trim() : "";
			if (sourceId === "") throw new ClueError("invalid-request", "an unresolved clue needs a non-empty sourceId");
			const typeId = typeof params.typeId === "string" ? params.typeId.trim() : "";
			if (typeId === "") throw new ClueError("invalid-request", "an unresolved clue needs a non-empty typeId");
			const title = typeof params.title === "string" ? params.title.trim() : "";
			if (title === "") throw new ClueError("invalid-request", "an unresolved clue needs a non-empty title");
			const reason = typeof params.reason === "string" ? params.reason.trim() : "";
			if (reason === "") throw new ClueError("invalid-request", "an unresolved clue needs a non-empty reason");
			const locator = requireLocator(params.locator);
			const portable = portableRefOf(params.portable);
			const source = sources.get(sourceId);
			const context = contextOf(workspaceId, call);
			const keyOf = (value) => source === void 0 ? stableLocatorKey(value) : locatorKeyOf(source, normalizeSourceLocator(source, value, context));
			const importKeys = /* @__PURE__ */ new Set();
			for (const value of [locator, portable?.locator]) {
				if (value === void 0 || Object.keys(value).length === 0) continue;
				importKeys.add(keyOf(value));
			}
			/** Keys under which one stored row already names this resource. */
			const storedKeysOf = (clue) => {
				const keys = [];
				for (const value of [clue.locator, clue.unresolved?.portable?.locator]) {
					if (value === void 0) continue;
					if (source === void 0) {
						keys.push(stableLocatorKey(value));
						continue;
					}
					const key = storedLocatorKeyOf(source, value);
					if (key !== void 0) keys.push(key);
				}
				return keys;
			};
			const unresolved = {
				reason,
				...portable === void 0 ? {} : { portable }
			};
			return (await requireStore().transact(workspaceId, void 0, (state) => {
				if (importKeys.size > 0) {
					const existing = state.clues.find((clue) => clue.sourceId === sourceId && storedKeysOf(clue).some((key) => importKeys.has(key)));
					if (existing !== void 0) {
						if (existing.unresolved === void 0) return {
							clue: existing,
							created: false
						};
						const next = {
							...existing,
							title,
							unresolved,
							updatedAt: now()
						};
						state.clues[state.clues.indexOf(existing)] = next;
						return {
							clue: next,
							created: false,
							updated: true
						};
					}
				}
				const timestamp = now();
				const clue = {
					id: newId("clue"),
					sourceId,
					typeId,
					locator,
					title,
					workspaceId,
					createdAt: timestamp,
					updatedAt: timestamp,
					unresolved
				};
				state.clues.push(clue);
				return {
					clue,
					created: true
				};
			})).result;
		},
		async listClues(workspaceId) {
			const state = await requireStore().read(requireWorkspaceId(workspaceId));
			return {
				clues: [...state.clues],
				revision: state.revision
			};
		},
		async listPins(workspaceId) {
			const state = await requireStore().read(requireWorkspaceId(workspaceId));
			return {
				pins: [...state.pins],
				revision: state.revision
			};
		},
		async addPin(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const transaction = await requireStore().transact(workspaceId, params.expectedRevision, (state) => {
				if (!state.clues.some((clue) => clue.id === params.clueId)) throw new ClueError("not-found", `clue "${params.clueId}" does not exist in this workspace`);
				if (!state.pins.some((pin) => pin.clueId === params.clueId)) {
					const pin = {
						workspaceId,
						clueId: params.clueId,
						createdAt: now()
					};
					state.pins.push(pin);
				}
				return state.pins;
			});
			return {
				pins: transaction.result,
				revision: transaction.revision
			};
		},
		async removePin(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const transaction = await requireStore().transact(workspaceId, params.expectedRevision, (state) => {
				state.pins = state.pins.filter((pin) => pin.clueId !== params.clueId);
				return state.pins;
			});
			return {
				pins: transaction.result,
				revision: transaction.revision
			};
		},
		async listPacks(workspaceId) {
			const state = await requireStore().read(requireWorkspaceId(workspaceId));
			return {
				packs: [...state.packs],
				revision: state.revision
			};
		},
		async createPack(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const name = packNameOf(params.name);
			const requested = params.members ?? [];
			if (requested.length > MAX_PACK_MEMBERS) throw new ClueError("invalid-request", `a pack accepts at most ${MAX_PACK_MEMBERS} members`);
			const members = [...new Set(requested.filter((id) => typeof id === "string" && id !== ""))];
			const transaction = await requireStore().transact(workspaceId, params.expectedRevision, (state) => {
				const known = new Set(state.clues.map((clue) => clue.id));
				const missing = members.find((id) => !known.has(id));
				if (missing !== void 0) throw new ClueError("not-found", `clue "${missing}" does not exist in this workspace`);
				const timestamp = now();
				const pack = {
					id: newId("pack"),
					name,
					workspaceId,
					members,
					revision: 1,
					createdAt: timestamp,
					updatedAt: timestamp
				};
				state.packs.push(pack);
				return { pack };
			});
			return {
				pack: transaction.result.pack,
				revision: transaction.revision,
				packRevision: transaction.result.pack.revision
			};
		},
		async renamePack(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const name = packNameOf(params.name);
			const transaction = await requireStore().transact(workspaceId, void 0, (state) => {
				const pack = requirePack(state, params.packId);
				requirePackRevision(pack, params.expectedRevision);
				const next = {
					...pack,
					name,
					revision: pack.revision + 1,
					updatedAt: now()
				};
				state.packs[state.packs.indexOf(pack)] = next;
				return { pack: next };
			});
			return {
				pack: transaction.result.pack,
				revision: transaction.revision,
				packRevision: transaction.result.pack.revision
			};
		},
		async addPackMember(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const transaction = await requireStore().transact(workspaceId, void 0, (state) => {
				const pack = requirePack(state, params.packId);
				requirePackRevision(pack, params.expectedRevision);
				if (!state.clues.some((clue) => clue.id === params.clueId)) throw new ClueError("not-found", `clue "${params.clueId}" does not exist in this workspace`);
				if (pack.members.includes(params.clueId)) return { pack };
				const next = {
					...pack,
					members: [...pack.members, params.clueId],
					revision: pack.revision + 1,
					updatedAt: now()
				};
				state.packs[state.packs.indexOf(pack)] = next;
				return { pack: next };
			});
			return {
				pack: transaction.result.pack,
				revision: transaction.revision,
				packRevision: transaction.result.pack.revision
			};
		},
		async removePackMember(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const transaction = await requireStore().transact(workspaceId, void 0, (state) => {
				const pack = requirePack(state, params.packId);
				requirePackRevision(pack, params.expectedRevision);
				if (!pack.members.includes(params.clueId)) return { pack };
				const next = {
					...pack,
					members: pack.members.filter((id) => id !== params.clueId),
					revision: pack.revision + 1,
					updatedAt: now()
				};
				state.packs[state.packs.indexOf(pack)] = next;
				return { pack: next };
			});
			return {
				pack: transaction.result.pack,
				revision: transaction.revision,
				packRevision: transaction.result.pack.revision
			};
		},
		async deletePack(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const transaction = await requireStore().transact(workspaceId, void 0, (state) => {
				const pack = requirePack(state, params.packId);
				requirePackRevision(pack, params.expectedRevision);
				state.packs = state.packs.filter((candidate) => candidate.id !== params.packId);
				state.bindings = state.bindings.filter((binding) => !(binding.target.kind === "pack" && binding.target.packId === params.packId));
				return {
					packs: state.packs,
					packRevision: pack.revision
				};
			});
			return {
				deleted: true,
				packs: transaction.result.packs,
				revision: transaction.revision,
				packRevision: transaction.result.packRevision
			};
		},
		async listBindings(workspaceId) {
			const state = await requireStore().read(requireWorkspaceId(workspaceId));
			return {
				bindings: [...state.bindings],
				revision: state.revision
			};
		},
		async addBinding(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const target = params.target;
			if (target === null || typeof target !== "object" || target.kind !== "clue" && target.kind !== "pack") throw new ClueError("invalid-request", "a binding target must be a clue or a pack");
			const key = bindingKey(target);
			const transaction = await requireStore().transact(workspaceId, params.expectedRevision, (state) => {
				if (target.kind === "clue" && !state.clues.some((clue) => clue.id === target.clueId)) throw new ClueError("not-found", `clue "${target.clueId}" does not exist in this workspace`);
				if (target.kind === "pack" && !state.packs.some((pack) => pack.id === target.packId)) throw new ClueError("not-found", `pack "${target.packId}" does not exist in this workspace`);
				if (!state.bindings.some((binding) => bindingKey(binding.target) === key)) {
					const binding = {
						workspaceId,
						target,
						createdAt: now()
					};
					state.bindings.push(binding);
				}
				return state.bindings;
			});
			return {
				bindings: transaction.result,
				revision: transaction.revision
			};
		},
		async removeBinding(params, call = {}) {
			throwIfAborted(call.signal);
			const workspaceId = requireWorkspaceId(params.workspaceId);
			const key = bindingKey(params.target);
			const transaction = await requireStore().transact(workspaceId, params.expectedRevision, (state) => {
				state.bindings = state.bindings.filter((binding) => bindingKey(binding.target) !== key);
				return state.bindings;
			});
			return {
				bindings: transaction.result,
				revision: transaction.revision
			};
		},
		async putSnapshot(workspaceId, input) {
			const id = requireWorkspaceId(workspaceId);
			if (!(await requireStore().read(id)).clues.some((clue) => clue.id === input.clueId)) throw new ClueError("not-found", `clue "${input.clueId}" does not exist in this workspace`);
			const timestamp = now();
			const meta = {
				snapshotId: input.snapshotId ?? newId("snapshot"),
				workspaceId: id,
				clueId: input.clueId,
				format: input.format,
				fetchedAt: input.fetchedAt ?? timestamp,
				createdAt: timestamp,
				...input.sourceVersion === void 0 ? {} : { sourceVersion: input.sourceVersion },
				integrity: input.integrity ?? "unknown"
			};
			const content = {
				format: input.format,
				data: input.data,
				...input.text === void 0 ? {} : { text: input.text },
				...input.assets === void 0 ? {} : { assets: input.assets },
				...input.discussion === void 0 ? {} : { discussion: input.discussion }
			};
			return requireStore().putSnapshot(id, meta, content);
		},
		async readSnapshot(params) {
			const workspaceId = requireWorkspaceId(params.workspaceId);
			return requireStore().readSnapshot(workspaceId, params.snapshotId);
		},
		async listSnapshots(workspaceId) {
			return requireStore().listSnapshots(requireWorkspaceId(workspaceId));
		},
		registerApi(name, handler) {
			if (disposed) throw new Error("[clues] cannot register an API method on a disposed service");
			if (typeof name !== "string" || name.trim() === "") throw new Error("[clues] an API method needs a non-empty name");
			if (typeof handler !== "function") throw new TypeError(`[clues] API method "${name}" needs a handler function`);
			if (apis.has(name)) throw new Error(`[clues] API method "${name}" is already registered`);
			const entry = { handler };
			apis.set(name, entry);
			return () => {
				if (apis.get(name) === entry) apis.delete(name);
			};
		},
		hasApi(name) {
			return apis.has(name);
		},
		async invokeApi(name, payload, context = { caller: "ui" }) {
			const entry = apis.get(name);
			if (entry === void 0) throw new ClueError("not-found", `unknown clue API method "${name}"`);
			if (context.signal?.aborted === true) throw new ClueError("cancelled", "clue operation was cancelled");
			try {
				return await entry.handler(payload, context);
			} catch (error) {
				throw normalizeError(error);
			}
		},
		dispose() {
			if (disposed) return;
			disposed = true;
			commentWrites.clear();
			sources.clear();
			types.clear();
			apis.clear();
		}
	};
	for (const registration of options.builtinSources ?? []) registerSourceRecord(registration, true);
	return service;
}
/** The pack a mutation names, or not-found. */
function requirePack(state, packId) {
	const pack = state.packs.find((candidate) => candidate.id === packId);
	if (pack === void 0) throw new ClueError("not-found", `pack "${packId}" does not exist in this workspace`);
	return pack;
}
/** Pack-local CAS guard (the pack's own revision, not the workspace revision). */
function requirePackRevision(pack, expectedRevision) {
	if (expectedRevision !== void 0 && expectedRevision !== pack.revision) throw new ClueError("conflict", `pack "${pack.id}" changed: expected revision ${expectedRevision}, found ${pack.revision}`);
}
// src/clues/tools.ts
/**
* The local read seam of the clue reference protocol (S5, post-tool revision).
*
* The former model-facing clue tools no longer exist: the host exposes one
* fixed loopback HTTP read route instead (`./agent-read.ts`), and the prompt
* tells the agent how to call it with `curl`. This module owns the business
* half that route uses, and nothing else:
*
* - one reference must parse to exactly one token (`[[dsh-clue:<id>]]`,
*   `[[dsh-cluepack:<id>]]` or `[[dsh-clue-snapshot:<id>]]`), reusing the
*   shared parser in `context/tokens.ts`;
* - a normal clue token is a LIVE read of the source's CURRENT content. A live
*   failure is returned as the fixed clue category/message and NEVER falls
*   back to a stored snapshot;
* - `commentsCursor` / `parentId` on a clue token dispatch to the comments
*   reader directly: they page the discussion without re-reading the body;
* - a live read and a stored snapshot project their `discussion` field. A
*   legacy snapshot that captured no discussion is explicitly
*   `status:'not-captured'`, never an empty "no comments" page;
* - a snapshot token reads exactly that local snapshot (fetch time, creation
*   time and integrity are explicit), even when its source is gone;
* - a pack token returns the pack's CURRENT member metadata only — never a
*   member body — in bounded pages;
* - the requested workspace must be a registered workspace id. That workspace
*   is searched first, then the other registered workspaces are scanned
*   forward with a hard bound, so a stable reference stays readable from
*   another workspace. The scan is convenience, not an access model.
*
* Every failure projected across this seam is a fixed `ClueError` category and
* a safe message. Unknown transport/store failures collapse to a generic
* `failed`; raw stdout/stderr, credentials or environment values never enter
* the value.
*/
/** Hard bound of workspaces one read may inspect (primary first). */
const MAX_AGENT_READ_WORKSPACES = 64;
/** Maximum pack member rows returned by one read page. */
const MAX_AGENT_READ_PACK_MEMBERS = 50;
/** Maximum snapshot-metadata rows returned per clue/member page. */
const MAX_AGENT_READ_SNAPSHOTS = 20;
/** The fixed local reader route shared by the host route and the prompt text. */
const CLUE_AGENT_READ_ROUTE_PATH = "/sidebar/agent/clues/read";
/** Parse an IPv4 dotted quad, with every octet range-checked. */
function parseIpv4(value) {
	const parts = value.split(".");
	if (parts.length !== 4) return void 0;
	const octets = [];
	for (const part of parts) {
		if (!/^\d{1,3}$/u.test(part)) return void 0;
		const octet = Number(part);
		if (octet > 255) return void 0;
		octets.push(octet);
	}
	return octets;
}
/**
* Whether an address is loopback. Accepts 127/8, `::1`, and the IPv4-mapped
* spellings Node reports on dual-stack listeners. Used by BOTH the HTTP gate
* (real peer socket) and the prompt origin check.
*/
function isLoopbackAddress(address) {
	if (typeof address !== "string") return false;
	const value = address.trim().toLowerCase().replace(/%.*$/u, "");
	const ipv4 = parseIpv4(value);
	if (ipv4 !== void 0) return ipv4[0] === 127;
	if (value === "::1" || value === "0:0:0:0:0:0:0:1") return true;
	const mappedDotted = /^::ffff:(.+)$/u.exec(value);
	if (mappedDotted !== null) {
		const mapped = parseIpv4(mappedDotted[1]);
		if (mapped !== void 0) return mapped[0] === 127;
	}
	const mappedHex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/u.exec(value);
	if (mappedHex !== null) return (Number.parseInt(mappedHex[1], 16) & 65280) === 32512;
	const expandedMapped = /^0:0:0:0:0:ffff:(.+)$/u.exec(value);
	if (expandedMapped !== null) {
		const mapped = parseIpv4(expandedMapped[1]);
		if (mapped !== void 0) return mapped[0] === 127;
	}
	return false;
}
/** Parse the fixed request reference; embedded/absent/multiple tokens fail. */
function parseReaderReference(reference) {
	if (typeof reference !== "string") throw new ClueError("invalid-request", "reference must be one clue token");
	const trimmed = reference.trim();
	const token = parseClueToken(trimmed);
	if (token === void 0 || parseClueTokens(trimmed).length !== 1) throw new ClueError("invalid-request", "reference must be exactly one clue, pack or snapshot token");
	return token;
}
/** One registration row, when it carries a usable id. */
function workspaceOf(value) {
	if (value === void 0) return void 0;
	const id = value.id;
	if (typeof id !== "string" || id === "") return void 0;
	const path = typeof value.path === "string" && value.path !== "" ? value.path : void 0;
	return path === void 0 ? { id } : {
		id,
		path
	};
}
/**
* Every registered workspace, bounded and de-duplicated in registry order.
* Exported so the bound itself is directly testable.
*/
function boundedWorkspaceScopes(registry) {
	if (registry?.list === void 0) return [];
	let listed;
	try {
		listed = registry.list() ?? [];
	} catch {
		return [];
	}
	const scopes = [];
	const seen = /* @__PURE__ */ new Set();
	for (const row of listed) {
		const scope = workspaceOf(row);
		if (scope === void 0 || seen.has(scope.id)) continue;
		seen.add(scope.id);
		scopes.push(scope);
		if (scopes.length >= 64) break;
	}
	return scopes;
}
/**
* Resolve the REQUESTED workspace registration. The input must bind one of the
* host's registered workspace ids; an unknown id is not a scope.
*/
function requestedWorkspaceScope(registry, workspaceId) {
	if (registry === void 0 || typeof workspaceId !== "string" || workspaceId === "") return void 0;
	if (typeof registry.get === "function") try {
		return workspaceOf(registry.get(workspaceId));
	} catch {
		return;
	}
	return boundedWorkspaceScopes(registry).find((scope) => scope.id === workspaceId);
}
/** Candidate scan order: the requested workspace first, then bounded others. */
function candidateScopes(primary, registry) {
	const scopes = [primary];
	const seen = /* @__PURE__ */ new Set([primary.id]);
	for (const scope of boundedWorkspaceScopes(registry)) {
		if (seen.has(scope.id)) continue;
		seen.add(scope.id);
		scopes.push(scope);
		if (scopes.length >= 64) break;
	}
	return scopes;
}
/** The safe fixed projection of any thrown value. */
function safeErrorOf(error) {
	if (error instanceof ClueError) return {
		category: error.category,
		message: error.message
	};
	return {
		category: "failed",
		message: "the clue operation failed"
	};
}
/** One fixed invalid-request value that never touches the service. */
function invalidRequestValue(token, message) {
	return {
		status: "error",
		kind: token.kind,
		id: token.id,
		error: {
			category: "invalid-request",
			message
		}
	};
}
/** A stable token when the stored id can be represented, else undefined. */
function tokenOrUndefined(kind, id) {
	try {
		return serializeClueToken(kind, id);
	} catch {
		return;
	}
}
/** Refuse an already-aborted read before touching the service. */
function throwIfAborted(signal) {
	if (signal?.aborted === true) throw new ClueError("cancelled", "the clue read was cancelled");
}
/** Project one stored snapshot metadata row (no content). */
function snapshotMetaOf(meta) {
	return {
		snapshotId: meta.snapshotId,
		clueId: meta.clueId,
		format: meta.format,
		fetchedAt: meta.fetchedAt,
		createdAt: meta.createdAt,
		...meta.integrity === void 0 ? {} : { integrity: meta.integrity },
		...meta.sourceVersion === void 0 ? {} : { sourceVersion: meta.sourceVersion }
	};
}
/** Group snapshot metadata by clue, newest first (the full local index). */
function groupSnapshotMetas(metas) {
	const grouped = /* @__PURE__ */ new Map();
	for (const meta of metas) {
		const rows = grouped.get(meta.clueId) ?? [];
		rows.push(snapshotMetaOf(meta));
		grouped.set(meta.clueId, rows);
	}
	for (const [clueId, rows] of grouped) grouped.set(clueId, rows.sort((left, right) => right.createdAt.localeCompare(left.createdAt) || right.snapshotId.localeCompare(left.snapshotId)));
	return grouped;
}
/** Page one clue/member's snapshot metadata; `offset` is caller-controlled. */
function snapshotPageOf(rows, offset) {
	const start = Math.min(offset, rows.length);
	const page = rows.slice(start, start + 20);
	const nextOffset = start + page.length < rows.length ? start + page.length : void 0;
	return {
		rows: page,
		total: rows.length,
		offset,
		...nextOffset === void 0 ? {} : { nextOffset }
	};
}
/** Read the owner workspace's snapshot index; a failure is explicit, never 0. */
async function snapshotIndexOf(options, workspaceId) {
	try {
		return { byClue: groupSnapshotMetas(await options.clues.listSnapshots(workspaceId)) };
	} catch (error) {
		return {
			byClue: /* @__PURE__ */ new Map(),
			error: safeErrorOf(error)
		};
	}
}
/** Attach one snapshot page to a canonical value. */
function withSnapshotPage(value, page) {
	return {
		...value,
		snapshotOffset: page.offset,
		snapshotCount: page.total,
		...page.rows.length === 0 ? {} : { snapshots: page.rows },
		...page.nextOffset === void 0 ? {} : {
			snapshotsLimited: true,
			snapshotNextOffset: page.nextOffset
		}
	};
}
/** Attach the owner's snapshot index page (or its explicit failure). */
function withSnapshotIndex(value, clueId, index, offset) {
	if (index.error !== void 0) return {
		...value,
		snapshotOffset: offset,
		snapshotsUnavailable: index.error
	};
	return withSnapshotPage(value, snapshotPageOf(index.byClue.get(clueId) ?? [], offset));
}
/** Locate a clue by stable id across the bounded candidate scopes. */
async function locateClue(clues, scopes, clueId) {
	let failure;
	for (const workspace of scopes) try {
		const clue = (await clues.listClues(workspace.id)).clues.find((candidate) => candidate.id === clueId);
		if (clue !== void 0) return { found: {
			workspace,
			clue
		} };
	} catch (error) {
		failure ??= safeErrorOf(error);
	}
	return failure === void 0 ? {} : { error: failure };
}
/** Locate a pack by stable id across the bounded candidate scopes. */
async function locatePack(clues, scopes, packId) {
	let failure;
	for (const workspace of scopes) try {
		const pack = (await clues.listPacks(workspace.id)).packs.find((candidate) => candidate.id === packId);
		if (pack !== void 0) return { found: {
			workspace,
			pack
		} };
	} catch (error) {
		failure ??= safeErrorOf(error);
	}
	return failure === void 0 ? {} : { error: failure };
}
/**
* Read one explicit discussion follow-up for a located clue.
*
* The comments reader is called DIRECTLY: the resource body is never re-read,
* so paging through a long discussion does not refetch the whole document.
* A missing service method or a source failure is a fixed safe error value.
*/
async function readClueComments(options, workspace, clue, request) {
	const tokenText = tokenOrUndefined("clue", clue.id);
	const base = {
		status: "ok",
		kind: "clue",
		id: clue.id,
		...tokenText === void 0 ? {} : { token: tokenText },
		workspaceId: workspace.id,
		title: clue.title,
		sourceId: clue.sourceId,
		typeId: clue.typeId,
		...clue.unresolved === void 0 ? {} : { unresolved: true }
	};
	const comments = options.clues;
	if (typeof comments.commentsList !== "function") return {
		...base,
		status: "error",
		error: {
			category: "unsupported",
			message: "the local clue service cannot list clue discussion"
		}
	};
	throwIfAborted(options.signal);
	try {
		const discussion = await comments.commentsList({
			workspaceId: workspace.id,
			clueId: clue.id,
			...request.commentsCursor === void 0 ? {} : { cursor: request.commentsCursor },
			...request.parentId === void 0 ? {} : { parentId: request.parentId }
		}, {
			caller: "agent",
			...options.signal === void 0 ? {} : { signal: options.signal },
			...options.sessionId === void 0 ? {} : { sessionId: options.sessionId }
		});
		throwIfAborted(options.signal);
		return {
			...base,
			discussion
		};
	} catch (error) {
		return {
			...base,
			status: "error",
			error: safeErrorOf(error)
		};
	}
}
/** Project one read result's content fields (never invent a body). */
function contentFields(result) {
	return {
		...result.format === void 0 ? {} : { format: result.format },
		...result.text === void 0 ? {} : { text: result.text },
		...result.text === void 0 && result.data !== void 0 ? { data: result.data } : {},
		...result.assets === void 0 ? {} : { assets: result.assets },
		...result.limited === void 0 ? {} : { limited: result.limited },
		...result.nextOffset === void 0 ? {} : { nextOffset: result.nextOffset },
		...result.discussion === void 0 ? {} : { discussion: result.discussion }
	};
}
/** Explicit page for a legacy snapshot that never captured discussion. */
function notCapturedDiscussion(fetchedAt) {
	return {
		status: "not-captured",
		items: [],
		fetchedAt,
		complete: false,
		coverage: "document"
	};
}
/** Project one snapshot read (its own content, never a live fallback). */
function snapshotValue(workspaceId, record) {
	const { meta, content } = record;
	return {
		status: "ok",
		kind: "snapshot",
		id: meta.snapshotId,
		...tokenOrUndefined("snapshot", meta.snapshotId) === void 0 ? {} : { token: tokenOrUndefined("snapshot", meta.snapshotId) },
		workspaceId,
		clueId: meta.clueId,
		freshness: "snapshot",
		fetchedAt: meta.fetchedAt,
		createdAt: meta.createdAt,
		integrity: meta.integrity ?? "unknown",
		...meta.sourceVersion === void 0 ? {} : { sourceVersion: meta.sourceVersion },
		...contentFields(content),
		...content.discussion === void 0 ? { discussion: notCapturedDiscussion(meta.fetchedAt) } : {}
	};
}
/** Read one explicit local snapshot from the bounded candidate scopes. */
async function readSnapshotValue(options, scopes, token) {
	for (const workspace of scopes) {
		throwIfAborted(options.signal);
		try {
			const record = await options.clues.readSnapshot({
				workspaceId: workspace.id,
				snapshotId: token.id
			});
			return snapshotValue(workspace.id, record);
		} catch (error) {
			const safe = safeErrorOf(error);
			if (safe.category !== "not-found") return {
				status: "error",
				kind: "snapshot",
				id: token.id,
				error: safe
			};
		}
	}
	return {
		status: "error",
		kind: "snapshot",
		id: token.id,
		error: {
			category: "not-found",
			message: `clue snapshot "${token.id}" does not exist in any local workspace`
		}
	};
}
/** One member's bounded snapshot-metadata fields (empty when index failed). */
function memberSnapshotFields(clueId, index, snapshotOffset) {
	if (index.error !== void 0) return {};
	const page = snapshotPageOf(index.byClue.get(clueId) ?? [], snapshotOffset);
	return {
		...page.rows.length === 0 ? {} : { snapshots: page.rows },
		snapshotCount: page.total,
		...page.nextOffset === void 0 ? {} : {
			snapshotsLimited: true,
			snapshotNextOffset: page.nextOffset
		}
	};
}
/** Return the pack's CURRENT member metadata in one bounded page. */
function packValue(located, clues, offset, index, snapshotOffset) {
	const { workspace, pack } = located;
	const clueById = new Map(clues.map((clue) => [clue.id, clue]));
	const allMembers = pack.members;
	const start = Math.min(offset, allMembers.length);
	const pageIds = allMembers.slice(start, start + 50);
	const nextOffset = start + pageIds.length < allMembers.length ? start + pageIds.length : void 0;
	const members = pageIds.map((clueId) => {
		const snapshotFields = memberSnapshotFields(clueId, index, snapshotOffset);
		const clue = clueById.get(clueId);
		if (clue === void 0) return {
			clueId,
			missing: true,
			...snapshotFields
		};
		const token = tokenOrUndefined("clue", clue.id);
		return {
			clueId: clue.id,
			...token === void 0 ? {} : { token },
			title: clue.title,
			sourceId: clue.sourceId,
			typeId: clue.typeId,
			...clue.unresolved === void 0 ? {} : { unresolved: true },
			...snapshotFields
		};
	});
	return {
		status: "ok",
		kind: "pack",
		id: pack.id,
		...tokenOrUndefined("pack", pack.id) === void 0 ? {} : { token: tokenOrUndefined("pack", pack.id) },
		workspaceId: workspace.id,
		name: pack.name,
		packRevision: pack.revision,
		memberCount: allMembers.length,
		offset: start,
		limit: 50,
		snapshotOffset,
		...index.error === void 0 ? {} : { snapshotsUnavailable: index.error },
		members,
		...nextOffset === void 0 ? {} : {
			limited: true,
			nextOffset
		}
	};
}
/**
* Read one parsed reference inside a registered workspace scope.
*
* @param request - the validated workspace id, token and optional offset.
* @param options - the live clue service, registry, session and abort signal.
* @returns a canonical read value; failures are fixed safe categories.
*/
async function readClueReference(request, options) {
	const { token } = request;
	const primary = requestedWorkspaceScope(options.registry, request.workspaceId);
	if (primary === void 0) return {
		status: "error",
		kind: token.kind,
		id: token.id,
		error: {
			category: "invalid-request",
			message: "the requested workspace is not a registered workspace"
		}
	};
	if (request.offset !== void 0 && (!Number.isSafeInteger(request.offset) || request.offset < 0)) return {
		status: "error",
		kind: token.kind,
		id: token.id,
		error: {
			category: "invalid-request",
			message: "offset must be a non-negative integer"
		}
	};
	if (request.snapshotOffset !== void 0 && (!Number.isSafeInteger(request.snapshotOffset) || request.snapshotOffset < 0)) return {
		status: "error",
		kind: token.kind,
		id: token.id,
		error: {
			category: "invalid-request",
			message: "snapshotOffset must be a non-negative integer"
		}
	};
	if (request.commentsCursor !== void 0 && (typeof request.commentsCursor !== "string" || request.commentsCursor.trim() === "")) return invalidRequestValue(token, "commentsCursor must be a non-empty string");
	if (request.parentId !== void 0 && (typeof request.parentId !== "string" || request.parentId.trim() === "")) return invalidRequestValue(token, "parentId must be a non-empty string");
	const commentsFollowup = request.commentsCursor !== void 0 || request.parentId !== void 0;
	if (commentsFollowup && token.kind !== "clue") return invalidRequestValue(token, "commentsCursor and parentId apply only to clue references");
	const snapshotOffset = request.snapshotOffset ?? 0;
	const scopes = candidateScopes(primary, options.registry);
	throwIfAborted(options.signal);
	if (token.kind === "snapshot") return readSnapshotValue(options, scopes, token);
	if (token.kind === "pack") {
		const located = await locatePack(options.clues, scopes, token.id);
		if (located.found === void 0) return {
			status: "error",
			kind: "pack",
			id: token.id,
			error: located.error ?? {
				category: "not-found",
				message: `clue pack "${token.id}" does not exist in any local workspace`
			}
		};
		try {
			const [library, index] = await Promise.all([options.clues.listClues(located.found.workspace.id), snapshotIndexOf(options, located.found.workspace.id)]);
			return packValue(located.found, library.clues, request.offset ?? 0, index, snapshotOffset);
		} catch (error) {
			return {
				status: "error",
				kind: "pack",
				id: token.id,
				error: safeErrorOf(error)
			};
		}
	}
	const located = await locateClue(options.clues, scopes, token.id);
	if (located.found === void 0) return {
		status: "error",
		kind: "clue",
		id: token.id,
		error: located.error ?? {
			category: "not-found",
			message: `clue "${token.id}" does not exist in any local workspace`
		}
	};
	const { workspace, clue } = located.found;
	if (commentsFollowup) return readClueComments(options, workspace, clue, request);
	const tokenText = tokenOrUndefined("clue", clue.id);
	const index = await snapshotIndexOf(options, workspace.id);
	try {
		const result = await options.clues.read({
			workspaceId: workspace.id,
			clueId: clue.id,
			...request.offset === void 0 ? {} : { offset: request.offset }
		}, {
			caller: "agent",
			...options.signal === void 0 ? {} : { signal: options.signal },
			...options.sessionId === void 0 ? {} : { sessionId: options.sessionId }
		});
		return withSnapshotIndex({
			status: "ok",
			kind: "clue",
			id: clue.id,
			...tokenText === void 0 ? {} : { token: tokenText },
			workspaceId: workspace.id,
			title: clue.title,
			sourceId: clue.sourceId,
			typeId: clue.typeId,
			freshness: result.freshness ?? "live",
			fetchedAt: result.fetchedAt,
			...result.revision === void 0 ? {} : { revision: result.revision },
			...contentFields(result),
			...clue.unresolved === void 0 ? {} : { unresolved: true }
		}, clue.id, index, snapshotOffset);
	} catch (error) {
		return withSnapshotIndex({
			status: "error",
			kind: "clue",
			id: clue.id,
			...tokenText === void 0 ? {} : { token: tokenText },
			workspaceId: workspace.id,
			sourceId: clue.sourceId,
			typeId: clue.typeId,
			title: clue.title,
			...clue.unresolved === void 0 ? {} : { unresolved: true },
			error: safeErrorOf(error)
		}, clue.id, index, snapshotOffset);
	}
}
// src/clues/index.ts
/**
* Public entry of the clue surface (package subpath `dsh-better-sidebar/clues`).
*
* This module is the HOST half: it may use `node:*` (durable storage), and is
* what an external source plugin imports to register a source on
* `ctx.betterSidebarClues`. The browser half of the same feature lives under
* `src/client/clues/` and imports types only from `./types.ts`.
*
* Exports, one level deep:
* - the vocabulary (`types.ts`): source/type descriptors, candidates, reads,
*   persisted model, error categories, S1 wire params/results;
* - the service factory and its registration/operation contracts;
* - the durable store (workspace state + snapshots);
* - the built-in `builtin.files` source registration;
* - `installClues`, the Cordis wiring used by the plugin's own `apply`.
*/
/**
* Directory name of this plugin's user data under the DSH profile home.
*
* The host has no versioned "plugin data" location, so the plugin picks its
* own stable child. It is deliberately a plain path under
* `profileContext.home` (the profile's home, e.g. `~/.dsh`) rather than the
* current workspace: clue libraries are machine-local per workspace id and
* must survive workspace removal/renaming of a directory. S2+ specs reuse this
* directory; changing it is a data migration, not a preference.
*/
const CLUES_DATA_DIR = "better-sidebar-data";
const CLUES_DATA_SUBDIR = "clues";
/**
* Wire the clue service into one Cordis mount: durable store, built-in local
* source, the `clues.*` API handlers, and the `betterSidebarClues` service.
*
* Lifecycle: the service is provided on the current fiber; one `ctx.effect`
* disposer releases the API registrations, the source registration, and the
* service registries (persisted data is never touched — an HMR reload must
* keep every stable reference).
*
* @param ctx - the plugin context (profile home, workspace registry, logger).
* @param options - test seams.
* @returns the live service face (also available as `ctx.get('betterSidebarClues')`).
*/
function installClues(ctx, options = {}) {
	const profileHome = ctx.profileContext?.home;
	const root = options.root ?? (profileHome === void 0 ? void 0 : join(profileHome, CLUES_DATA_DIR, CLUES_DATA_SUBDIR));
	if (root === void 0) ctx.logger?.warn?.("dsh-better-sidebar: no profile home; the clue library stays unavailable");
	const store = new CluesStore({ root });
	const resolveWorkspacePath = (workspaceId) => {
		try {
			const path = (ctx.get("workspaceRegistry")?.get(workspaceId))?.path;
			return typeof path === "string" && path !== "" ? path : void 0;
		} catch {
			return;
		}
	};
	const service = createCluesService({
		store,
		builtinSources: [createLocalFileSource(), ...options.builtinSources ?? []],
		resolveWorkspacePath,
		...options.now === void 0 ? {} : { now: options.now },
		...options.newId === void 0 ? {} : { newId: options.newId }
	});
	const disposeApi = registerCluesApi(service);
	const provide = ctx.provide;
	if (typeof provide === "function") provide.call(ctx, "betterSidebarClues", service);
	ctx.effect(() => () => {
		disposeApi();
		service.dispose();
	}, "dsh-better-sidebar: clue service");
	return service;
}
export { BUILTIN_PACKS_ID, BUILTIN_SOURCE_IDS, CLUES_API_METHODS, CLUE_AGENT_READ_ROUTE_PATH, CLUE_CHECK_RUN_STATES, CLUE_CHECK_STATES, CLUE_CODEC_SOURCE, CLUE_ERROR_CATEGORIES, CLUE_MAX_CHECK_RUNS, CLUE_MERGE_STATES, CLUE_PREF_KEYS, CLUE_RESOURCE_STATES, ClueError, CluesStore, LOCAL_FILE_SOURCE_ID, LOCAL_FILE_TYPE_IDS, MAX_AGENT_READ_PACK_MEMBERS, MAX_AGENT_READ_SNAPSHOTS, MAX_AGENT_READ_WORKSPACES, MAX_CLUE_CHECK_NAME, MAX_CLUE_INFO_LABEL, MAX_CLUE_INFO_LABELS, MAX_CLUE_INFO_PATH, MAX_CLUE_INFO_PEOPLE, MAX_CLUE_INFO_URL, MAX_CLUE_PERSON_TEXT, MAX_CLUE_SUBTITLE_LENGTH, MAX_DISCUSSION_PAGE_ITEMS, PACK_CODEC_SOURCE, RESERVED_SOURCE_IDS, boundedWorkspaceScopes, cluesApiHandlers, createCluesService, createLocalFileSource, dialectOfText, emptyWorkspaceState, installClues, isAbsoluteIn, isClueError, isLoopbackAddress, isoInstantOf, localFileLocatorKey, localFileSourceDescriptor, localFileTypeDescriptors, localFileTypeOf, normalizeClueComment, normalizeClueDiscussion, normalizeClueResourceInfo, normalizeClueSubtitle, normalizeLocalFileLocator, optionalClueResourceInfo, parseClueDiscussion, parseReaderReference, readClueReference, registerCluesApi, requestedWorkspaceScope, sameClueResourceInfo, stableLocatorKey, workspaceSnapshotDir, workspaceStatePath, workspaceStoreDir };
