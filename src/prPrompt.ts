export function buildPrPrompt(
    diff: string,
    customPrompt: string
): string {
    return `
You are an expert software engineer.

Generate a Pull Request description.

Requirements:
- Use Markdown.
- Include these sections:
  - Summary
  - Changes
  - Testing
- Be concise.
- Do not invent information.
- Base everything only on the provided Git diff.

Additional instructions:
${customPrompt}

Git diff:

${diff}
`.trim();
}