import type { ReactNode } from 'react';
import type { Context, SidebarTeamTaskView } from '../../shared/context-types.ts';
import type { TeamMemberRow } from './team-projection.ts';
/**
 * The plugin's own multi-line input: the host primitive set ships no
 * textarea, so this is OUR component (token-styled, drag-exempt) and every
 * multi-line edit in the page goes through it.
 */
export declare function MultilineField(props: {
    value: string;
    label: string;
    placeholder?: string;
    rows?: number;
    /** Id the enclosing {@link Field}'s label points at. */
    id?: string;
    onChange?: (next: string) => void;
}): ReactNode;
export interface TaskWindowProps {
    rootId: string;
    /** The task under view/edit; undefined = create mode. */
    task: SidebarTeamTaskView | undefined;
    members: readonly TeamMemberRow[];
    /**
     * Client context: the description's markdown surface opens a claimed `.md`
     *  link through the plugin's own file path.
     */
    ctx: Context;
    /** Where the window first appears (the row that opened it). */
    anchor?: HTMLElement | null;
    /** Close the window (the caller's popover state). */
    onClose: () => void;
}
/**
 * The ONE task window: the plugin's floating shell wrapping the view/edit body
 * and the action row, so reading, writing and the mutation state all stay in
 * one component.
 */
export declare function TaskWindow(props: TaskWindowProps): ReactNode;
