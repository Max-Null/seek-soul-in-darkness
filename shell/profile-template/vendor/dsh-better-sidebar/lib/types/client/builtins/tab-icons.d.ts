/**
 * The built-in tab glyphs, in color.
 *
 * Every built-in tab type and the incoming 8th (changes) declare their icon
 * here, so the three surfaces that draw a tab's glyph — the bottom workbench's
 * tab strip, the native right Sidebar's guide capsules and its tab chips — all
 * read the same colorful glyph from `descriptor.icon`.
 *
 * Each glyph draws in `currentColor`; its wrapper supplies a skin-owned
 * token. Files uses the host's folder artwork, matching Local files; Clues
 * uses a separate outline silhouette. Collection rows retain
 * their separate layered artwork. `tests/theme.spec.ts` guards the palette.
 */
import type { ReactNode } from 'react';
/** One tab type's glyph, sized by the caller's surface (14px in a strip). */
export type TabIcon = (size: number) => ReactNode;
/** Match the Local files source and the host's folder artwork. */
export declare const filesTabIcon: TabIcon;
/** Changes / diff: the commit glyph, green like the diff affordances. */
export declare const changesTabIcon: TabIcon;
/**
 * Tasks (subagents and background jobs) — the live-activity amber. The glyph
 * is layered sheets, not a checklist: this page lists RUNNING work (subagent
 * sessions plus the host's background jobs), not a to-do list.
 */
export declare const tasksTabIcon: TabIcon;
/** Side chat — the conversational/secondary accent. */
export declare const sidechatTabIcon: TabIcon;
/**
 * Terminal — primary ink, the shell is text. Rendered one step down from the
 * strip's 14px: the VSCodicon terminal is a wide filled rectangle and read
 * heavier than its neighbours at full size.
 */
export declare const terminalTabIcon: TabIcon;
/** Clues: collected cards with a bookmark, distinct from the file viewer. */
export declare const cluesTabIcon: TabIcon;
