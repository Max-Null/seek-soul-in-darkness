import type { ReactNode } from 'react';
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
    onChange: (value: GraphBranchValue) => void;
}
/** The header-right branch picker. */
export declare function GraphBranchPicker(props: GraphBranchPickerProps): ReactNode;
