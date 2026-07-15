import * as vscode from "vscode";

import { getRepository, getStagedDiff } from "./git";
import { buildPrompt } from "./prompt";
import { saveApiKey } from "./secret";

export function activate(context: vscode.ExtensionContext) {
    console.log('Congratulations, your extension "git-ai-commit" is now active!');

    // Generate Commit
    const disposable = vscode.commands.registerCommand(
        "git-ai-commit.generateCommit",
        async () => {
            try {
                const repository = await getRepository();
                const diff = await getStagedDiff(repository);

                if (!diff.trim()) {
                    vscode.window.showInformationMessage(
                        "No staged changes."
                    );
                    return;
                }

                const prompt = buildPrompt(diff);

                console.log(prompt);

                vscode.window.showInformationMessage(
                    `Diff length: ${diff.length} characters`
                );

            } catch (error) {
                vscode.window.showErrorMessage(
                    error instanceof Error
                        ? error.message
                        : "Unknown error"
                );
            }
        }
    );

    // Set OpenAI API Key
    const setApiKeyDisposable = vscode.commands.registerCommand(
        "git-ai-commit.setApiKey",
        async () => {
            const apiKey = await vscode.window.showInputBox({
                title: "OpenAI API Key",
                prompt: "Enter your OpenAI API Key",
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

    context.subscriptions.push(
        disposable,
        setApiKeyDisposable
    );
}

export function deactivate() {}