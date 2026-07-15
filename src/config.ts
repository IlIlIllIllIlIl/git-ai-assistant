import * as vscode from "vscode";

export function getCustomPrompt(): string {
    const config = vscode.workspace.getConfiguration("aiCommit");

    return config.get<string>("customPrompt", "");
}

export function getProvider(): string {
    const config = vscode.workspace.getConfiguration("aiCommit");

    return config.get<string>("provider", "gemini");
}