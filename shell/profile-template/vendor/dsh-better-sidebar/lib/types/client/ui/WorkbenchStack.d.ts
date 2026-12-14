/** A vertical workbench stack. A sash redistributes only the two nearest open sections. */
import { type ReactNode } from 'react';
export interface WorkbenchStackSection {
    /** Stable id; also the persistence key of this section's weight. */
    id: string;
    title: string;
    open: boolean;
    weight: number;
    content: ReactNode;
}
export declare function WorkbenchStack({ sections, initialWeights, onResize }: {
    sections: readonly WorkbenchStackSection[];
    initialWeights?: Record<string, unknown>;
    onResize(weights: Record<string, number>): void;
}): ReactNode;
