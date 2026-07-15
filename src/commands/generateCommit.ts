import * as vscode from "vscode";

import { createProvider } from "../ai/factory";
import {
    getCustomPrompt,
    getProvider,
    shouldAskAdditionalInstructions,
} from "../config";
import { preprocessDiff } from "../diff";
import { getRepository, getStagedDiff } from "../git";
import { buildPrompt } from "../prompt";
import { sanitizeCommitMessage } from "../sanitize";
import { getApiKey } from "../secret";

export function registerGenerateCommitCommand(
    context: vscode.ExtensionContext
): vscode.Disposable {
    return vscode.commands.registerCommand(
        "git-ai-commit.generateCommit",
        async () => {
            await vscode.window.withProgress(
                {
                    location: vscode.ProgressLocation.Notification,
                    title: "Generating commit message...",
                    cancellable: false,
                },
                async (progress) => {
                    try {
                        progress.report({
                            message: "Reading staged changes..."
                        });

                        const repository = await getRepository();

                        const diff = await getStagedDiff(repository);

                        if (!diff.trim()) {
                            vscode.window.showInformationMessage(
                                "No staged changes."
                            );
                            return;
                        }

                        progress.report({
                            message: "Building prompt..."
                        });

                        const processedDiff = preprocessDiff(diff);

                        const customPrompt = getCustomPrompt();

                        let runtimePrompt = "";

                        if (shouldAskAdditionalInstructions()) {
                            runtimePrompt =
                                (await vscode.window.showInputBox({
                                    title: "Additional Instructions",
                                    prompt: "Optional instructions for this generation only.",
                                    placeHolder: "e.g. Write in Korean, Use Gitmoji, Keep it short...",
                                    ignoreFocusOut: true,
                                })) ?? "";
                        }

                        const finalPrompt = [
                            customPrompt,
                            runtimePrompt,
                        ]
                            .filter(Boolean)
                            .join("\n");

                        const prompt = buildPrompt(
                            processedDiff,
                            finalPrompt
                        );

                        const providerName = getProvider();

                        let apiKey = "";

                        if (providerName !== "ollama") {
                            apiKey = await getApiKey(
                                context,
                                providerName
                            ) ?? "";

                            if (!apiKey) {
                                vscode.window.showErrorMessage(
                                    `API Key for ${providerName} is not set.`
                                );
                                return;
                            }
                        }

                        progress.report({
                            message: "Generating commit message..."
                        });

                        const provider = createProvider(
                            providerName,
                            apiKey
                        );

                        const rawMessage =
                            await provider.generateCommitMessage(prompt);

                        progress.report({
                            message: "Updating Source Control..."
                        });

                        const message =
                            sanitizeCommitMessage(rawMessage);

                        repository.inputBox.value = message;

                        vscode.window.showInformationMessage(
                            "Commit message generated."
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
        }
    );
}