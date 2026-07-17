import * as vscode from "vscode";

const config = () => vscode.workspace.getConfiguration("aiCommit");

export function getCustomPrompt(): string {
    return config().get<string>("customPrompt", "");
}

export function getPrCustomPrompt(): string {
    return config().get(
        "prCustomPrompt",
        ""
    );
}

export function getProvider(): string {
    return config().get<string>("provider", "gemini");
}

export function shouldAskAdditionalInstructions(): boolean {
    return config().get<boolean>(
        "askAdditionalInstructions",
        false
    );
}