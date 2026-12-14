/**
 * Canonical GitHub resource parsing and locator identity (S3).
 *
 * Only the documented URL shape `https://github.com/{owner}/{repo}/
 * (issues|pull)/{number}` is recognized. Everything else — another host, a
 * short link, a URL embedded in prose, a title guess — is NOT a target and
 * parses to `undefined`, so a source may answer "no candidate" instead of
 * inventing a repository.
 *
 * A locator is the CLOSED, credential-free set `{host, owner, repo, kind,
 * number}` plus an optional escaped readable title. Identity lower-cases
 * owner/repo (GitHub names are case-insensitive) and keeps issue and pull
 * apart even when they share a number.
 *
 * This module has no `node:*` import: the client half reads the same ids.
 */
import { type CluePortableRef } from '../../types.ts';
import { type GithubLocator, type GithubRepoRef, type GithubResource } from './ids.ts';
/** The parsed forms of one user-supplied reference text. */
export type GithubTextParse = {
    readonly kind: 'url';
    readonly resource: GithubResource;
} | {
    readonly kind: 'shorthand';
    readonly owner: string;
    readonly repo: string;
    readonly number: number;
};
/**
 * Parse a canonical `github.com/{owner}/{repo}/(issues|pull)/{number}` URL.
 *
 * Query strings and anchors are ignored (they name UI state, not another
 * resource). The whole input must be that URL: a link inside a sentence is
 * content, not a reference request.
 *
 * @param text - user-supplied text.
 * @returns the resource, or undefined when the text is not this exact shape.
 */
export declare function parseGithubUrl(text: string): GithubResource | undefined;
/**
 * Parse the explicit `owner/repo#number` shorthand (kind-less: the caller's
 * source picks its own kind).
 *
 * @param text - user-supplied text.
 */
export declare function parseGithubShorthand(text: string): {
    readonly owner: string;
    readonly repo: string;
    readonly number: number;
} | undefined;
/**
 * Parse a canonical resource URL or the `owner/repo#number` shorthand.
 * @param text - user-supplied text.
 */
export declare function parseGithubText(text: string): GithubTextParse | undefined;
/**
 * Parse one explicit repository range: `owner/repo` or a repository URL
 * (`https://github.com/owner/repo`). A resource URL is NOT a repository
 * scope; it names one issue/PR.
 *
 * @param text - user-supplied range text.
 */
export declare function parseGithubRepoRef(text: string): GithubRepoRef | undefined;
/**
 * Normalize one raw locator to the closed credential-free shape.
 * Unknown fields (a token, a cache path, an account) are DROPPED, not stored.
 *
 * @param locator - untrusted locator value.
 * @throws {ClueError} `invalid-request` when the locator is not a GitHub one.
 */
export declare function normalizeGithubLocator(locator: unknown): GithubLocator;
/**
 * Build one normalized locator from a parsed resource (+ optional title).
 * @param resource - canonical resource.
 * @param title - optional readable title (escaped, never part of identity).
 */
export declare function githubLocatorOf(resource: GithubResource, title?: string): GithubLocator;
/**
 * Stable equality key of one locator: lower-cased repository + kind + number.
 * A title, a URL query or a cache path never changes it.
 *
 * @param locator - a GitHub locator (normalized here).
 */
export declare function githubLocatorKey(locator: unknown): string;
/**
 * The credential-free portable form: exactly the normalized locator.
 * @param locator - a GitHub locator.
 */
export declare function portableGithubLocator(locator: unknown): CluePortableRef;
/**
 * Read the optional display title of one locator (never part of identity).
 * @param locator - untrusted locator value.
 */
export declare function githubLocatorTitle(locator: unknown): string | undefined;
/** The display title used before the resource body has been read. */
export declare function githubReferenceTitle(resource: GithubResource): string;
