import { z } from "zod";

export type Repository = {
    owner: string
    name: string
    description: string | null
    defaultBranch: string
    stars: number
    url: string
}

export type Commit = {
    sha: string
    treeSha: string
    committedAt: string
}

export type TreeEntry = {
    path: string
    mode: string
    type: "blob" | "tree" | "commit"
    sha: string
    size?: number
}

export type Tree = {
    sha: string
    truncated: boolean
    entries: TreeEntry[]
}

// What we expect GitHub to send, zod drops every field we do not list
const RepositoryResponse = z.object({
    name: z.string(),
    owner: z.object({ login: z.string() }),
    description: z.string().nullable(),
    default_branch: z.string(),
    stargazers_count: z.number(),
    html_url: z.string()
})

const CommitListResponse = z.array(
    z.object({
        sha: z.string(),
        commit: z.object({
            committer: z.object({ date: z.string() }).nullable(),
            tree: z.object({ sha: z.string() })
        })
    })
)

const TreeResponse = z.object({
    sha: z.string(),
    truncated: z.boolean(),
    tree: z.array(
        z.object({
            path: z.string(),
            mode: z.string(),
            type: z.enum(["blob", "tree", "commit"]),
            sha: z.string(),
            size: z.number().optional()
        })
    )
})

export type GitHubErrorKind = "not_found" | "rate_limited" | "unauthorized" | "forbidden" | "empty" | "network" | "unexpected"

export class GitHubError extends Error {
    readonly kind: GitHubErrorKind
    readonly status: number | undefined
    readonly resetAt: Date | undefined // When a rate limit lifts.

    constructor(
        kind: GitHubErrorKind,
        message: string,
        options: { status?: number; resetAt?: Date; cause?: unknown } = {}
    ){
        super(message, { cause: options.cause })
        this.name = "GitHubError"
        this.kind = kind
        this.status = options.status
        this.resetAt = options.resetAt
    }
}

// Turns a failed response into a GitHubError, reading the rate limit headers
function errorFromResponse(response: Response): GitHubError {
    const { status, headers } = response
    const remaining = headers.get("x-ratelimit-remaining")
    const reset = headers.get("x-ratelimit-reset") // seconds since 1970
    const retryAfter = headers.get("retry-after") // seconds from now

    if ((status === 403 || status === 429) && (remaining === '0' || retryAfter !== null)) {
        const resetAt = 
            retryAfter !== null 
                ? new Date(Date.now() + Number(retryAfter) * 1000)
                : reset !== null
                    ? new Date(Number(reset) * 1000)
                    : undefined

        return new GitHubError("rate_limited", "GitHub's rate limit was reached.", {
            status,
            resetAt
        })
    }

    if (status === 401)
        return new GitHubError("unauthorized", "The GitHub token was refused.", { status })
    if (status === 403)
        return new GitHubError("forbidden", "GitHub refused the request.", { status })
    if (status === 404)
        return new GitHubError("not_found", "Repository or branch not found. Is it public?", { status })
    if (status === 409)
        return new GitHubError("empty", "This repository is empty.", { status })
    return new GitHubError("unexpected", `GitHub answered ${status}.`, { status })
}

export type GitHubClientOptions = {
    token?: string // A personal access token. Leave it out in the browser
    apiVersion?: string // Pin a REST API version, such as "2026-03-10". Left out, GitHub uses 2022-11-28.
    fetch?: typeof fetch // Swap in a fake fetch for tests
    baseUrl?: string
}

type CallOptions = { signal?: AbortSignal }

export type GitHubClient = ReturnType<typeof createGitHubClient>

export function createGitHubClient(options: GitHubClientOptions = {}) {
    const fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis)
    const baseUrl = options.baseUrl ?? "https://api.github.com"
    const headers: Record<string, string> = { Accept: "application/vnd.github+json" }
    if (options.token !== undefined) headers.Authorization = `Bearer ${options.token}`
    if (options.apiVersion !== undefined) headers["X-GitHub-Api-Version"] = options.apiVersion

    async function request<T>(path: string, schema: z.ZodType<T>, call: CallOptions): Promise<T> {
        let response: Response
        try {
            response = await fetchImpl(`${baseUrl}${path}`, { headers, signal: call.signal })
        }
        catch (cause) {
            // A cancelled request is not a network problem: let the caller see the abort
            if (call.signal?.aborted) throw call.signal.reason
            throw new GitHubError("network", "Could not reach GitHub. Are you online?", { cause })
        }
        if (!response.ok) throw errorFromResponse(response)

        const result = schema.safeParse(await response.json())
        if (!result.success) {
            throw new GitHubError("unexpected", "GitHub sent data in a shape we did not expect.", {
                cause: result.error
            })
        }
        return result.data
    }

    const repoPath = (owner: string, repo: string) => 
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`

    return {
        async getRepository(owner: string, repo: string, call: CallOptions = {}): Promise<Repository> {
            const data = await request(repoPath(owner, repo), RepositoryResponse, call)
            return {
                owner: data.owner.login,
                name: data.name,
                description: data.description,
                defaultBranch: data.default_branch,
                stars: data.stargazers_count,
                url: data.html_url
            }
        },

        // The newest commit on a branch, or the commit a tag or SHA points at
        async resolveRef(
            owner: string,
            repo: string,
            ref: string,
            call: CallOptions = {}
        ): Promise<Commit> {
            const query = new URLSearchParams({ sha: ref, per_page: "1" })
            const list = await request(
                `${repoPath(owner, repo)}/commits?${query}`,
                CommitListResponse,
                call
            )
            const first = list[0]
            if (first === undefined) throw new GitHubError("not_found", `No commits found for "${ref}".`)
            return {
                sha: first.sha,
                treeSha: first.commit.tree.sha,
                committedAt: first.commit.committer?.date ?? ""
            }
        },

        // Every file and folder in a commit's tree, in one request
        async getTree(
            owner: string,
            repo: string,
            treeSha: string,
            call: CallOptions = {}
        ): Promise<Tree> {
            const path = `${repoPath(owner, repo)}/git/trees/${encodeURIComponent(treeSha)}?recursive=1`
            const data = await request(path, TreeResponse, call)
            return {
                sha: data.sha,
                truncated: data.truncated,
                entries: data.tree
            }
        }
    }
}