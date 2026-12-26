// Points at one GitHub repository, and optionally
// a branch, tag, or commit in it.
export type RepoRef = {
  owner: string;
  repo: string;
  ref?: string; // a branch, tag, or commit SHA. Left out means default branch
};

// GitHub user and organization names: letters, digits, and single hyphens,
// never starting or ending with a hyphen, at most 39 characters
const OWNER_PATTERN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

// repository names: letters, digits, ".", "-" and "_", at most 100 characters
const REPO_PATTERN = /^[\w.-]{1,100}$/;

// The URL kinds that have a branch, tag, or commit right after them
const REF_KINDS = new Set(["tree", "blob", "commit"]);

export function parseRepoInput(input: string): RepoRef | null {
  let text = input.trim();

  // SSH clone addresses ("git@github.com:owner/repo.git") become URL-shaped.
  text = text.replace(/^git@github\.com:/i, "https://github.com/");

  // 1. Strip parts of the URL we don't need: query string, #anchor, protocol, www.
  text = text.replace(/[?#].*$/, "");
  const hadProtocol = /^https?\/\//i.test(text);
  text = text.replace(/^https?:\/\//i, "").replace(/^www\./i, "");

  // 2. URL must point to github.com (for now, in the future maybe gitlab.com as well)
  const isUrl = text.toLowerCase().startsWith("github.com/");
  if (hadProtocol && !isUrl) return null;
  if (isUrl) text = text.slice("github.com/".length);

  // 3. Split the path into segments: owner, repo, then maybe tree + ref
  const segments = text.split("/").filter((segment) => segment !== "");
  const [owner, repoWithSuffix, kind, ref] = segments;
  if (owner === undefined || repoWithSuffix === undefined) return null;

  // The short form is exactly "owner/repo", anything longer is a typo
  if (!isUrl && segments.length > 2) return null;

  const repo = repoWithSuffix.replace(/\.git$/i, "");
  if (!OWNER_PATTERN.test(owner)) return null;
  if (!REPO_PATTERN.test(repo) || repo === "." || repo === "..") return null;

  // 4. URLs like /tree/main or /commit/abc1234 name a ref
  if (kind !== undefined && ref !== undefined && REF_KINDS.has(kind)) {
    return { owner, repo, ref };
  }

  return { owner, repo };
}
