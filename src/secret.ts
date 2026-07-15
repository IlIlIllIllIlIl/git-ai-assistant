import * as vscode from "vscode";

function getSecretKey(provider: string): string {
    return `git-ai-commit.apiKey.${provider}`;
}

export async function saveApiKey(
    context: vscode.ExtensionContext,
    provider: string,
    apiKey: string
): Promise<void> {
    await context.secrets.store(
        getSecretKey(provider),
        apiKey
    );
}

export async function getApiKey(
    context: vscode.ExtensionContext,
    provider: string
): Promise<string | undefined> {
    return context.secrets.get(
        getSecretKey(provider)
    );
}