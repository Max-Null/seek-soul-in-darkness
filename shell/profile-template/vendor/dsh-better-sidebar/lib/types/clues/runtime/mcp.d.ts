import type { SidebarAgentsService, SidebarToolsService } from '../../shared/context-types.ts';
import type { ClueMcpBridge } from './types.ts';
/** Options of {@link createMcpBridge}. */
export interface McpBridgeOptions {
    /** Lazy host tool service (it may appear after the plugin mounts). */
    readonly getTools?: () => SidebarToolsService | undefined;
    /** Lazy host agent registry (used to resolve a REAL live agent). */
    readonly getAgents?: () => SidebarAgentsService | undefined;
    readonly newId?: () => string;
}
/**
 * Create the DSH-MCP bridge.
 * @param options - lazy tool/agent accessors + call-id generator.
 */
export declare function createMcpBridge(options?: McpBridgeOptions): ClueMcpBridge;
