export function sanitizeCommitMessage(message: string): string {
    return message
        .replace(/```[\s\S]*?```/g, (match) =>
            match.replace(/```(?:\w+)?/g, "").replace(/```/g, "")
        )
        .replace(/^["']|["']$/g, "")
        .split("\n")
        .find(line => line.trim().length > 0)
        ?.trim() ?? "";
}