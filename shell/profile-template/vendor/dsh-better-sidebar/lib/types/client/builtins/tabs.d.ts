import type { Context } from '../../shared/context-types.ts';
import type { AgentCardBadgeComponent } from '../agent-card-badges.tsx';
import type { TabDescriptor } from '../service.ts';
/** The 6 built-in tab descriptors (the host owns the right-Sidebar terminal and browser). */
export declare function builtinTabs(ctx: Context, AgentCardBadges?: AgentCardBadgeComponent): readonly TabDescriptor[];
