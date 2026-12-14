/**
 * The `github.gh` dependency definition (S3).
 *
 * Version contract: the recommended version is the release this source was
 * actually verified against (`gh 2.102.0`, executed locally: version probe,
 * every GraphQL document, `auth status --json hosts`, and `issue/pr edit`
 * argv). The minimum is `2.81.0`, the first release whose
 * `gh auth status --json hosts` works (the connection adapter's ONLY status
 * projection; `gh auth login --clipboard` exists since 2.79.0, so 2.81.0 is
 * the binding floor). S2 rejects anything older through the version probe
 * before an auth command can run. The 2.81.0 boundary was checked against the
 * real 2.80.0/2.81.0 binaries (2.80.0 fails with `unknown flag: --json`,
 * 2.81.0 returns the same hosts/scopes JSON shape as the fixture); the full
 * source matrix was executed only on 2.102.0.
 *
 * Platform matrix: only the official v2.102.0 asset targets this source
 * verified — each archive was downloaded and its sha256 matched the official
 * `gh_2.102.0_checksums.txt`, and the archive layout was inspected for the
 * executable path. Only darwin/arm64 was actually EXECUTED; the other targets
 * are verified distributions, not run-time claims. `arch` uses NODE's
 * vocabulary (`x64`, `arm64`) because S2 compares it to `process.arch`
 * exactly; the official asset filenames keep their `amd64` spelling. Every
 * other target falls back to `manualInstall` + S2's explicit path setting:
 * nothing is invented.
 */
import type { ClueDependencyDefinition, DependencyTarget } from '../../runtime/types.ts';
/** The official release tag the distributions and checksums come from. */
export declare const GITHUB_GH_RELEASE = "2.102.0";
/** The verified compatibility floor (first release with `auth status --json`). */
export declare const GITHUB_GH_MINIMUM_VERSION = "2.81.0";
/**
 * The verified platform matrix: official v2.102.0 assets (checksum + layout)
 * for the mainstream targets. Unlisted targets get manual guidance only.
 */
export declare function githubGhInstallTargets(): readonly DependencyTarget[];
/**
 * The shared gh dependency definition registered with S2's dependency runtime.
 * Both GitHub sources reference this one id.
 */
export declare function githubGhDependency(): ClueDependencyDefinition;
