export function preprocessDiff(diff: string): string {
    const MAX_LENGTH = 12000;

    if (diff.length <= MAX_LENGTH) {
        return diff;
    }

    return diff.slice(0, MAX_LENGTH) + "\n\n... Diff truncated";
}