/**
 * Shared presentation helpers and SegmentedProgress bar for Timeline UI.
 */
import { type ReactNode } from 'react';
import { type StateDotState, type TagTone } from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { StatusTone } from '../ui/index.ts';
import { type TimelinePriority, type TimelineProgressParts, type TimelineProgressPrecision, type TimelineStatus } from './model.ts';
export declare function timelineDotState(status: TimelineStatus): StateDotState;
export declare function timelineStatusBadgeTone(status: TimelineStatus): StatusTone;
export declare function priorityBadgeTone(priority: TimelinePriority): StatusTone;
export declare function tagToneToStatusTone(tone: TagTone): StatusTone;
export declare function timelineStatusLabel(status: TimelineStatus): string;
export interface SegmentedProgressProps {
    value: number;
    status: TimelineStatus;
    label: string;
    decimals?: TimelineProgressPrecision;
    parts?: TimelineProgressParts | undefined;
    size?: 'sm' | 'md';
    className?: string;
}
/**
 * Determinate weighted progress bar supporting both segmented 4-state view
 * (with interactive hover/keyboard Tooltip breakdown) and solid single-bar mode.
 */
export declare function SegmentedProgress({ value, status, label, decimals, parts, size, className, }: SegmentedProgressProps): ReactNode;
