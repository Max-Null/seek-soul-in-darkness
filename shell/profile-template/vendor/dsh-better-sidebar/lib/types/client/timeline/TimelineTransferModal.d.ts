/**
 * Import / Delete modal for Timeline `.timeline.json` checkpoints.
 * Uses Sidebar's unified `Dialog`, `ActionButton`, `FactList`, `Field`, `Checkbox`, and `Notice`.
 */
import { type ReactNode } from 'react';
import type { Context } from '../../shared/context-types.ts';
import { type TimelineProgressPrecision, type TimelineTree, type TimelineView } from './model.ts';
export interface TimelineTransferModalProps {
    ctx: Context;
    sessionId: string;
    mode: 'import' | 'remove' | null;
    tree: TimelineTree | undefined;
    view: TimelineView;
    running: boolean;
    decimals: TimelineProgressPrecision;
    onClose: () => void;
    onImported: (treeId: string, warning: boolean) => void;
    onRemoved: (treeId: string, warning: boolean) => void;
}
export declare function TimelineTransferModal({ ctx, sessionId, mode, tree, view, running, decimals, onClose, onImported, onRemoved, }: TimelineTransferModalProps): ReactNode;
