import * as vscode from "vscode";

const SECRET_KEY = "openai.apiKey";

export async function saveApiKey(
    context: vscode.ExtensionContext,
    apiKey: string
): Promise<void> {
    await context.secrets.store(SECRET_KEY, apiKey);
}

export async function getApiKey(
    context: vscode.ExtensionContext
): Promise<string | undefined> {
    return context.secrets.get(SECRET_KEY);
}