/**
 * The graph's branch picker (#1370 follow-up): the section header's right-side
 * control. It replaces the native select that used to live in the graph
 * toolbar, opens a searchable panel and applies on confirm.
 *
 * AUTO is the default: the current branch. ALL clears the filter, and the
 * branch list picks one full ref. (Multi-select needs the host graph route to
 * take several refs; that is a separate contract change.)
 */
import { type ReactNode } from 'react';
import type { GitGraphBranch } from '../shell/api.ts';
/** What the graph should show: the current branch, every branch, or one ref. */
export interface GraphBranchValue {
    mode: 'auto' | 'all' | 'ref';
    ref: string;
}
export interface GraphBranchPickerProps {
    branches: readonly GitGraphBranch[];
    /** The checked-out branch's short name, when the repo has one. */
    currentBranch?: string;
    value: GraphBranchValue;
    onChange(value: GraphBranchValue): void;
}
/** The header-right branch picker. */
export declare function GraphBranchPicker(props: GraphBranchPickerProps): ReactNode;
