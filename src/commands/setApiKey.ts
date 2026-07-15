import * as vscode from "vscode";

import { saveApiKey } from "../secret";

export function registerSetApiKeyCommand(
    context: vscode.ExtensionContext
): vscode.Disposable {
    return vscode.commands.registerCommand(
        "git-ai-commit.setApiKey",
        async () => {
            const apiKey = await vscode.window.showInputBox({
                title: "AI API Key",
                prompt: "Enter your Gemini API Key",
                password: true,
                ignoreFocusOut: true,
            });

            if (!apiKey) {
                return;
            }

            await saveApiKey(context, apiKey);

            vscode.window.showInformationMessage(
                "API Key saved."
            );
        }
    );
}