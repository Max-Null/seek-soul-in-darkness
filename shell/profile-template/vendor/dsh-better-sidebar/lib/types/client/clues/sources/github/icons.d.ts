/**
 * GitHub source glyphs (S3).
 *
 * Inline SVGs in the app's outline/fill style. Every paint is `currentColor`;
 * the color arrives from `../source-icons.module.css`, never from a literal
 * and never from the consumer's inherited ink. Both glyphs therefore keep
 * their identity even when the tab strip or a settings row paints the outer
 * slot neutral.
 *
 * `issues` and `pull requests` use distinct silhouettes AND distinct color
 * families: issue = green ring / dot on a pale green underlay, pull request =
 * blue branch with green nodes. The issue glyph already has two paths (dot and
 * ring), so the layers need no redraw; the pull request is a compact
 * multi-path redraw that keeps the 16 viewBox and the existing `size` /
 * `className` API.
 */
import type { ReactNode } from 'react';
/** Props shared by the source glyphs (host icon convention: 16px default). */
export interface GithubIconProps {
    readonly size?: number;
    readonly className?: string;
}
/** The issue-opened glyph (green ring + solid dot on a light underlay). */
export declare function GithubIssueIcon({ size, className }: GithubIconProps): ReactNode;
/** The git-pull-request glyph (blue branch + green nodes). */
export declare function GithubPullRequestIcon({ size, className }: GithubIconProps): ReactNode;
