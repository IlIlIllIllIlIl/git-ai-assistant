export function buildPrompt(diff: string): string {
    return `
You are an expert software engineer.

Generate ONE Conventional Commit message.

Rules:
- Use Conventional Commits.
- Keep it under 72 characters.
- Return ONLY the commit message.
- Do not explain your answer.
- Do not use markdown.

Git diff:

${diff}
`.trim();
}