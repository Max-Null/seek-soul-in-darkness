/**
 * Persistent draggable/resizable `FloatingWindow` detail view for Tasks, Plans,
 * and Reports (`v7` — rebuilt completely on Sidebar's unified UI kit).
 *
 * Uses:
 * - `FloatingWindow` with `titleLeading` (`IconButton`), `toolbar` (status + priority + control),
 *   scrollable body (`bg-base` content cards over `bg-layer-1` chrome), and `footer` (discussion composer)
 * - Sidebar UI kit: `ActionButton`, `Callout`, `Disclosure`, `EmptyState`, `FactList`,
 *   `Field`, `IconButton`, `ListRow`, `Menu`, `Notice`, `SectionHeader`, `StatusBadge`, `TextArea`
 * - Zero raw host `Button` or `Tag`
 */
import { type ReactNode } from 'react';
import type { Context } from '../../shared/context-types.ts';
import { type TimelineProgressPrecision, type TimelineTree, type TimelineView } from './model.ts';
import { type AnnotationDraft, type TimelineDetailTarget } from './view-store.ts';
export interface TimelineDetailWindowProps {
    ctx: Context;
    sessionId: string;
    view: TimelineView;
    stack: readonly TimelineDetailTarget[];
    decimals: TimelineProgressPrecision;
    now: number;
    running: boolean;
    drafts: Readonly<Record<string, AnnotationDraft>>;
    onClose: () => void;
    onBack: () => void;
    onPush: (target: TimelineDetailTarget) => void;
    onUpdateDraft: (key: string, patch: Partial<AnnotationDraft>) => void;
    onExportTree: (tree: TimelineTree) => void;
    onDeleteTree: (tree: TimelineTree) => void;
}
export declare function TimelineDetailWindow(props: TimelineDetailWindowProps): ReactNode;
