import type { ReactNode } from 'react';
import type { Context } from '../../shared/context-types.ts';
import type { TimelineProgressPrecision, TimelineTree, TimelineView } from './model.ts';
import type { AnnotationDraft, TimelineDetailTarget } from './view-store.ts';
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
