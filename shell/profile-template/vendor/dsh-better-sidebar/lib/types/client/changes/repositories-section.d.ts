import type { ReactNode } from 'react';
import type { GitRepository } from '../../shared/git-types.ts';
import type { SessionScope } from '../shell/api.ts';
export interface RepositoriesSectionProps {
    scope: SessionScope;
    repositories: readonly GitRepository[];
    /** The resolved active repository root of the Changes/Graph lens. */
    activeRoot: string | undefined;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** A checkout/sync/publish is in flight. */
    disabled: boolean;
    onSelect: (root: string) => void;
    onCheckout: (root: string, branch: string) => void;
    onSync: (repo: GitRepository) => void;
    onPublish: (repo: GitRepository) => void;
}
export declare function RepositoriesSection(props: RepositoriesSectionProps): ReactNode;
