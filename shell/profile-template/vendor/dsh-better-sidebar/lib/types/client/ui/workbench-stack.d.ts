import type { ReactNode } from 'react';
export interface WorkbenchStackSection {
    /** Stable id; also the persistence key of this section's weight. */
    id: string;
    title: string;
    open: boolean;
    weight: number;
    /**
     * 'content' bounds the pane to its own content (capped by CSS) and keeps it
     *  out of the flex-weight distribution; default 'flex' shares the stack.
     */
    sizing?: 'flex' | 'content';
    content: ReactNode;
}
export declare function WorkbenchStack({ sections, initialWeights, onResize }: {
    sections: readonly WorkbenchStackSection[];
    initialWeights?: Record<string, unknown>;
    onResize: (weights: Record<string, number>) => void;
}): ReactNode;
