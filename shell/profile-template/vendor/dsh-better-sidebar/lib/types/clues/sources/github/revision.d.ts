/** The fields the revision fingerprints. */
export interface GithubRevisionFields {
    readonly updatedAt: string;
    readonly title: string;
    readonly body: string;
    readonly state: string;
    readonly isDraft?: boolean;
    readonly merged?: boolean;
    readonly stateReason?: string | null;
}
/** Build the opaque save baseline of one read. */
export declare function githubRevisionOf(fields: GithubRevisionFields): string;
