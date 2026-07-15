import * as vscode from "vscode";

import { saveApiKey } from "../secret";

export function registerSetApiKeyCommand(
    context: vscode.ExtensionContext,
    provider: "gemini" | "openai",
    command: string
): vscode.Disposable {
    return vscode.commands.registerCommand(
        command,
        async () => {
            const apiKey = await vscode.window.showInputBox({
                title: `${provider} API Key`,
                prompt: `Enter your ${provider} API Key`,
                password: true,
                ignoreFocusOut: true,
            });

            if (!apiKey) {
                return;
            }

            await saveApiKey(
                context,
                provider,
                apiKey
            );

            vscode.window.showInformationMessage(
                `${provider} API Key saved.`
            );
        }
    );
}