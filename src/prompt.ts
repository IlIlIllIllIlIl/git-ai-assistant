export function buildPrompt(
    diff: string,
    customPrompt: string
): string {
    return `
You are an expert software engineer specializing in writing high-quality Git commit messages.

Your task is to analyze the provided Git diff and generate exactly ONE commit message.

Rules:
- Follow the Conventional Commits specification.
- Choose the most appropriate type (feat, fix, docs, refactor, test, style, perf, build, ci, chore).
- Use the imperative mood.
- Keep the subject concise and under 72 characters.
- Focus on the primary purpose of the changes.
- Do not mention implementation details unless they are the main change.
- Output ONLY the commit message.
- Do NOT use markdown.
- Do NOT wrap the message in quotes.
- Do NOT include code fences.
- Do NOT include explanations.
- Do NOT include bullet points.
- Do NOT add extra whitespace.

Examples:
feat: add AI-generated commit messages
fix: prevent null repository access
docs: update installation guide
refactor: simplify Git diff parsing

${
    customPrompt.trim()
        ? `Additional instructions:
${customPrompt}

`
        : ""
}Git diff:
${diff}
`.trim();
}