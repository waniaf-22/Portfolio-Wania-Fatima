/**
 * Dev log posts. The "Log" link in the navbar and the /log page only appear once there's at least one post.
 *
 * `body` supports a tiny markdown subset:
 *   blank line         → new paragraph
 *   ## Heading         → section heading
 *   - item             → bullet list
 *   ```                → code block (fence on its own line, open + close)
 *   `code`             → inline code
 *   **bold**           → bold
 *   [text](https://…)  → link
 *
 * Example:
 *   {
 *     slug: "building-waasta-ai",
 *     title: "Building Waasta AI in a weekend",
 *     date: "2026-11-20",
 *     tags: ["LLMs", "Python"],
 *     summary: "What I learned wiring an LLM into emergency routing.",
 *     body: `
 * The problem was simple to say and hard to build…
 *
 * ## The tricky part
 * - live hospital availability changes every few minutes
 * - the model kept inventing hospitals until I …
 * `,
 *   },
 */
export type Post = { slug: string; title: string; date: string; tags?: string[]; summary: string; body: string };

export const posts: Post[] = [];
