import type { ClueRuntime } from '../../runtime/types.ts';
import type { ClueOperationContext, CluePerson, ClueResourceInfo } from '../../types.ts';
export declare function feishuPersonOf(value: unknown): CluePerson | undefined;
export declare function feishuPeopleNames(runtime: ClueRuntime, people: readonly (CluePerson | undefined)[], context: ClueOperationContext): Promise<ReadonlyMap<string, string>>;
export declare function namedFeishuPerson(person: CluePerson | undefined, names: ReadonlyMap<string, string>): CluePerson | undefined;
export declare function nameFeishuInfos(runtime: ClueRuntime, infos: readonly (ClueResourceInfo | undefined)[], context: ClueOperationContext): Promise<(ClueResourceInfo | undefined)[]>;
